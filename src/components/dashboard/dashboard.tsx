"use client";

import { useState } from "react";
import NavBar from "@/components/NavBar";
import DashboardHeader from "./DashboardHeader";
import KpiStrip from "./KpiStrip";
import CohortRiskCharts from "./panels/CohortRiskCharts";
import ClaimsAnalysisCharts from "./panels/ClaimsAnalysisCharts";
import PricingActuarialCharts from "./panels/PricingActuarialCharts";
import SidebarSummaryPanel from "./panels/SidebarSummaryPanel";
import type { DashboardDatasetPayload } from "@/lib/dashboardDatasets";

const TABS = [
  { id: "cohort", label: "Cohort & Risk" },
  { id: "claims", label: "Claims Analysis" },
  { id: "pricing", label: "Pricing & Actuarial Model" },
] as const;

export default function DashboardClient({
  data,
}: {
  data: DashboardDatasetPayload;
}) {
  const [activeTab, setActiveTab] =
    useState<(typeof TABS)[number]["id"]>("cohort");

  return (
    <div className="dashboard-shell">
      <NavBar />
      <div className="dashboard-workspace">
        <DashboardHeader />
        <KpiStrip kpis={data.kpis} />
        <div className="dashboard-split">
          <main className="dashboard-main min-w-0">
            <div
              role="tablist"
              aria-label="Dashboard sections"
              className="dashboard-tabs"
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`dashboard-tab ${
                    activeTab === tab.id
                      ? "dashboard-tab-active"
                      : ""
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "cohort" && (
              <div role="tabpanel">
                <CohortRiskCharts data={data.cohortAndRisk} />
              </div>
            )}
            {activeTab === "claims" && (
              <div role="tabpanel">
                <ClaimsAnalysisCharts
                  data={data.claimsAnalysis}
                  zeroClaimPct={data.kpis.zeroClaimPct}
                />
              </div>
            )}
            {activeTab === "pricing" && (
              <div role="tabpanel">
                <PricingActuarialCharts data={data.pricingAndActuarial} />
              </div>
            )}
          </main>

          <aside className="dashboard-sidebar">
            <SidebarSummaryPanel data={data} />
          </aside>
        </div>
      </div>
    </div>
  );
}
