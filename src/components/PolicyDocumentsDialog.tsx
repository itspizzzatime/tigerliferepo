"use client";

import type { ApplicationData } from "@/components/ApplicationModal";
import type { PricingQuote } from "@/lib/premium_coeffs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface PolicyDocumentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: (ApplicationData & { Policy_ID?: unknown }) | null;
  quote: PricingQuote | null;
}

function formatPHP(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return "Not available";
  }
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
}

function downloadTextFile(filename: string, contents: string): void {
  const file = new Blob([contents], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function PolicyDocumentsDialog({
  open,
  onOpenChange,
  profile,
  quote,
}: PolicyDocumentsDialogProps) {
  const policyId =
    typeof profile?.Policy_ID === "string" ? profile.Policy_ID : "estimate";
  const plan =
    typeof profile?.selectedPlanTier === "string"
      ? profile.selectedPlanTier
      : "Not selected";
  const term =
    typeof profile?.policyTerm === "string" ? profile.policyTerm : "Not selected";
  const generatedAt = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "long",
  }).format(new Date());
  const breakdown = quote?.breakdown;

  const downloadStatement = () => {
    const statement = [
      "TIGERCARE — PREMIUM CALCULATION STATEMENT",
      `Estimate reference: ${policyId}`,
      `Generated: ${generatedAt}`,
      "",
      "ESTIMATE",
      `Plan: ${plan}`,
      `Term: ${term} (${quote?.termMonths ?? "N/A"} months)`,
      `Estimated monthly premium: ${formatPHP(quote?.monthlyPremium)}`,
      `Estimated gross premium for term: ${formatPHP(quote?.grossPremium)}`,
      `Expected gross claims for term: ${formatPHP(quote?.expectedGrossClaimCost)}`,
      `Expected net covered claims for term: ${formatPHP(quote?.expectedNetClaimCost)}`,
      "",
      "PRICING BASIS",
      `Plan actuarial value: ${breakdown ? `${(breakdown.planActuarialValue * 100).toFixed(0)}%` : "N/A"}`,
      `Coordination of benefits discount: ${breakdown ? `${(breakdown.cobDiscount * 100).toFixed(0)}%` : "N/A"}`,
      `Rider pure premium: ${formatPHP(breakdown?.riderPurePremium)}`,
      `Model risk state: ${quote?.stateLabel ?? "N/A"}`,
      "",
      "This is an indicative calculation based on the saved application inputs and configured model assumptions. It is not an insurance policy, a guarantee of eligibility or benefits, an invoice, or a payment receipt. This local demo does not process payments or transmit claims.",
      "",
    ].join("\n");
    downloadTextFile(`tiger-care-premium-statement-${policyId}.txt`, statement);
  };

  const downloadMethodology = () => {
    const methodology = [
      "TIGERCARE — ESTIMATE METHODOLOGY",
      `Estimate reference: ${policyId}`,
      "",
      "The premium estimate uses the selected plan and term, saved application details, a deterministic expected-claims projection with monthly risk-state transitions, and the configured pricing assumptions.",
      "",
      "Expected net covered claims = expected gross claims × configured trend factor × plan actuarial value × (1 − coordination-of-benefits discount).",
      "Pure premium = expected net covered claims + rider pure premium.",
      "Gross term premium = [pure premium × (1 + risk margin) + fixed administration for the term] ÷ [1 − variable expense ratio − profit margin ratio].",
      "Monthly estimate = rounded gross term premium ÷ term months.",
      "",
      `Current configured factors: trend ${breakdown ? breakdown.trendFactor.toFixed(4) : "N/A"}; risk margin ${breakdown ? `${(breakdown.riskMargin * 100).toFixed(2)}%` : "N/A"}; variable expense ${breakdown ? `${(breakdown.variableExpenseRatio * 100).toFixed(2)}%` : "N/A"}; profit margin ${breakdown ? `${(breakdown.profitMarginRatio * 100).toFixed(2)}%` : "N/A"}.`,
      "",
      "This methodology note describes the application model only. It is not an insurance contract, benefit schedule, or actuarial opinion.",
      "",
    ].join("\n");
    downloadTextFile(`tiger-care-estimate-methodology-${policyId}.txt`, methodology);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Personal documents</DialogTitle>
          <DialogDescription>
            View or download the estimate statement and methodology for your account.
          </DialogDescription>
        </DialogHeader>
        <section className="rounded-md border bg-[#f7f6f2] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#77736a]">
                Premium calculation statement
              </p>
              <p className="mt-2 text-2xl font-semibold text-[#6b4a2d]">
                {formatPHP(quote?.monthlyPremium)}
                <span className="ml-1 text-sm font-normal text-[#6c6a65]">/ month</span>
              </p>
            </div>
            <Button type="button" variant="outline" onClick={downloadStatement}>
              Download statement
            </Button>
          </div>
          <dl className="mt-4 grid gap-x-6 sm:grid-cols-2">
            <div className="border-t border-[#e2ded5] py-2">
              <dt className="text-xs text-[#77736a]">Estimate reference</dt>
              <dd className="mt-1 text-sm font-medium">{policyId}</dd>
            </div>
            <div className="border-t border-[#e2ded5] py-2">
              <dt className="text-xs text-[#77736a]">Plan · term</dt>
              <dd className="mt-1 text-sm font-medium">{plan} · {term}</dd>
            </div>
            <div className="border-t border-[#e2ded5] py-2">
              <dt className="text-xs text-[#77736a]">Gross premium · term</dt>
              <dd className="mt-1 text-sm font-medium">{formatPHP(quote?.grossPremium)}</dd>
            </div>
            <div className="border-t border-[#e2ded5] py-2">
              <dt className="text-xs text-[#77736a]">Expected net covered claims · term</dt>
              <dd className="mt-1 text-sm font-medium">{formatPHP(quote?.expectedNetClaimCost)}</dd>
            </div>
          </dl>
        </section>
        <div className="flex items-center justify-between gap-4 rounded-md border px-4 py-3">
          <div>
            <p className="text-sm font-medium">Estimate methodology</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Summary of model inputs and pricing formula
            </p>
          </div>
          <Button type="button" variant="outline" onClick={downloadMethodology}>
            Download
          </Button>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          These locally generated files are estimates, not policy contracts or payment records.
        </p>
      </DialogContent>
    </Dialog>
  );
}
