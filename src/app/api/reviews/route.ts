import { NextResponse } from "next/server";
import {
  createPublicReview,
  getPublicReviews,
  ReviewInputError,
} from "@/lib/localAuthStore";

export const dynamic = "force-dynamic";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 3;
const MAX_BODY_BYTES = 4096;
const submissionTimes = new Map<string, number[]>();

function getClientKey(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return (
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

function getRetryAfterSeconds(clientKey: string): number {
  const now = Date.now();
  const recent = (submissionTimes.get(clientKey) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  );

  if (recent.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    submissionTimes.set(clientKey, recent);
    return Math.max(
      1,
      Math.ceil((recent[0] + RATE_LIMIT_WINDOW_MS - now) / 1000),
    );
  }

  recent.push(now);
  submissionTimes.set(clientKey, recent);
  if (submissionTimes.size > 10_000) {
    const oldestKey = submissionTimes.keys().next().value;
    if (oldestKey) submissionTimes.delete(oldestKey);
  }
  return 0;
}

async function readBoundedBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export async function GET(): Promise<NextResponse> {
  try {
    return NextResponse.json(await getPublicReviews(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Could not load public reviews.", error);
    return NextResponse.json(
      { error: "Reviews are unavailable right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const retryAfter = getRetryAfterSeconds(getClientKey(request));
  if (retryAfter) {
    return NextResponse.json(
      { error: "Too many review submissions. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Review submission is too large." },
      { status: 413 },
    );
  }

  let rawBody: string | null;
  try {
    rawBody = await readBoundedBody(request);
  } catch (error) {
    console.error("Could not read review submission.", error);
    return NextResponse.json(
      { error: "Could not read the review submission." },
      { status: 400 },
    );
  }
  if (rawBody === null) {
    return NextResponse.json(
      { error: "Review submission is too large." },
      { status: 413 },
    );
  }

  let input: unknown;
  try {
    input = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Review submission must be valid JSON." },
      { status: 400 },
    );
  }

  if (
    typeof input === "object" &&
    input !== null &&
    "companyWebsite" in input &&
    typeof input.companyWebsite === "string" &&
    input.companyWebsite.trim()
  ) {
    return NextResponse.json({ review: null }, { status: 201 });
  }

  try {
    const review = await createPublicReview(input);
    return NextResponse.json(
      { review },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof ReviewInputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Could not save public review.", error);
    return NextResponse.json(
      { error: "Your review could not be saved right now." },
      { status: 500 },
    );
  }
}
