import * as fs from "node:fs/promises";
import path from "node:path";
import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";

const DB_PATH = path.join(process.cwd(), "src", "data", "info.json");
const LOGIN_HISTORY_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "login_attempts.json",
);
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const PASSWORD_HASH_BYTES = 64;
const REVIEW_STORAGE_LIMIT = 5000;

const APPLICATION_FIELDS = new Set([
  "firstName",
  "lastName",
  "middleInitial",
  "studentNumber",
  "collegeFaculty",
  "yearLevel",
  "age",
  "sex",
  "under18GuardianConsent",
  "dpaConsent",
  "heightCm",
  "weightKg",
  "biometricSource",
  "primaryMedicalCondition",
  "otherMedicalCondition",
  "conditionControlStatus",
  "maintenanceMedication",
  "yearsSinceTreatmentOrRemission",
  "prior1YrOutpatientConsults",
  "prior2YrHospitalizations",
  "tobaccoOrVapeUse",
  "tobaccoVapeTimesPerWeek",
  "alcoholUse",
  "nonPrescribedNarcoticsUse",
  "extremeHobbyParticipation",
  "hazardousHobbyRiderRequested",
  "academicPlacementType",
  "varsityOrContactSport",
  "philHealthKonsultaActive",
  "parentHmoDependent",
  "selectedPlanTier",
  "policyTerm",
  "maternityRiderRequested",
]);

export class AuthInputError extends Error {}
export class ReviewInputError extends Error {}

interface UserRecord {
  id: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface SessionRecord {
  userId: string;
  email: string;
  expiresAt: number;
}

interface LocalDatabase {
  id: string;
  schemaVersion: 1;
  profiles: Record<string, Record<string, unknown>>;
  users: Record<string, UserRecord>;
  sessions: Record<string, SessionRecord>;
  claims: ClaimRecord[];
  appointments: AppointmentRecord[];
  reviews: ReviewRecord[];
}

export interface ClaimRecord {
  id: string;
  userId: string;
  incidentDate: string;
  claimType: string;
  description: string;
  status: "Saved locally";
  createdAt: string;
}

export interface AppointmentRecord {
  id: string;
  userId: string;
  service: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
  status: "Request recorded";
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  displayName: string;
  comment: string;
  rating: number;
  createdAt: string;
}

interface LocalSession {
  userId: string;
  email: string;
  token: string;
  expiresAt: number;
}

interface LoginEvent {
  id: string;
  userId: string | null;
  email: string | null;
  action: "login" | "signup";
  success: boolean;
  occurredAt: string;
}

interface LoginHistory {
  id: string;
  schemaVersion: 1;
  events: LoginEvent[];
}

type StoreUpdate<T> = { result: T; changed: boolean };

const globalForLocalAuth = globalThis as typeof globalThis & {
  __tigerLocalAuthWriteQueue?: Promise<void>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readRecord(
  value: unknown,
  label: string,
): Record<string, unknown> {
  if (value === undefined) return {};
  if (!isRecord(value)) {
    throw new Error(`The local account store has invalid ${label} data.`);
  }
  return value;
}

function isStoredUser(
  value: unknown,
): value is Omit<UserRecord, "id"> & { id?: string } {
  return (
    isRecord(value) &&
    (value.id === undefined || typeof value.id === "string") &&
    typeof value.email === "string" &&
    typeof value.passwordSalt === "string" &&
    /^[a-f0-9]{32}$/i.test(value.passwordSalt) &&
    typeof value.passwordHash === "string" &&
    /^[a-f0-9]{128}$/i.test(value.passwordHash) &&
    typeof value.createdAt === "string"
  );
}

function isStoredSession(
  value: unknown,
): value is Omit<SessionRecord, "userId"> & { userId?: string } {
  return (
    isRecord(value) &&
    (value.userId === undefined || typeof value.userId === "string") &&
    typeof value.email === "string" &&
    typeof value.expiresAt === "number" &&
    Number.isFinite(value.expiresAt)
  );
}

function createEmptyDatabase(): LocalDatabase {
  return {
    id: randomUUID(),
    schemaVersion: 1,
    profiles: {},
    users: {},
    sessions: {},
    claims: [],
    appointments: [],
    reviews: [],
  };
}

async function readDatabase(): Promise<LocalDatabase> {
  let contents: string;
  try {
    contents = await fs.readFile(DB_PATH, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return createEmptyDatabase();
    }
    throw error;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch {
    throw new Error("The local account store contains invalid JSON.");
  }
  if (!isRecord(parsed)) {
    throw new Error("The local account store has an invalid root structure.");
  }
  if (
    parsed.schemaVersion !== undefined &&
    parsed.schemaVersion !== 1
  ) {
    throw new Error("The local account store uses an unsupported schema version.");
  }
  if (parsed.id !== undefined && typeof parsed.id !== "string") {
    throw new Error("The local account store has an invalid ID.");
  }

  const rawUsers = readRecord(parsed.users, "user");
  const rawSessions = readRecord(parsed.sessions, "session");
  const rawProfiles = readRecord(parsed.profiles, "profile");
  const claims = parsed.claims ?? [];
  const appointments = parsed.appointments ?? [];
  const reviews = parsed.reviews ?? [];
  if (
    !Array.isArray(claims) ||
    !claims.every(
      (claim) =>
        isRecord(claim) &&
        typeof claim.id === "string" &&
        typeof claim.userId === "string" &&
        typeof claim.incidentDate === "string" &&
        typeof claim.claimType === "string" &&
        typeof claim.description === "string" &&
        claim.status === "Saved locally" &&
        typeof claim.createdAt === "string",
    )
  ) {
    throw new Error("The local account store contains invalid claim records.");
  }
  if (
    !Array.isArray(appointments) ||
    !appointments.every(
      (appointment) =>
        isRecord(appointment) &&
        typeof appointment.id === "string" &&
        typeof appointment.userId === "string" &&
        typeof appointment.service === "string" &&
        typeof appointment.preferredDate === "string" &&
        typeof appointment.preferredTime === "string" &&
        typeof appointment.notes === "string" &&
        appointment.status === "Request recorded" &&
        typeof appointment.createdAt === "string",
    )
  ) {
    throw new Error("The local account store contains invalid appointment records.");
  }
  if (
    !Array.isArray(reviews) ||
    !reviews.every(
      (review) =>
        isRecord(review) &&
        typeof review.id === "string" &&
        typeof review.displayName === "string" &&
        typeof review.comment === "string" &&
        typeof review.rating === "number" &&
        Number.isInteger(review.rating) &&
        review.rating >= 1 &&
        review.rating <= 5 &&
        typeof review.createdAt === "string" &&
        !Number.isNaN(Date.parse(review.createdAt)),
    )
  ) {
    throw new Error("The local account store contains invalid review records.");
  }
  const users: Record<string, UserRecord> = {};
  const sessions: Record<string, SessionRecord> = {};
  const profiles: Record<string, Record<string, unknown>> = {};

  for (const [email, user] of Object.entries(rawUsers)) {
    if (!isStoredUser(user) || user.email !== email) {
      throw new Error("The local account store contains an invalid user record.");
    }
    users[email] = { ...user, id: user.id || randomUUID() };
  }
  for (const [key, session] of Object.entries(rawSessions)) {
    if (!isStoredSession(session)) {
      throw new Error("The local account store contains an invalid session record.");
    }
    const user = users[session.email];
    if (user) {
      sessions[key] = {
        ...session,
        userId: session.userId || user.id,
      };
    }
  }
  for (const [id, profile] of Object.entries(rawProfiles)) {
    if (!isRecord(profile)) {
      throw new Error("The local account store contains an invalid profile record.");
    }
    const userId =
      typeof profile.userId === "string"
        ? profile.userId
        : typeof profile.email === "string"
          ? users[profile.email]?.id
          : undefined;
    profiles[id] = userId ? { ...profile, userId } : profile;
  }

  return {
    id: typeof parsed.id === "string" ? parsed.id : randomUUID(),
    schemaVersion: 1,
    users,
    sessions,
    profiles,
    claims,
    appointments,
    reviews,
  };
}

async function writeJsonFile(filePath: string, value: unknown): Promise<void> {
  const directory = path.dirname(filePath);
  await fs.mkdir(directory, { recursive: true });
  const temporaryPath = path.join(
    directory,
    `.${path.basename(filePath)}.${process.pid}.${randomBytes(8).toString("hex")}.tmp`,
  );
  let handle: fs.FileHandle | undefined;

  try {
    handle = await fs.open(temporaryPath, "wx", 0o600);
    await handle.writeFile(`${JSON.stringify(value, null, 2)}\n`, "utf8");
    await handle.sync();
    await handle.close();
    handle = undefined;
    await fs.rename(temporaryPath, filePath);
  } catch (error) {
    if (handle) {
      try {
        await handle.close();
      } catch (closeError) {
        console.error("Could not close the temporary account store file.", closeError);
      }
    }
    try {
      await fs.unlink(temporaryPath);
    } catch (cleanupError) {
      if ((cleanupError as NodeJS.ErrnoException).code !== "ENOENT") {
        console.error("Could not remove the temporary account store file.", cleanupError);
      }
    }
    throw error;
  }
}

async function writeDatabase(database: LocalDatabase): Promise<void> {
  await writeJsonFile(DB_PATH, database);
}

async function withWriteLock<T>(operation: () => Promise<T>): Promise<T> {
  const previous = globalForLocalAuth.__tigerLocalAuthWriteQueue ?? Promise.resolve();
  let release!: () => void;
  globalForLocalAuth.__tigerLocalAuthWriteQueue = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await operation();
  } finally {
    release();
  }
}

async function updateDatabase<T>(
  operation: (database: LocalDatabase) => Promise<StoreUpdate<T>>,
): Promise<T> {
  return withWriteLock(async () => {
    const database = await readDatabase();
    const update = await operation(database);
    if (update.changed) await writeDatabase(database);
    return update.result;
  });
}

function isLoginEvent(value: unknown): value is LoginEvent {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    (value.userId === null || typeof value.userId === "string") &&
    (value.email === null || typeof value.email === "string") &&
    (value.action === "login" || value.action === "signup") &&
    typeof value.success === "boolean" &&
    typeof value.occurredAt === "string"
  );
}

async function readLoginHistory(): Promise<LoginHistory> {
  let contents: string;
  try {
    contents = await fs.readFile(LOGIN_HISTORY_PATH, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { id: randomUUID(), schemaVersion: 1, events: [] };
    }
    throw error;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch {
    throw new Error("The login history file contains invalid JSON.");
  }
  if (
    !isRecord(parsed) ||
    (parsed.schemaVersion !== undefined && parsed.schemaVersion !== 1) ||
    (parsed.id !== undefined && typeof parsed.id !== "string") ||
    (parsed.events !== undefined && !Array.isArray(parsed.events))
  ) {
    throw new Error("The login history file has an invalid structure.");
  }

  const events = parsed.events ?? [];
  if (!events.every(isLoginEvent)) {
    throw new Error("The login history file contains an invalid event.");
  }
  return {
    id: typeof parsed.id === "string" ? parsed.id : randomUUID(),
    schemaVersion: 1,
    events,
  };
}

export async function recordAuthEvent(
  emailInput: string | null,
  userId: string | null,
  action: LoginEvent["action"],
  success: boolean,
): Promise<void> {
  const email = emailInput === null ? null : normalizeEmail(emailInput);
  if (success && (!email || !userId)) {
    throw new Error("A successful authentication event must identify its user.");
  }

  await withWriteLock(async () => {
    const history = await readLoginHistory();
    history.events.push({
      id: randomUUID(),
      userId,
      email,
      action,
      success,
      occurredAt: new Date().toISOString(),
    });
    await writeJsonFile(LOGIN_HISTORY_PATH, history);
  });
}

export function normalizeEmail(value: unknown): string {
  if (typeof value !== "string") {
    throw new AuthInputError("Enter a valid email address.");
  }
  const email = value.trim().toLowerCase();
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new AuthInputError("Enter a valid email address.");
  }
  return email;
}

function validatePassword(value: unknown, forNewAccount: boolean): string {
  if (typeof value !== "string") {
    throw new AuthInputError("Enter a password.");
  }
  if (forNewAccount && value.length < 8) {
    throw new AuthInputError("Password must be at least 8 characters.");
  }
  if (value.length > 256) {
    throw new AuthInputError("Password must be 256 characters or fewer.");
  }
  return value;
}

function hashPassword(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, PASSWORD_HASH_BYTES, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

async function passwordMatches(
  password: string,
  user: UserRecord | undefined,
): Promise<boolean> {
  const salt = user?.passwordSalt ?? "local-auth-dummy-salt";
  const actual = await hashPassword(password, salt);
  const expected = user
    ? Buffer.from(user.passwordHash, "hex")
    : Buffer.alloc(PASSWORD_HASH_BYTES);
  const matches =
    expected.length === actual.length && timingSafeEqual(expected, actual);
  return Boolean(user) && matches;
}

function sessionKey(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function createSession(database: LocalDatabase, email: string): LocalSession {
  const token = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const userId = database.users[email].id;
  database.sessions[sessionKey(token)] = { email, userId, expiresAt };
  removeExpiredSessions(database);
  return { email, userId, token, expiresAt };
}

function removeExpiredSessions(database: LocalDatabase): void {
  const now = Date.now();
  for (const [key, session] of Object.entries(database.sessions)) {
    if (session.expiresAt <= now) delete database.sessions[key];
  }
}

export type AccountResult =
  | { success: true; email: string; userId: string; session: LocalSession }
  | { success: false; error: string };

export async function registerAccount(
  emailInput: unknown,
  passwordInput: unknown,
): Promise<AccountResult> {
  const email = normalizeEmail(emailInput);
  const password = validatePassword(passwordInput, true);

  return updateDatabase<AccountResult>(async (database) => {
    if (database.users[email]) {
      return {
        result: {
          success: false,
          error: "An account with this email already exists.",
        },
        changed: false,
      };
    }

    const salt = randomBytes(16).toString("hex");
    const passwordHash = await hashPassword(password, salt);
    database.users[email] = {
      id: randomUUID(),
      email,
      passwordSalt: salt,
      passwordHash: passwordHash.toString("hex"),
      createdAt: new Date().toISOString(),
    };
    const session = createSession(database, email);
    return {
      result: { success: true, email, userId: session.userId, session },
      changed: true,
    };
  });
}

export async function authenticateAccount(
  emailInput: unknown,
  passwordInput: unknown,
): Promise<AccountResult> {
  const email = normalizeEmail(emailInput);
  const password = validatePassword(passwordInput, false);

  return updateDatabase<AccountResult>(async (database) => {
    const user = database.users[email];
    if (!(await passwordMatches(password, user))) {
      return {
        result: { success: false, error: "Invalid email or password." },
        changed: false,
      };
    }

    const session = createSession(database, email);
    return {
      result: { success: true, email, userId: session.userId, session },
      changed: true,
    };
  });
}

export async function getSessionEmail(token: string): Promise<string | null> {
  if (!/^[a-f0-9]{64}$/i.test(token)) return null;
  const database = await readDatabase();
  const session = database.sessions[sessionKey(token)];
  if (
    !session ||
    session.expiresAt <= Date.now() ||
    database.users[session.email]?.id !== session.userId
  ) {
    return null;
  }
  return session.email;
}

export async function revokeSession(token: string): Promise<void> {
  if (!/^[a-f0-9]{64}$/i.test(token)) return;
  await updateDatabase(async (database) => {
    const key = sessionKey(token);
    if (!database.sessions[key]) {
      return { result: undefined, changed: false };
    }
    delete database.sessions[key];
    return { result: undefined, changed: true };
  });
}

function getApplicationProfile(
  input: unknown,
): { email: string; fields: Record<string, unknown> } {
  if (!isRecord(input)) {
    throw new AuthInputError("Application details are invalid.");
  }
  const email = normalizeEmail(input.email);
  const fields: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(input)) {
    if (!APPLICATION_FIELDS.has(key)) continue;
    if (
      typeof value !== "string" &&
      typeof value !== "number" &&
      typeof value !== "boolean" &&
      value !== null
    ) {
      throw new AuthInputError("Application details are invalid.");
    }
    if (typeof value === "string" && value.length > 2000) {
      throw new AuthInputError("An application field is too long.");
    }
    fields[key] = value;
  }

  return { email, fields };
}

export type SaveApplicationResult =
  | { success: true; id: string; email: string }
  | { success: false; error: string };

export async function saveApplicationProfile(
  applicationInput: unknown,
  passwordInput: unknown,
): Promise<SaveApplicationResult> {
  const { email, fields } = getApplicationProfile(applicationInput);
  const password = validatePassword(passwordInput, true);

  return updateDatabase<SaveApplicationResult>(async (database) => {
    const existingUser = database.users[email];
    if (existingUser && !(await passwordMatches(password, existingUser))) {
      return {
        result: { success: false, error: "Invalid email or password." },
        changed: false,
      };
    }

    if (!existingUser) {
      const salt = randomBytes(16).toString("hex");
      const passwordHash = await hashPassword(password, salt);
      database.users[email] = {
        id: randomUUID(),
        email,
        passwordSalt: salt,
        passwordHash: passwordHash.toString("hex"),
        createdAt: new Date().toISOString(),
      };
    }

    const id = `user_${Date.now()}_${randomBytes(5).toString("hex")}`;
    database.profiles[id] = {
      ...fields,
      email,
      userId: database.users[email].id,
      id,
      Policy_ID: `POL-${Date.now()}-${randomBytes(5).toString("hex").toUpperCase()}`,
      createdAt: new Date().toISOString(),
    };

    return { result: { success: true, id, email }, changed: true };
  });
}

export async function getLatestApplicationProfile(
  email: string,
): Promise<Record<string, unknown> | null> {
  const database = await readDatabase();
  const profiles = Object.values(database.profiles)
    .filter((profile) => profile.email === email)
    .sort((left, right) => {
      const leftCreated = typeof left.createdAt === "string" ? left.createdAt : "";
      const rightCreated = typeof right.createdAt === "string" ? right.createdAt : "";
      return rightCreated.localeCompare(leftCreated);
    });
  return profiles[0] ?? null;
}

function getEditableProfileFields(input: unknown): Record<string, string> {
  if (!isRecord(input)) {
    throw new AuthInputError("Profile details are invalid.");
  }

  const age = Number(input.age);
  const heightCm = Number(input.heightCm);
  const weightKg = Number(input.weightKg);
  if (!Number.isInteger(age) || age < 16 || age > 25) {
    throw new AuthInputError("Age must be between 16 and 25.");
  }
  if (!Number.isFinite(heightCm) || heightCm < 50 || heightCm > 250) {
    throw new AuthInputError("Enter a valid height in centimetres.");
  }
  if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 400) {
    throw new AuthInputError("Enter a valid weight in kilograms.");
  }
  if (input.sex !== "Female" && input.sex !== "Male") {
    throw new AuthInputError("Select a valid sex.");
  }
  if (
    input.selectedPlanTier !== "Basic" &&
    input.selectedPlanTier !== "Standard" &&
    input.selectedPlanTier !== "Plus"
  ) {
    throw new AuthInputError("Select a valid plan tier.");
  }
  if (input.policyTerm !== "1 Semester" && input.policyTerm !== "Annual") {
    throw new AuthInputError("Select a valid policy term.");
  }

  return {
    age: String(age),
    heightCm: String(heightCm),
    weightKg: String(weightKg),
    sex: input.sex,
    selectedPlanTier: input.selectedPlanTier,
    policyTerm: input.policyTerm,
  };
}

export async function updateLatestApplicationProfile(
  emailInput: unknown,
  input: unknown,
): Promise<
  | { success: true; profile: Record<string, unknown> }
  | { success: false; error: string }
> {
  const email = normalizeEmail(emailInput);
  const fields = getEditableProfileFields(input);
  type UpdateResult =
    | { success: true; profile: Record<string, unknown> }
    | { success: false; error: string };

  return updateDatabase<UpdateResult>(async (database) => {
    const user = database.users[email];
    if (!user) {
      return {
        result: { success: false, error: "Your account could not be found." },
        changed: false,
      };
    }

    const profiles = Object.values(database.profiles)
      .filter(
        (profile) => profile.email === email && profile.userId === user.id,
      )
      .sort((left, right) => {
        const leftCreated =
          typeof left.createdAt === "string" ? left.createdAt : "";
        const rightCreated =
          typeof right.createdAt === "string" ? right.createdAt : "";
        return rightCreated.localeCompare(leftCreated);
      });
    const profile = profiles[0];
    if (!profile) {
      return {
        result: {
          success: false,
          error: "No application profile is available to update.",
        },
        changed: false,
      };
    }
    if (
      Number(fields.age) < 18 &&
      profile.under18GuardianConsent !== "Yes"
    ) {
      return {
        result: {
          success: false,
          error: "Guardian consent is required for applicants under 18.",
        },
        changed: false,
      };
    }

    Object.assign(profile, fields, { updatedAt: new Date().toISOString() });
    return {
      result: { success: true, profile: { ...profile } },
      changed: true,
    };
  });
}

function validateDate(value: unknown, label: string): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new AuthInputError(`Enter a valid ${label.toLowerCase()}.`);
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new AuthInputError(`Enter a valid ${label.toLowerCase()}.`);
  }
  return value;
}

export async function createClaim(
  emailInput: unknown,
  input: unknown,
): Promise<ClaimRecord> {
  const email = normalizeEmail(emailInput);
  if (!isRecord(input)) {
    throw new AuthInputError("Claim details are invalid.");
  }
  const incidentDate = validateDate(input.incidentDate, "incident date");
  if (incidentDate > new Date().toISOString().slice(0, 10)) {
    throw new AuthInputError("The incident date cannot be in the future.");
  }
  const claimTypes = [
    "Hospitalization",
    "Outpatient consultation",
    "Prescription / pharmacy",
    "Accident / urgent care",
    "Other",
  ];
  const claimType = input.claimType;
  const description = input.description;
  if (typeof claimType !== "string" || !claimTypes.includes(claimType)) {
    throw new AuthInputError("Select a valid claim category.");
  }
  if (
    typeof description !== "string" ||
    description.trim().length === 0 ||
    description.trim().length > 1500
  ) {
    throw new AuthInputError("Add a description of up to 1,500 characters.");
  }

  return updateDatabase(async (database) => {
    const user = database.users[email];
    if (!user) throw new AuthInputError("Your account could not be found.");
    const claim: ClaimRecord = {
      id: randomUUID(),
      userId: user.id,
      incidentDate,
      claimType,
      description: description.trim(),
      status: "Saved locally",
      createdAt: new Date().toISOString(),
    };
    database.claims.push(claim);
    return { result: claim, changed: true };
  });
}

export async function createAppointmentRequest(
  emailInput: unknown,
  input: unknown,
): Promise<AppointmentRecord> {
  const email = normalizeEmail(emailInput);
  if (!isRecord(input)) {
    throw new AuthInputError("Appointment details are invalid.");
  }
  const preferredDate = validateDate(input.preferredDate, "appointment date");
  const preferredTime = input.preferredTime;
  const service = input.service;
  const notes = input.notes;
  if (
    typeof preferredTime !== "string" ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(preferredTime)
  ) {
    throw new AuthInputError("Select a valid preferred time.");
  }
  if (
    new Date(`${preferredDate}T${preferredTime}:00`).getTime() <= Date.now()
  ) {
    throw new AuthInputError("Choose a future date and time.");
  }
  const services = [
    "Coverage review",
    "Claims guidance",
    "General enquiry",
  ];
  if (typeof service !== "string" || !services.includes(service)) {
    throw new AuthInputError("Select a valid appointment topic.");
  }
  if (
    typeof notes !== "string" ||
    notes.trim().length > 500
  ) {
    throw new AuthInputError("Notes must be 500 characters or fewer.");
  }

  return updateDatabase(async (database) => {
    const user = database.users[email];
    if (!user) throw new AuthInputError("Your account could not be found.");
    const appointment: AppointmentRecord = {
      id: randomUUID(),
      userId: user.id,
      service,
      preferredDate,
      preferredTime,
      notes: notes.trim(),
      status: "Request recorded",
      createdAt: new Date().toISOString(),
    };
    database.appointments.push(appointment);
    return { result: appointment, changed: true };
  });
}

export async function createPublicReview(input: unknown): Promise<ReviewRecord> {
  if (!isRecord(input)) {
    throw new ReviewInputError("Review details are invalid.");
  }

  const displayName =
    typeof input.displayName === "string"
      ? input.displayName.trim().replace(/\s+/g, " ")
      : "";
  const comment = typeof input.comment === "string" ? input.comment.trim() : "";
  const rating = input.rating;

  if (
    displayName.length < 1 ||
    displayName.length > 40 ||
    /[\u0000-\u001f\u007f]/.test(displayName)
  ) {
    throw new ReviewInputError("Enter a display name between 1 and 40 characters.");
  }
  if (comment.length < 10 || comment.length > 500) {
    throw new ReviewInputError("Write a review between 10 and 500 characters.");
  }
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ReviewInputError("Choose a rating from 1 to 5 stars.");
  }
  if (input.consentToPublish !== true) {
    throw new ReviewInputError("Consent is required to publish your review.");
  }

  return updateDatabase(async (database) => {
    const review: ReviewRecord = {
      id: randomUUID(),
      displayName,
      comment,
      rating,
      createdAt: new Date().toISOString(),
    };
    database.reviews.push(review);
    if (database.reviews.length > REVIEW_STORAGE_LIMIT) {
      database.reviews.splice(0, database.reviews.length - REVIEW_STORAGE_LIMIT);
    }
    return { result: review, changed: true };
  });
}

export async function getPublicReviews(): Promise<{
  reviews: ReviewRecord[];
  reviewCount: number;
  averageRating: number;
}> {
  const database = await readDatabase();
  const sortedReviews = [...database.reviews].sort((left, right) =>
    right.createdAt.localeCompare(left.createdAt),
  );
  const reviewCount = database.reviews.length;
  const averageRating = reviewCount
    ? database.reviews.reduce((total, review) => total + review.rating, 0) / reviewCount
    : 0;

  return {
    reviews: sortedReviews.slice(0, 100),
    reviewCount,
    averageRating,
  };
}

export async function getUserPortalRecords(emailInput: unknown): Promise<{
  claims: ClaimRecord[];
  appointments: AppointmentRecord[];
}> {
  const email = normalizeEmail(emailInput);
  const database = await readDatabase();
  const userId = database.users[email]?.id;
  if (!userId) throw new AuthInputError("Your account could not be found.");

  return {
    claims: database.claims
      .filter((claim) => claim.userId === userId)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    appointments: database.appointments
      .filter((appointment) => appointment.userId === userId)
      .sort((left, right) =>
        right.createdAt.localeCompare(left.createdAt),
      ),
  };
}

export async function deleteAccountData(
  email: string,
  token: string,
): Promise<boolean> {
  if (!/^[a-f0-9]{64}$/i.test(token)) return false;
  return updateDatabase(async (database) => {
    const sessionId = sessionKey(token);
    const session = database.sessions[sessionId];
    if (
      !session ||
      session.email !== email ||
      session.expiresAt <= Date.now() ||
      database.users[email]?.id !== session.userId
    ) {
      return { result: false, changed: false };
    }

    for (const [id, profile] of Object.entries(database.profiles)) {
      if (profile.email === email) delete database.profiles[id];
    }
    database.claims = database.claims.filter(
      (claim) => claim.userId !== session.userId,
    );
    database.appointments = database.appointments.filter(
      (appointment) => appointment.userId !== session.userId,
    );
    delete database.users[email];
    for (const [key, savedSession] of Object.entries(database.sessions)) {
      if (savedSession.email === email) delete database.sessions[key];
    }
    return { result: true, changed: true };
  });
}
