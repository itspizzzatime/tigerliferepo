"use server";

import * as fs from "fs/promises";
import path from "path";
import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";

const DB_PATH = path.resolve(process.cwd(), "src/data/info.json");
const SESSION_COOKIE = "tiger_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

interface UserRecord {
  email: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface SessionRecord {
  email: string;
  expiresAt: number;
}

interface Database {
  profiles: Record<string, Record<string, unknown>>;
  users: Record<string, UserRecord>;
  sessions: Record<string, SessionRecord>;
}

type AuthResult =
  | { success: true; email: string }
  | { success: false; error: string };

async function readDb(): Promise<Database> {
  try {
    const file = await fs.readFile(DB_PATH, "utf-8");
    const data = JSON.parse(file) as Partial<Database>;
    return {
      profiles: data.profiles ?? {},
      users: data.users ?? {},
      sessions: data.sessions ?? {},
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { profiles: {}, users: {}, sessions: {} };
    }
    console.error("Error reading database:", error);
    throw new Error("Could not read the database.");
  }
}

async function writeDb(data: Database): Promise<void> {
  try {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), {
      encoding: "utf-8",
      mode: 0o600,
    });
  } catch (error) {
    console.error("Error writing to database:", error);
    throw new Error("Could not write to the database.");
  }
}

function normalizeEmail(email: string): string {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error("Enter a valid email address.");
  }
  return normalized;
}

function hashPassword(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

async function passwordMatches(
  password: string,
  user: UserRecord,
): Promise<boolean> {
  const expected = Buffer.from(user.passwordHash, "hex");
  const actual = await hashPassword(password, user.passwordSalt);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function getSessionKey(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function addSession(db: Database, email: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  db.sessions[getSessionKey(token)] = { email, expiresAt };
  for (const [key, session] of Object.entries(db.sessions)) {
    if (session.expiresAt <= Date.now()) delete db.sessions[key];
  }
  return { token, expiresAt };
}

async function setSessionCookie(token: string, expiresAt: number): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

async function setSession(db: Database, email: string): Promise<void> {
  const session = addSession(db, email);
  await writeDb(db);
  await setSessionCookie(session.token, session.expiresAt);
}

export async function registerUser(
  email: string,
  password: string,
): Promise<AuthResult> {
  try {
    const normalizedEmail = normalizeEmail(email);
    if (password.length < 8) {
      return { success: false, error: "Password must be at least 8 characters." };
    }

    const db = await readDb();
    if (db.users[normalizedEmail]) {
      return { success: false, error: "An account with this email already exists." };
    }

    const salt = randomBytes(16).toString("hex");
    const passwordHash = await hashPassword(password, salt);
    db.users[normalizedEmail] = {
      email: normalizedEmail,
      passwordSalt: salt,
      passwordHash: passwordHash.toString("hex"),
      createdAt: new Date().toISOString(),
    };
    await setSession(db, normalizedEmail);
    return { success: true, email: normalizedEmail };
  } catch (error) {
    console.error("Failed to create account:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Could not create account.",
    };
  }
}

export async function authenticateUser(
  email: string,
  password: string,
): Promise<AuthResult> {
  try {
    const normalizedEmail = normalizeEmail(email);
    const db = await readDb();
    const user = db.users[normalizedEmail];
    if (!user || !(await passwordMatches(password, user))) {
      return { success: false, error: "Invalid email or password." };
    }

    await setSession(db, normalizedEmail);
    return { success: true, email: normalizedEmail };
  } catch (error) {
    console.error("Failed to authenticate user:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Could not log in.",
    };
  }
}

export async function getAuthenticatedUser(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = await readDb();
  const session = db.sessions[getSessionKey(token)];
  if (!session || session.expiresAt <= Date.now() || !db.users[session.email]) {
    return null;
  }
  return { email: session.email };
}

export async function logoutUser(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await readDb();
    delete db.sessions[getSessionKey(token)];
    await writeDb(db);
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function saveApplication(
  applicationData: Record<string, unknown>,
  accountPassword?: string,
) {
  try {
    const db = await readDb();
    const emailValue = applicationData.email;
    const email =
      typeof emailValue === "string" ? normalizeEmail(emailValue) : undefined;

    if (email) {
      if (!accountPassword || accountPassword.length < 8) {
        return {
          success: false,
          error: "Password must be at least 8 characters.",
        };
      }

      const existingUser = db.users[email];
      if (existingUser) {
        if (!(await passwordMatches(accountPassword, existingUser))) {
          return { success: false, error: "Invalid email or password." };
        }
      } else {
        const salt = randomBytes(16).toString("hex");
        const passwordHash = await hashPassword(accountPassword, salt);
        db.users[email] = {
          email,
          passwordSalt: salt,
          passwordHash: passwordHash.toString("hex"),
          createdAt: new Date().toISOString(),
        };
      }
    }

    const newId = `user_${Date.now()}_${randomBytes(5).toString("hex")}`;
    const policyId = `POL-${Date.now()}-${randomBytes(5).toString("hex").toUpperCase()}`;
    db.profiles[newId] = {
      ...applicationData,
      ...(email ? { email } : {}),
      id: newId,
      Policy_ID: policyId,
      createdAt: new Date().toISOString(),
    };

    if (email) {
      const session = addSession(db, email);
      await writeDb(db);
      await setSessionCookie(session.token, session.expiresAt);
    } else {
      await writeDb(db);
    }

    return { success: true, id: newId };
  } catch (error) {
    console.error("Failed to save application:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save application.",
    };
  }
}

export async function getUserProfileByEmail(userEmail?: string | null) {
  if (!userEmail) return null;
  const authenticatedUser = await getAuthenticatedUser();
  if (!authenticatedUser || authenticatedUser.email !== normalizeEmail(userEmail)) {
    return null;
  }

  const db = await readDb();
  const matchingProfiles = Object.values(db.profiles).filter(
    (profile) =>
      typeof profile.email === "string" &&
      profile.email.toLowerCase() === authenticatedUser.email,
  );
  matchingProfiles.sort((a, b) => {
    const aCreated = typeof a.createdAt === "string" ? a.createdAt : "";
    const bCreated = typeof b.createdAt === "string" ? b.createdAt : "";
    return bCreated.localeCompare(aCreated);
  });
  return matchingProfiles[0] ?? null;
}

export async function deleteUserData(userEmail: string) {
  try {
    const authenticatedUser = await getAuthenticatedUser();
    const email = normalizeEmail(userEmail);
    if (!authenticatedUser || authenticatedUser.email !== email) {
      return { success: false, error: "You must be logged in to delete this account." };
    }

    const db = await readDb();
    for (const [id, profile] of Object.entries(db.profiles)) {
      if (
        typeof profile.email === "string" &&
        profile.email.toLowerCase() === email
      ) {
        delete db.profiles[id];
      }
    }
    delete db.users[email];
    for (const [key, session] of Object.entries(db.sessions)) {
      if (session.email === email) delete db.sessions[key];
    }
    await writeDb(db);
    return { success: true };
  } catch (error) {
    console.error("Failed to delete user data:", error);
    return { success: false, error: "Failed to delete user data." };
  }
}
