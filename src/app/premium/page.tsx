"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import NavBar from "@/components/NavBar";
import PolicyDocumentsDialog from "@/components/PolicyDocumentsDialog";
import ClaimModal from "@/components/ClaimModal";
import AppointmentsModal from "@/components/AppointmentsModal";
import ProfileSettingsDialog from "@/components/ProfileSettingsDialog";
import CancelSubscriptionDialog from "@/components/CancelSubscriptionDialog";
import { deleteUserData } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { useUserProfile } from "@/components/accepted/hooks/useUserProfile";
import { usePremiumCalculation } from "@/components/accepted/hooks/usePremiumCalculation";
import WelcomeHeader from "@/components/accepted/components/WelcomeHeader";
import PremiumOverviewCard from "@/components/accepted/components/PremiumOverviewCard";
import QuickActionsCard from "@/components/accepted/components/QuickActionsCard";
import CancelSubscriptionCard from "@/components/accepted/components/CancelSubscriptionCard";

export default function PremiumPage() {
  const router = useRouter();
  const { user, logout, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [showDocuments, setShowDocuments] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showAppointments, setShowAppointments] = useState(false);
  const [showClaim, setShowClaim] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, router, user]);

  const {
    userProfile,
    isLoading: profileLoading,
    refreshProfile,
  } = useUserProfile(user?.email);
  const {
    quote,
    calculationError,
    monthlyLoading,
  } = usePremiumCalculation(userProfile);

  const premiumMessage =
    !authLoading && !profileLoading && user?.email && !userProfile
      ? "No application was found for this account. Apply for coverage to create a premium estimate."
      : calculationError;

  const policyId =
    typeof userProfile?.Policy_ID === "string" ? userProfile.Policy_ID : "—";

  const handleConfirmDelete = async () => {
    if (!user?.email) {
      toast({
        title: "Could not identify account",
        description: "Please log in again before deleting your account.",
        variant: "destructive",
      });
      return;
    }

    const result = await deleteUserData(user.email);
    if (result.success) {
      setShowCancelDialog(false);
      await logout();
    } else {
      toast({
        title: "Account was not deleted",
        description: result.error,
        variant: "destructive",
      });
      setShowCancelDialog(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-[#f7f6f2]">
      <NavBar />
      <main className="mx-auto max-w-6xl px-4 pb-14 pt-24 sm:px-6">
        <WelcomeHeader email={user.email} policyId={policyId} />

        <PremiumOverviewCard
          quote={quote}
          profile={userProfile}
          calculationError={premiumMessage}
          monthlyLoading={authLoading || profileLoading || monthlyLoading}
        />

        <QuickActionsCard
          onViewDocuments={() => setShowDocuments(true)}
          onProfileSettings={() => setShowProfile(true)}
          onAppointments={() => setShowAppointments(true)}
          onFileClaim={() => setShowClaim(true)}
        />

        <section className="mt-8 border-t border-[#d9d4c8] pt-2">
          <CancelSubscriptionCard
            onCancelClick={() => setShowCancelDialog(true)}
          />
        </section>
      </main>

      <PolicyDocumentsDialog
        open={showDocuments}
        onOpenChange={setShowDocuments}
        profile={userProfile}
        quote={quote}
      />
      <ProfileSettingsDialog
        open={showProfile}
        onOpenChange={setShowProfile}
        profile={userProfile}
        onSaved={async () => {
          await refreshProfile();
        }}
      />
      <AppointmentsModal
        open={showAppointments}
        onOpenChange={setShowAppointments}
      />
      <ClaimModal open={showClaim} onOpenChange={setShowClaim} />
      <CancelSubscriptionDialog
        open={showCancelDialog}
        onOpenChange={setShowCancelDialog}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
