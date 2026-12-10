import { useEffect, useState } from "react";
import { computePremiumFromCoeffs } from "@/lib/premium_coeffs";

export function usePremiumCalculation(userProfile: any | null | undefined) {
  const [monthlyPremium, setMonthlyPremium] = useState<number | null>(null);
  const [monthlyLoading, setMonthlyLoading] = useState(false);

  useEffect(() => {
    if (!userProfile) {
      setMonthlyPremium(null);
      return;
    }

    let mounted = true;

    const calculatePremium = () => {
      setMonthlyLoading(true);
      try {
        const profile = userProfile as any;
        const height = profile?.heightCm ?? profile?.height;
        const weight = profile?.weightKg ?? profile?.weight;
        const medicalCondition = profile?.primaryMedicalCondition;

        if (!height || !weight || (!profile?.age && !profile?.dateOfBirth)) {
          if (mounted) {
            setMonthlyPremium(null);
            setMonthlyLoading(false);
          }
          return;
        }

        const philhealthActive = profile.philHealthKonsultaActive === "Yes";
        const parentHmoActive = profile.parentHmoDependent === "Yes";
        const cobDiscount = Math.min(
          0.35,
          (philhealthActive ? 0.12 : 0) + (parentHmoActive ? 0.25 : 0),
        );
        const activeRiderCount =
          (profile.hazardousHobbyRiderRequested === "Yes" ? 1 : 0) +
          (profile.maternityRiderRequested === "Yes" ? 1 : 0);

        const premium = computePremiumFromCoeffs({
          age: profile.age,
          dateOfBirth: profile.dateOfBirth,
          sex: profile.sex,
          height: Number(height),
          weight: Number(weight),
          tobaccoUse: profile.tobaccoOrVapeUse ?? profile.tobaccoUse,
          alcoholConsumption: profile.alcoholConsumption ?? profile.alcoholUse,
          substanceUse:
            profile.substanceUse ?? profile.nonPrescribedNarcoticsUse,
          currentMedications:
            profile.maintenanceMedication ?? profile.currentMedications,
          priorOutpatientConsults: profile.prior1YrOutpatientConsults,
          priorHospitalizations: profile.prior2YrHospitalizations,
          planTier: profile.selectedPlanTier,
          cobDiscount,
          activeRiderCount,
          preExistingConditions:
            profile.preExistingConditions ??
            (medicalCondition && medicalCondition !== "None"
              ? [medicalCondition]
              : []),
        });

        if (mounted) {
          setMonthlyPremium(Number.isFinite(premium) ? premium : null);
        }
      } catch {
        if (mounted) setMonthlyPremium(null);
      } finally {
        if (mounted) setMonthlyLoading(false);
      }
    };

    calculatePremium();

    return () => {
      mounted = false;
    };
  }, [userProfile]);

  return { monthlyPremium, monthlyLoading };
}
