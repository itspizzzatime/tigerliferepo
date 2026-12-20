"use client";

import Image from "next/image";
import { useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { ApplicationData } from "@/components/ApplicationModal";
import buildingImage from "@/lib/mbuilding.jpg";

type TierKey = "basic" | "standard" | "plus";

interface HeritagePremiumCardProps {
  profile: (ApplicationData & { Policy_ID?: unknown }) | null;
}

const TIER_CONFIG: Record<
  TierKey,
  { label: string; annualCoverage: string }
> = {
  basic: { label: "BASIC", annualCoverage: "₱75,000" },
  standard: { label: "STANDARD", annualCoverage: "₱150,000" },
  plus: { label: "PLUS", annualCoverage: "₱300,000" },
};

const QR_SIZE = 21;
const QR_FINDER_ORIGINS = [
  [0, 0],
  [QR_SIZE - 7, 0],
  [0, QR_SIZE - 7],
] as const;

function getFinderModule(x: number, y: number): boolean | null {
  for (const [originX, originY] of QR_FINDER_ORIGINS) {
    const localX = x - originX;
    const localY = y - originY;
    if (localX < 0 || localY < 0 || localX >= 7 || localY >= 7) continue;

    return (
      localX === 0 ||
      localY === 0 ||
      localX === 6 ||
      localY === 6 ||
      (localX >= 2 && localX <= 4 && localY >= 2 && localY <= 4)
    );
  }
  return null;
}

function DemoQrCode() {
  const modules = Array.from({ length: QR_SIZE * QR_SIZE }, (_, index) => {
    const x = index % QR_SIZE;
    const y = Math.floor(index / QR_SIZE);
    const finderModule = getFinderModule(x, y);
    const isDark =
      finderModule ?? ((x * 17 + y * 23 + x * y * 7 + (x ^ y) * 3) % 13 < 6);

    return isDark ? <rect key={index} x={x} y={y} width="1" height="1" /> : null;
  });

  return (
    <svg
      role="img"
      aria-label="Decorative demo QR pattern, not scannable"
      viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
      className="h-full w-full"
      shapeRendering="crispEdges"
    >
      <g fill="#382616">{modules}</g>
    </svg>
  );
}

function getTierKey(value: unknown): TierKey | null {
  if (typeof value !== "string") return null;
  const tier = value.trim().toLowerCase();
  return tier === "basic" || tier === "standard" || tier === "plus"
    ? tier
    : null;
}

function getStudentName(profile: ApplicationData | null): string {
  const names = [
    profile?.firstName,
    profile?.middleInitial,
    profile?.lastName,
  ].filter(
    (name): name is string =>
      typeof name === "string" && name.trim().length > 0,
  );

  return names.join(" ") || "Student Member";
}

function getProfileValue(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

export default function HeritagePremiumCard({
  profile,
}: HeritagePremiumCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const tierKey = getTierKey(profile?.selectedPlanTier);
  const tier = tierKey ? TIER_CONFIG[tierKey] : null;
  const studentName = getStudentName(profile);
  const college = getProfileValue(profile?.collegeFaculty, "Thomasian Student");
  const yearLevel = getProfileValue(profile?.yearLevel, "Student Member");
  const policyId = getProfileValue(
    profile?.Policy_ID,
    "Member reference pending",
  );
  const policyTerm = getProfileValue(profile?.policyTerm, "—");

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const horizontal = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const vertical = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    setTilt({ x: -vertical * 7, y: horizontal * 7 });
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };

  return (
    <section aria-label="Student health insurance card" className="w-full max-w-[520px]">
      <div
        className="relative"
        style={{ perspective: "1400px" }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div
          data-testid="member-card-draft"
          className="relative aspect-[1.5/1]"
          style={{
            transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${isHovered ? 1.025 : 1})`,
            transformStyle: "preserve-3d",
            transition: isHovered
              ? "transform 90ms ease-out"
              : "transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1)",
            willChange: "transform",
          }}
        >
          <div
            className="absolute inset-0 transition-transform duration-700 ease-out motion-reduce:transition-none"
            style={{
              transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              transformStyle: "preserve-3d",
            }}
          >
            <div
              aria-hidden={isFlipped}
              className="absolute inset-0 overflow-hidden rounded-[24px] border p-2.5 shadow-2xl sm:p-3"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 84% 8%, rgba(255,255,255,0.96), transparent 34%), linear-gradient(132deg, #fffdf7 0%, #f5eedb 54%, #dfc997 100%)",
                borderColor: "#BDAA7D",
                backfaceVisibility: "hidden",
              }}
            >
              <div
                className="relative flex h-full flex-col justify-between overflow-hidden rounded-[18px] border p-3 sm:p-4"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.22)",
                  borderColor: "rgba(128, 96, 42, 0.34)",
                  color: "#292318",
                }}
              >
                <Image
                  src={buildingImage}
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 640px) 100vw, 520px"
                  className="pointer-events-none absolute -right-[7%] -top-[8%] z-0 h-[116%] w-[72%] object-cover object-[center_38%]"
                  style={{ opacity: 0.24, mixBlendMode: "multiply" }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[1]"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(255,251,238,0.97) 0%, rgba(255,251,238,0.76) 42%, rgba(255,251,238,0.12) 100%)",
                  }}
                />

                <header className="relative z-10 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-body text-[8px] font-semibold uppercase tracking-[0.16em] sm:text-[9px]">
                      Thomasian Student Health Insurance Card
                    </p>
                    <p className="mt-1 font-body text-[22px] font-extrabold leading-none tracking-tight sm:text-[26px]">
                      <span className="text-[#F9BA5C]">Tiger</span>
                      <span className="text-[#BC761F]">Care</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-full border border-[#80602a]/40 bg-white/60 px-2.5 py-1 font-body text-[8px] font-bold tracking-[0.12em] text-[#704800] sm:text-[9px]">
                      {tier?.label ?? "MEMBER"}
                    </span>
                    <Image
                      src="/favicon.ico"
                      alt=""
                      width={64}
                      height={64}
                      unoptimized
                      className="h-12 w-12 shrink-0 object-contain drop-shadow-sm sm:h-14 sm:w-14"
                    />
                  </div>
                </header>

                <div className="relative z-10 min-w-0 py-1">
                  <p className="font-body text-[8px] font-bold uppercase tracking-[0.2em] text-[#665B48] sm:text-[9px]">
                    Student member
                  </p>
                  <h3 className="mt-1 max-w-[82%] truncate font-body text-[22px] font-bold leading-tight tracking-tight sm:text-[28px]">
                    {studentName}
                  </h3>
                  <p className="mt-1 max-w-[82%] truncate font-body text-[10px] font-medium text-[#665B48] sm:text-xs">
                    {college} · {yearLevel}
                  </p>
                </div>

                <footer className="relative z-10 flex min-w-0 items-end justify-between gap-3 border-t border-[#644b23]/30 pt-2">
                  <div className="min-w-0">
                    <p className="font-body text-[7px] font-bold uppercase tracking-[0.16em] text-[#665B48] sm:text-[8px]">
                      Annual coverage
                    </p>
                    <p className="mt-0.5 font-body text-sm font-bold sm:text-base">
                      {tier?.annualCoverage ?? "—"}
                      <span className="ml-1 text-[9px] font-medium text-[#665B48]">
                        / yr
                      </span>
                    </p>
                    <p className="mt-1 max-w-48 truncate font-mono text-[7px] text-[#665B48] sm:text-[8px]">
                      Ref. {policyId}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-end gap-2">
                    <div className="text-right">
                      <p className="font-body text-[7px] font-bold uppercase tracking-[0.16em] text-[#665B48] sm:text-[8px]">
                        Policy term
                      </p>
                      <p className="mt-1 font-body text-[10px] font-semibold sm:text-[11px]">
                        {policyTerm}
                      </p>
                    </div>
                    <div className="w-12 shrink-0 sm:w-14">
                      <div className="aspect-square">
                        <DemoQrCode />
                      </div>
                      <p className="mt-0.5 text-center font-mono text-[6px] font-bold uppercase tracking-wide text-[#51432d]">
                        Demo
                      </p>
                    </div>
                  </div>
                </footer>
              </div>
            </div>

            <div
              aria-hidden={!isFlipped}
              className="absolute inset-0 overflow-hidden rounded-[24px] border p-2.5 shadow-2xl sm:p-3"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 84% 8%, rgba(255,255,255,0.96), transparent 34%), linear-gradient(132deg, #fffdf7 0%, #f5eedb 54%, #dfc997 100%)",
                borderColor: "#BDAA7D",
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
            >
              <div
                className="relative flex h-full flex-col overflow-hidden rounded-[18px] border p-3 sm:p-4"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.4)",
                  borderColor: "rgba(128, 96, 42, 0.34)",
                  color: "#292318",
                }}
              >
                <header className="flex items-start justify-between gap-3 border-b border-[#80602a]/30 pb-2">
                  <div>
                    <p className="font-body text-[7px] font-semibold uppercase tracking-[0.16em] text-[#665B48] sm:text-[8px]">
                      TigerCare · member information
                    </p>
                    <h3 className="mt-1 font-body text-base font-extrabold tracking-tight sm:text-lg">
                      Coverages &amp; terms
                    </h3>
                  </div>
                  <span className="rounded-full border border-[#80602a]/40 bg-[#fffaf0]/60 px-2 py-1 font-body text-[7px] font-bold uppercase tracking-wide text-[#704800]">
                    {tier?.label ?? "MEMBER"}
                  </span>
                </header>

                <div className="grid min-h-0 flex-1 grid-cols-2 gap-3 pt-2 sm:gap-4">
                  <section aria-labelledby="card-coverages-heading">
                    <h4
                      id="card-coverages-heading"
                      className="font-body text-[7px] font-bold uppercase tracking-[0.12em] text-[#704800] sm:text-[8px]"
                    >
                      Coverages
                    </h4>
                    <ul className="mt-1.5 space-y-1.5 font-body text-[8px] leading-[1.25] sm:text-[9px]">
                      <li>
                        <strong>Hospitalization:</strong> up to ₱30,000 per year.
                      </li>
                      <li>
                        <strong>Outpatient:</strong> doctor visits and consultations.
                      </li>
                      <li>
                        <strong>Medication:</strong> generic and brand-name prescriptions.
                      </li>
                      <li>
                        <strong>Emergency:</strong> 24/7 emergency room coverage.
                      </li>
                    </ul>
                  </section>

                  <section aria-labelledby="card-terms-heading">
                    <h4
                      id="card-terms-heading"
                      className="font-body text-[7px] font-bold uppercase tracking-[0.12em] text-[#704800] sm:text-[8px]"
                    >
                      Terms of service · summary
                    </h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-3 font-body text-[7px] leading-[1.25] sm:text-[8px]">
                      <li>
                        Benefits follow the selected policy; pre-existing conditions may have waiting periods.
                      </li>
                      <li>
                        Coverage applies only during the active term. Missed premiums may suspend or cancel benefits.
                      </li>
                      <li>
                        Exclusions include cosmetic and non-prescription care, intentional self-harm, and certain non-accredited, high-risk, or illegal services.
                      </li>
                      <li>
                        Cancellation requires 30 days&apos; written notice; eligible annual payments may receive a prorated refund.
                      </li>
                    </ul>
                  </section>
                </div>

                <footer className="mt-auto flex items-end justify-between gap-2 border-t border-[#80602a]/30 pt-1.5">
                  <p className="max-w-[72%] font-body text-[6px] leading-tight text-[#665B48] sm:text-[7px]">
                    Summary only. This local demo does not issue coverage or confirm benefits.
                  </p>
                  <p className="shrink-0 font-body text-[7px] font-semibold text-[#704800] sm:text-[8px]">
                    Click to return
                  </p>
                </footer>
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label={
              isFlipped
                ? "Show the front of the student health insurance card"
                : "Show coverage and terms on the back of the student health insurance card"
            }
            aria-pressed={isFlipped}
            onClick={() => setIsFlipped((flipped) => !flipped)}
            className="absolute inset-0 z-20 rounded-[24px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#d39a3c] focus-visible:ring-offset-4"
          >
            <span className="sr-only">
              {isFlipped
                ? "Return to the front of the card."
                : "View coverage and terms."}
            </span>
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {isFlipped
          ? "Showing coverage and terms on the back of the card."
          : "Showing the front of the student health insurance card."}
      </p>
    </section>
  );
}
