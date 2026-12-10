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
        label="Cohort Applications"
        value={kpis.totalCohort.toLocaleString("en-PH")}
        tone="brand"
      />
      <StatTile
        label="Insurable & Priced"
        value={kpis.insurablePricingCount.toLocaleString("en-PH")}
        tone="positive"
      />
      <StatTile
        label="Declined (Critical R4)"
        value={kpis.declinedR4Count.toLocaleString("en-PH")}
        tone="negative"
      />
      <StatTile
        label="12m Gross Claims"
        value={formatPHP(kpis.totalGrossClaims12m)}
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
