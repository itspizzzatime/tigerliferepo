"use client";

import { useEffect, useState } from "react";
import type { ApplicationData } from "@/components/ApplicationModal";
import { calculatePricing, type PricingQuote } from "@/lib/premium_coeffs";

export function usePremiumCalculation(
  userProfile: ApplicationData | null | undefined,
) {
  const [quote, setQuote] = useState<PricingQuote | null>(null);
  const [calculationError, setCalculationError] = useState<string | null>(null);
  const [monthlyLoading, setMonthlyLoading] = useState(false);

  useEffect(() => {
    if (!userProfile) {
      setQuote(null);
      setCalculationError(null);
      setMonthlyLoading(false);
      return;
    }

    let mounted = true;
    setMonthlyLoading(true);
    setCalculationError(null);

    try {
      const calculatedQuote = calculatePricing(userProfile);
      if (mounted) setQuote(calculatedQuote);
    } catch (error) {
      if (mounted) {
        setQuote(null);
        setCalculationError(
          error instanceof Error
            ? error.message
            : "Unable to calculate the premium from this application.",
        );
      }
    } finally {
      if (mounted) setMonthlyLoading(false);
    }

    return () => {
      mounted = false;
    };
  }, [userProfile]);

  return {
    quote,
    monthlyPremium: quote?.monthlyPremium ?? null,
    expectedGrossClaimCost: quote?.expectedGrossClaimCost ?? null,
    expectedNetClaimCost: quote?.expectedNetClaimCost ?? null,
    calculationError,
    monthlyLoading,
  };
}
