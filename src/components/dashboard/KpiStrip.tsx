import StatTile from "./StatTile";
import { formatPHP } from "@/lib/brand";
import type { DashboardDatasetPayload } from "@/lib/dashboardDatasets";

export default function KpiStrip({
  kpis,
}: {
  kpis: DashboardDatasetPayload["kpis"];
}) {
  return (
    <div className="dashboard-kpis" aria-label="Portfolio key figures">
      <StatTile
        label="Applicants"
        value={kpis.totalCohort.toLocaleString("en-PH")}
        tone="brand"
      />
      <StatTile
        label="Insurable & Priced"
        value={kpis.insurablePricingCount.toLocaleString("en-PH")}
        tone="positive"
      />
      <StatTile
        label="Declined"
        value={(kpis.totalCohort - kpis.insurablePricingCount).toLocaleString(
          "en-PH",
        )}
        tone="negative"
      />
      <StatTile
        label="Expected Net Claims"
        value={formatPHP(kpis.expectedNetClaims)}
        tone="neutral"
      />
      <StatTile
        label="Portfolio Premium"
        value={formatPHP(kpis.totalGrossPremium)}
        tone="brand"
      />
      <StatTile
        label="Expected MLR"
        value={`${kpis.expectedMlrPct.toFixed(1)}%`}
        tone="positive"
      />
    </div>
  );
}
