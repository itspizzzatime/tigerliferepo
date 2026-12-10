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
    <div className="min-h-screen bg-stone-50">
      <NavBar />
      <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-20 pb-6 space-y-3">
        <DashboardHeader />
        <KpiStrip kpis={data.kpis} />
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-4 items-start">
          <div className="min-w-0 space-y-3">
            <div
              role="tablist"
              aria-label="Dashboard sections"
              className="flex items-center gap-1 border-b border-stone-200 overflow-x-auto"
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? "text-tiger-brown"
                      : "text-stone-500 hover:text-stone-700"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`absolute -bottom-px left-0 right-0 h-[2px] rounded-full bg-ust-gold transition-transform origin-left ${
                      activeTab === tab.id ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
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
          </div>

          <div className="xl:sticky xl:top-20">
            <SidebarSummaryPanel data={data} />
          </div>
        </div>
      </div>
    </div>
  );
}
