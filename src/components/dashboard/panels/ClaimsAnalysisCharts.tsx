"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Panel from "../Panel";
import { BRAND, formatPHP } from "@/lib/brand";
import type { DashboardDatasetPayload } from "@/lib/dashboardDatasets";

type ExposureKey =
  | "tobacco"
  | "alcohol"
  | "placement"
  | "sport"
  | "extremeHobby";

const EXPOSURE_TABS: { key: ExposureKey; label: string }[] = [
  { key: "tobacco", label: "Tobacco / Vape" },
  { key: "alcohol", label: "Alcohol Use" },
  { key: "placement", label: "Academic Placement" },
  { key: "sport", label: "Varsity / Sport" },
  { key: "extremeHobby", label: "Extreme Hobby" },
];

export default function ClaimsAnalysisCharts({
  data,
  zeroClaimPct,
}: {
  data: DashboardDatasetPayload["claimsAnalysis"];
  zeroClaimPct: number;
}) {
  const [claimMetric, setClaimMetric] = useState<"mean" | "total">("mean");
  const [exposureKey, setExposureKey] = useState<ExposureKey>("tobacco");

  const exposureRows = data.exposureFactors[exposureKey];

  return (
    <div className="space-y-3">
      {/* Row 1: Claims by Category & State + Severity Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        <Panel
          title="12-Month Gross Claims by Component & Risk State"
          subtitle="Outpatient, pharmacy and inpatient / emergency claims"
        >
          <div className="flex justify-end gap-1 mb-1">
            <button
              type="button"
              onClick={() => setClaimMetric("mean")}
              className={`px-2 py-0.5 text-[10px] rounded border ${
                claimMetric === "mean"
                  ? "bg-tiger-brown text-white border-tiger-brown"
                  : "bg-white text-stone-600 border-stone-200"
              }`}
            >
              Mean / Student
            </button>
            <button
              type="button"
              onClick={() => setClaimMetric("total")}
              className={`px-2 py-0.5 text-[10px] rounded border ${
                claimMetric === "total"
                  ? "bg-tiger-brown text-white border-tiger-brown"
                  : "bg-white text-stone-600 border-stone-200"
              }`}
            >
              Portfolio Total
            </button>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.claimsByCategoryAndState}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="state" tick={{ fontSize: 10 }} />
                <YAxis
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v) => formatPHP(v)}
                />
                <Tooltip
                  formatter={(val: number, name: string) => [
                    formatPHP(val, false),
                    name,
                  ]}
                />
                <Legend verticalAlign="top" align="right" height={22} wrapperStyle={{ fontSize: 10 }} />
                <Bar
                  dataKey={
                    claimMetric === "mean" ? "outpatientMean" : "outpatientTotal"
                  }
                  stackId="c"
                  name="Outpatient"
                  fill={BRAND.sage}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey={
                    claimMetric === "mean" ? "pharmacyMean" : "pharmacyTotal"
                  }
                  stackId="c"
                  name="Pharmacy"
                  fill={BRAND.amber}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey={
                    claimMetric === "mean" ? "inpatientMean" : "inpatientTotal"
                  }
                  stackId="c"
                  name="Inpatient / ER"
                  fill={BRAND.rust}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Annual Gross Claim Severity Distribution"
          subtitle={`Zero-claim rate ${zeroClaimPct}% · Stop-loss cap ₱450,000`}
        >
          <div className="h-[246px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.claimSeverityBuckets}
                margin={{ top: 10, right: 12, left: -10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="bucket"
                  tick={{ fontSize: 10 }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(val: number) => [
                    `${val.toLocaleString("en-PH")} students`,
                    "Count",
                  ]}
                />
                <Bar
                  dataKey="count"
                  name="Students"
                  fill={BRAND.amber}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Row 2: Top Conditions by Mean Annual Claim + Exposure Factors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        <Panel
          title="Top 10 Conditions by Mean Annual Gross Claim"
          subtitle="Claim component breakdown per student"
        >
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.topConditionsByClaim}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v) => formatPHP(v)}
                />
                <YAxis
                  type="category"
                  dataKey="condition"
                  width={150}
                  tick={{ fontSize: 10 }}
                />
                <Tooltip
                  formatter={(val: number, name: string) => [
                    formatPHP(val, false),
                    name,
                  ]}
                />
                <Legend verticalAlign="top" align="right" height={22} wrapperStyle={{ fontSize: 10 }} />
                <Bar
                  dataKey="outpatientMean"
                  stackId="m"
                  name="Outpatient"
                  fill={BRAND.sage}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="pharmacyMean"
                  stackId="m"
                  name="Pharmacy"
                  fill={BRAND.amber}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="inpatientMean"
                  stackId="m"
                  name="Inpatient"
                  fill={BRAND.rust}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Mean Annual Claim by Lifestyle & Exposure Factor"
          subtitle="Tobacco, alcohol, placement, sport and hobby cohorts"
        >
          <div className="flex flex-wrap gap-1 mb-2">
            {EXPOSURE_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setExposureKey(tab.key)}
                className={`px-2 py-0.5 text-[10px] rounded border transition-colors ${
                  exposureKey === tab.key
                    ? "bg-tiger-brown text-white border-tiger-brown"
                    : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="h-[232px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={exposureRows}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v) => formatPHP(v)}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={145}
                  tick={{ fontSize: 10 }}
                />
                <Tooltip
                  formatter={(val: number) => [
                    formatPHP(val, false),
                    "Mean Annual Claim",
                  ]}
                />
                <Bar
                  dataKey="meanAnnualClaim"
                  name="Mean Annual Claim"
                  fill={BRAND.terracotta}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Row 3: Visit & Hospitalization Frequency */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        <Panel
          title="Simulated 12-Month Outpatient Visits"
          subtitle="Annual outpatient visit frequency"
        >
          <div className="h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.opVisitDistribution}
                margin={{ top: 8, right: 12, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bucket" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(val: number) => [
                    `${val.toLocaleString("en-PH")} students`,
                    "Count",
                  ]}
                />
                <Bar
                  dataKey="count"
                  name="Students"
                  fill={BRAND.amber}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Simulated 12-Month Hospitalization Events"
          subtitle="Annual hospitalization frequency"
        >
          <div className="h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.hospEventDistribution}
                margin={{ top: 8, right: 12, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bucket" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(val: number) => [
                    `${val.toLocaleString("en-PH")} students`,
                    "Count",
                  ]}
                />
                <Bar
                  dataKey="count"
                  name="Students"
                  fill={BRAND.rust}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>
  );
}
