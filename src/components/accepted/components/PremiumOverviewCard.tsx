import type { ApplicationData } from "@/components/ApplicationModal";
import type { PricingQuote } from "@/lib/premium_coeffs";

interface PremiumOverviewCardProps {
  quote: PricingQuote | null;
  profile: (ApplicationData & { Policy_ID?: unknown }) | null;
  calculationError: string | null;
  monthlyLoading: boolean;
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

function SummaryLine({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-[#e6e2d9] py-3 last:border-0">
      <dt className="text-sm text-[#615f5a]">{label}</dt>
      <dd className="text-right text-sm font-medium text-[#292b2b]">{value}</dd>
    </div>
  );
}

export default function PremiumOverviewCard({
  quote,
  profile,
  calculationError,
  monthlyLoading,
}: PremiumOverviewCardProps) {
  const breakdown = quote?.breakdown;
  const term = typeof profile?.policyTerm === "string" ? profile.policyTerm : "—";
  const plan =
    typeof profile?.selectedPlanTier === "string"
      ? profile.selectedPlanTier
      : "—";
  const policyId =
    typeof profile?.Policy_ID === "string" ? profile.Policy_ID : "—";

  return (
    <section
      aria-labelledby="estimate-heading"
      className="overflow-hidden border border-[#d9d4c8] bg-white"
    >
      <div className="grid md:grid-cols-[1.05fr_0.95fr]">
        <div className="flex flex-col justify-between px-6 py-7 sm:px-8 sm:py-9">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#77736a]">
              Premium estimate
            </p>
            <h2 id="estimate-heading" className="mt-2 text-xl font-semibold text-[#252a2a]">
              Estimated monthly premium
            </h2>
            <div className="mt-6 flex items-baseline gap-2">
              <p className="text-4xl font-semibold tracking-tight text-[#6b4a2d] sm:text-5xl">
                {monthlyLoading
                  ? "Calculating…"
                  : formatPHP(quote?.monthlyPremium)}
              </p>
              <span className="text-sm text-[#6c6a65]">/ month</span>
            </div>
            <p className="mt-2 text-sm text-[#6c6a65]">
              {quote
                ? `${formatPHP(quote.grossPremium)} total over ${quote.termMonths} months`
                : "A term total will appear when a valid application is available."}
            </p>
          </div>
          <p className="mt-8 max-w-lg border-l-2 border-[#b28a52] pl-3 text-xs leading-5 text-[#6c6a65]">
            Estimate only. This local demo does not issue coverage, collect premiums, or confirm
            benefits.
          </p>
        </div>

        <dl className="border-t border-[#e2ded5] bg-[#f7f6f2] px-6 py-5 sm:px-8 md:border-l md:border-t-0">
          <SummaryLine label="Estimate reference" value={policyId} />
          <SummaryLine label="Plan tier" value={plan} />
          <SummaryLine label="Selected term" value={term} />
          <SummaryLine
            label="Model risk state"
            value={quote?.stateLabel ?? (monthlyLoading ? "Calculating…" : "—")}
          />
          <SummaryLine
            label="Expected gross claims · term"
            value={monthlyLoading ? "Calculating…" : formatPHP(quote?.expectedGrossClaimCost)}
          />
          <SummaryLine
            label="Expected net covered claims · term"
            value={monthlyLoading ? "Calculating…" : formatPHP(quote?.expectedNetClaimCost)}
          />
        </dl>
      </div>

      <div className="border-t border-[#d9d4c8] px-6 py-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#252a2a]">Pricing basis</h3>
            <p className="mt-1 text-sm text-[#6c6a65]">
              Term-level measures from the configured expected-claims model
            </p>
          </div>
          {quote && (
            <span className="text-xs text-[#6c6a65]">
              {breakdown?.monthlyClaimProjection.length ?? 0} projected months
            </span>
          )}
        </div>

        {calculationError ? (
          <p role="alert" className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {calculationError}
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#e2ded5] text-left text-xs uppercase tracking-wide text-[#77736a]">
                  <th scope="col" className="py-2 pr-4 font-medium">Measure</th>
                  <th scope="col" className="py-2 pr-4 text-right font-medium">Value</th>
                  <th scope="col" className="py-2 text-right font-medium">Basis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eeebe4]">
                <tr>
                  <th scope="row" className="py-3 pr-4 text-left font-medium text-[#333533]">
                    Expected gross claims
                  </th>
                  <td className="py-3 pr-4 text-right tabular-nums">{formatPHP(quote?.expectedGrossClaimCost)}</td>
                  <td className="py-3 text-right text-[#6c6a65]">Before plan adjustment</td>
                </tr>
                <tr>
                  <th scope="row" className="py-3 pr-4 text-left font-medium text-[#333533]">
                    Expected net covered claims
                  </th>
                  <td className="py-3 pr-4 text-right tabular-nums">{formatPHP(quote?.expectedNetClaimCost)}</td>
                  <td className="py-3 text-right text-[#6c6a65]">Trend, plan value &amp; COB applied</td>
                </tr>
                <tr>
                  <th scope="row" className="py-3 pr-4 text-left font-medium text-[#333533]">
                    Plan actuarial value
                  </th>
                  <td className="py-3 pr-4 text-right tabular-nums">
                    {breakdown ? `${(breakdown.planActuarialValue * 100).toFixed(0)}%` : "—"}
                  </td>
                  <td className="py-3 text-right text-[#6c6a65]">{plan} tier</td>
                </tr>
                <tr>
                  <th scope="row" className="py-3 pr-4 text-left font-medium text-[#333533]">
                    Coordination of benefits
                  </th>
                  <td className="py-3 pr-4 text-right tabular-nums">
                    {breakdown ? `${(breakdown.cobDiscount * 100).toFixed(0)}%` : "—"}
                  </td>
                  <td className="py-3 text-right text-[#6c6a65]">Applied discount</td>
                </tr>
                <tr>
                  <th scope="row" className="py-3 pr-4 text-left font-medium text-[#333533]">
                    Rider pure premium
                  </th>
                  <td className="py-3 pr-4 text-right tabular-nums">{formatPHP(breakdown?.riderPurePremium)}</td>
                  <td className="py-3 text-right text-[#6c6a65]">For selected term</td>
                </tr>
                <tr className="font-semibold">
                  <th scope="row" className="py-3 pr-4 text-left text-[#292b2b]">
                    Estimated gross premium
                  </th>
                  <td className="py-3 pr-4 text-right tabular-nums">{formatPHP(quote?.grossPremium)}</td>
                  <td className="py-3 text-right text-[#6c6a65]">For selected term</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-4 max-w-4xl text-xs leading-5 text-[#77736a]">
          Gross and net claims are deterministic expected values using configured monthly risk-state
          transitions; they are not Monte Carlo tail-risk estimates. The gross premium also reflects
          configured rider, risk-margin, administration, expense, and profit assumptions.
        </p>
      </div>
    </section>
  );
}
