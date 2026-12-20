"use server";

import { cookies } from "next/headers";
import {
  AuthInputError,
  authenticateAccount,
  createAppointmentRequest,
  createClaim,
  deleteAccountData,
  getLatestApplicationProfile,
  getUserPortalRecords as readUserPortalRecords,
  getSessionEmail,
  normalizeEmail,
  recordAuthEvent,
  registerAccount,
  revokeSession,
  saveApplicationProfile,
  updateLatestApplicationProfile,
  type AppointmentRecord,
  type ClaimRecord,
} from "@/lib/localAuthStore";

const SESSION_COOKIE = "tiger_session";

type AuthResult =
  | { success: true; email: string }
  | { success: false; error: string };

function actionError(error: unknown, fallback: string): string {
  if (error instanceof AuthInputError) return error.message;
  console.error(fallback, error);
  return fallback;
}

async function setSessionCookie(
  token: string,
  expiresAt: number,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

async function getCurrentUser(): Promise<{ email: string; token: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const email = await getSessionEmail(token);
  if (!email) {
    cookieStore.delete(SESSION_COOKIE);
    return null;
  }
  return { email, token };
}

export async function registerUser(
  email: string,
  password: string,
): Promise<AuthResult> {
  try {
    const normalizedEmail = normalizeEmail(email);
    const result = await registerAccount(normalizedEmail, password);
    await recordAuthEvent(
      normalizedEmail,
      result.success ? result.userId : null,
      "signup",
      result.success,
    );
    if (!result.success) return result;
    await setSessionCookie(result.session.token, result.session.expiresAt);
    return { success: true, email: result.email };
  } catch (error) {
    return {
      success: false,
      error: actionError(error, "Could not create account."),
    };
  }
}

export async function authenticateUser(
  email: string,
  password: string,
): Promise<AuthResult> {
  try {
    const normalizedEmail = normalizeEmail(email);
    const result = await authenticateAccount(normalizedEmail, password);
    await recordAuthEvent(
      normalizedEmail,
      result.success ? result.userId : null,
      "login",
      result.success,
    );
    if (!result.success) return result;
    await setSessionCookie(result.session.token, result.session.expiresAt);
    return { success: true, email: result.email };
  } catch (error) {
    return {
      success: false,
      error: actionError(error, "Could not log in."),
    };
  }
}

export async function getAuthenticatedUser(): Promise<{ email: string } | null> {
  try {
    const user = await getCurrentUser();
    return user ? { email: user.email } : null;
  } catch (error) {
    console.error("Could not restore the login session:", error);
    throw new Error("Could not restore the login session.");
  }
}

export async function logoutUser(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  try {
    if (token) await revokeSession(token);
  } finally {
    cookieStore.delete(SESSION_COOKIE);
  }
}

export async function saveApplication(
  applicationData: Record<string, unknown>,
  accountPassword?: string,
): Promise<
  | { success: true; id: string }
  | { success: false; error: string }
> {
  try {
    if (!accountPassword) {
      return { success: false, error: "Password is required." };
    }
    const result = await saveApplicationProfile(applicationData, accountPassword);
    return result.success
      ? { success: true, id: result.id }
      : result;
  } catch (error) {
    return {
      success: false,
      error: actionError(error, "Failed to save application."),
    };
  }
}

export async function getUserProfileByEmail(
  userEmail?: string | null,
): Promise<Record<string, unknown> | null> {
  if (!userEmail) return null;
  const email = normalizeEmail(userEmail);
  const authenticatedUser = await getCurrentUser();
  if (!authenticatedUser || authenticatedUser.email !== email) return null;
  return getLatestApplicationProfile(email);
}

type PortalActionResult<T> =
  | { success: true; value: T }
  | { success: false; error: string };

export async function updateUserProfile(
  profileInput: unknown,
): Promise<PortalActionResult<Record<string, unknown>>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, error: "Please log in again to update your profile." };
    }
    const result = await updateLatestApplicationProfile(
      currentUser.email,
      profileInput,
    );
    return result.success
      ? { success: true, value: result.profile }
      : result;
  } catch (error) {
    return {
      success: false,
      error: actionError(error, "Could not update your profile."),
    };
  }
}

export async function submitUserClaim(
  claimInput: unknown,
): Promise<PortalActionResult<ClaimRecord>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, error: "Please log in again to submit a claim." };
    }
    const claim = await createClaim(currentUser.email, claimInput);
    return { success: true, value: claim };
  } catch (error) {
    return {
      success: false,
      error: actionError(error, "Could not save your claim."),
    };
  }
}

export async function submitAppointmentRequest(
  appointmentInput: unknown,
): Promise<PortalActionResult<AppointmentRecord>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return {
        success: false,
        error: "Please log in again to request an appointment.",
      };
    }
    const appointment = await createAppointmentRequest(
      currentUser.email,
      appointmentInput,
    );
    return { success: true, value: appointment };
  } catch (error) {
    return {
      success: false,
      error: actionError(error, "Could not save your appointment request."),
    };
  }
}

export async function getUserPortalRecords(): Promise<
  PortalActionResult<{ claims: ClaimRecord[]; appointments: AppointmentRecord[] }>
> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, error: "Please log in again to view your history." };
    }
    const records = await readUserPortalRecords(currentUser.email);
    return { success: true, value: records };
  } catch (error) {
    return {
      success: false,
      error: actionError(error, "Could not load your account history."),
    };
  }
}

export async function deleteUserData(userEmail: string): Promise<
  | { success: true }
  | { success: false; error: string }
> {
  try {
    const email = normalizeEmail(userEmail);
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.email !== email) {
      return {
        success: false,
        error: "You must be logged in to delete this account.",
      };
    }
    const deleted = await deleteAccountData(email, currentUser.token);
    if (!deleted) {
      return {
        success: false,
        error: "Your session has expired. Please log in again.",
      };
    }
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: actionError(error, "Failed to delete account data."),
    };
  }
}
