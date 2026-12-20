import { Badge } from "@/components/ui/badge";
import Panel from "../Panel";
import { BRAND, formatPHP } from "@/lib/brand";
import type { DashboardDatasetPayload } from "@/lib/dashboardDatasets";

export default function SidebarSummaryPanel({
  data,
}: {
  data: DashboardDatasetPayload;
}) {
  const { kpis, recentSubmissions, cohortHighlights } = data;

  return (
    <div className="space-y-3">
      <Panel
        title="Compliance"
      >
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between py-1 border-b border-stone-100">
            <span className="text-stone-600">RA 10173 Compliant</span>
            <span className="font-semibold text-[#4F5F47]">
              {kpis.compliantCohort.toLocaleString("en-PH")} /{" "}
              {kpis.totalCohort.toLocaleString("en-PH")}
            </span>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-stone-100">
            <span className="text-stone-600">Biometric Audit Flags</span>
            <span className="font-semibold text-amber-700">
              {kpis.biometricVerifyFlags.toLocaleString("en-PH")}
            </span>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-stone-100">
            <span className="text-stone-600">Zero-Claim Rate</span>
            <span className="font-semibold text-tiger-brown">
              {kpis.zeroClaimPct}%
            </span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-stone-600">Expected Net Claims</span>
            <span className="font-semibold text-tiger-brown">
              {formatPHP(kpis.expectedNetClaims)}
            </span>
          </div>
        </div>
      </Panel>

      <Panel
        title={
          recentSubmissions.length > 0
            ? "Recent submissions"
            : "Cohort MLR expected claims"
        }
      >
        {recentSubmissions.length > 0 ? (
          <div className="space-y-1.5">
            {recentSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between px-2 py-1.5 border-b border-stone-100"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-stone-900 truncate">
                    {sub.college} · {sub.yearLevel}
                  </p>
                  <p className="text-[10px] text-stone-500">
                    Age {sub.age} · {sub.planTier} · {sub.policyId}
                  </p>
                </div>
                <Badge
                  className="text-[10px] px-1.5 py-0 border-none shrink-0"
                  style={{
                    background: "#EDF1E9",
                    color: "#4F5F47",
                  }}
                >
                  {sub.status}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-1.5">
            {cohortHighlights.map((rec) => (
              <div
                key={rec.policyId}
                className="flex items-center justify-between px-2 py-1.5 border-b border-stone-100"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-stone-900 truncate">
                    {rec.policyId} · {rec.college}
                  </p>
                  <p className="text-[10px] text-stone-500">
                    {rec.state} · {rec.planTier}
                  </p>
                </div>
                <span
                  className="text-[11px] font-semibold shrink-0"
                  style={{ color: BRAND.brown }}
                  title="MLR-projected gross claim over 12 months"
                >
                  {formatPHP(rec.expectedAnnualGrossClaim, false)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
