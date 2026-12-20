"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import NavBar from "@/components/NavBar";
import PolicyDocumentsDialog from "@/components/PolicyDocumentsDialog";
import ClaimModal from "@/components/ClaimModal";
import AppointmentsModal from "@/components/AppointmentsModal";
import { useUserProfile } from "@/components/accepted/hooks/useUserProfile";
import { usePremiumCalculation } from "@/components/accepted/hooks/usePremiumCalculation";
import HeritagePremiumCard from "@/components/accepted/components/HeritagePremiumCard";
import QuickActionsCard from "@/components/accepted/components/QuickActionsCard";

function formatPHP(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return "Not available";
  }
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
}

export default function PremiumPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [showDocuments, setShowDocuments] = useState(false);
  const [showAppointments, setShowAppointments] = useState(false);
  const [showClaim, setShowClaim] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, router, user]);

  const {
    userProfile,
    isLoading: profileLoading,
  } = useUserProfile(user?.email);
  const { quote, calculationError, monthlyLoading } =
    usePremiumCalculation(userProfile);

  if (authLoading || !user) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-[#f7f6f2] text-sm text-[#615f5a]"
        aria-live="polite"
      >
        Checking your account…
      </main>
    );
  }

  const firstName =
    typeof userProfile?.firstName === "string"
      ? userProfile.firstName.trim()
      : "";
  const estimateMessage =
    !profileLoading && user?.email && !userProfile
      ? "No application was found for this account. Apply for coverage to create a premium estimate."
      : calculationError;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <NavBar />
      <main className="mx-auto max-w-6xl px-4 pb-14 pt-24 sm:px-6">
        <header className="mb-8">
          <h1 className="text-left font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Hi{firstName ? `, ${firstName}` : ""}
          </h1>
        </header>

        <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,520px)_minmax(320px,1fr)]">
          <div className="flex justify-center">
            <HeritagePremiumCard profile={userProfile} />
          </div>

          <section
            aria-labelledby="monthly-premium-heading"
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-card p-6 shadow-sm sm:p-8"
          >
            <div>
              <h2
                id="monthly-premium-heading"
                className="text-xl font-semibold text-foreground"
              >
                Monthly premium
              </h2>
              <div className="mt-6 flex flex-wrap items-baseline gap-2">
                <p className="text-4xl font-semibold tracking-tight text-tiger-brown sm:text-5xl">
                  {monthlyLoading
                    ? "Calculating…"
                    : formatPHP(quote?.monthlyPremium)}
                </p>
                <span className="text-sm text-muted-foreground">/ month</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {quote
                  ? `${formatPHP(quote.grossPremium)} total over ${quote.termMonths} months`
                  : monthlyLoading
                    ? "Calculating your term total…"
                    : "A term total will appear when a valid application is available."}
              </p>
            </div>

            {estimateMessage ? (
              <p
                role="alert"
                className="mt-8 border-l-2 border-red-500 pl-3 text-xs leading-5 text-red-800"
              >
                {estimateMessage}
              </p>
            ) : (
              <dl className="mt-8 space-y-3 border-t border-border pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Plan tier</dt>
                  <dd className="font-medium capitalize text-foreground">
                    {userProfile?.selectedPlanTier || "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Policy term</dt>
                  <dd className="font-medium text-foreground">
                    {userProfile?.policyTerm || "—"}
                  </dd>
                </div>
              </dl>
            )}
          </section>
        </div>

        <QuickActionsCard
          onViewDocuments={() => setShowDocuments(true)}
          onAppointments={() => setShowAppointments(true)}
          onFileClaim={() => setShowClaim(true)}
        />
      </main>

      <PolicyDocumentsDialog
        open={showDocuments}
        onOpenChange={setShowDocuments}
        profile={userProfile}
        quote={quote}
      />
      <AppointmentsModal
        open={showAppointments}
        onOpenChange={setShowAppointments}
      />
      <ClaimModal open={showClaim} onOpenChange={setShowClaim} />
    </div>
  );
}
