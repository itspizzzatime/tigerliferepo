import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Shield,
  Wallet,
} from "lucide-react";
import StatTile from "./StatTile";
import { formatPHP } from "@/lib/brand";
import type { DashboardDatasetPayload } from "@/lib/dashboardDatasets";

export default function KpiStrip({
  kpis,
}: {
  kpis: DashboardDatasetPayload["kpis"];
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
      <StatTile
        icon={FileText}
        label="Cohort Applications"
        value={kpis.totalCohort.toLocaleString("en-PH")}
        tone="brand"
      />
      <StatTile
        icon={CheckCircle2}
        label="Insurable & Priced"
        value={kpis.insurablePricingCount.toLocaleString("en-PH")}
        tone="positive"
      />
      <StatTile
        icon={AlertTriangle}
        label="Declined (Critical R4)"
        value={kpis.declinedR4Count.toLocaleString("en-PH")}
        tone="negative"
      />
      <StatTile
        icon={Activity}
        label="12m Gross Claims"
        value={formatPHP(kpis.totalGrossClaims12m)}
        tone="neutral"
      />
      <StatTile
        icon={Wallet}
        label="Portfolio Premium"
        value={formatPHP(kpis.totalGrossPremium)}
        tone="brand"
      />
      <StatTile
        icon={Shield}
        label="Expected MLR"
        value={`${kpis.expectedMlrPct.toFixed(1)}%`}
        tone="positive"
      />
    </div>
  );
}
