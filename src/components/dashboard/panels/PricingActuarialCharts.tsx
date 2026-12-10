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

export default function PricingActuarialCharts({
  data,
}: {
  data: DashboardDatasetPayload["pricingAndActuarial"];
}) {
  const [coefSplit, setCoefSplit] = useState<"total" | "routine" | "inpatient">(
    "total",
  );

  const mc = data.portfolioMc;

  // Reshape mlrCoefficients for grouped BarChart by feature across R1, R2, R3
  const featureRows = (data.mlrCoefficients[0]?.features || []).map((f, idx) => {
    const r1 = data.mlrCoefficients.find((c) => c.stateCode === 1)?.features[idx];
    const r2 = data.mlrCoefficients.find((c) => c.stateCode === 2)?.features[idx];
    const r3 = data.mlrCoefficients.find((c) => c.stateCode === 3)?.features[idx];
    return {
      feature: f.label,
      R1: r1 ? Math.round(r1[coefSplit] * 100) / 100 : 0,
      R2: r2 ? Math.round(r2[coefSplit] * 100) / 100 : 0,
      R3: r3 ? Math.round(r3[coefSplit] * 100) / 100 : 0,
    };
  });

  const mcBacktestChart = [
    { label: "Gross Premium", value: mc.totalGrossPremium, fill: BRAND.brown },
    { label: "Expected Claims", value: mc.expectedNetClaims },
    { label: "P95 Claims", value: mc.p95NetClaims },
    { label: "P99 Claims", value: mc.p99NetClaims },
  ];

  return (
    <div className="space-y-3">
      {/* Row 1: Portfolio MC Backtest + Plan Tier Pricing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        <Panel
          title="Portfolio Monte Carlo solvency backtest"
          subtitle={`${mc.insurableStudents.toLocaleString("en-PH")} insurable students · P(MLR > 85%) = ${mc.probExceed85Pct}% · P(MLR > 100%) = ${mc.probExceed100Pct}%`}
        >
          <div className="grid grid-cols-4 divide-x divide-stone-200 border-y border-stone-200 mb-2">
            <div className="px-2 py-1 text-center">
              <p className="text-[10px] text-stone-500">Expected MLR</p>
              <p className="text-sm font-bold text-[#4F5F47]">
                {mc.expectedMlrPct.toFixed(2)}%
              </p>
            </div>
            <div className="px-2 py-1 text-center">
              <p className="text-[10px] text-stone-500">P95 MLR</p>
              <p className="text-sm font-bold text-tiger-brown">
                {mc.p95MlrPct.toFixed(2)}%
              </p>
            </div>
            <div className="px-2 py-1 text-center">
              <p className="text-[10px] text-stone-500">P99 MLR</p>
              <p className="text-sm font-bold text-amber-700">
                {mc.p99MlrPct.toFixed(2)}%
              </p>
            </div>
            <div className="px-2 py-1 text-center">
              <p className="text-[10px] text-stone-500">TVaR99 MLR</p>
              <p className="text-sm font-bold text-rust">
                {mc.tvar99MlrPct.toFixed(2)}%
              </p>
            </div>
          </div>
          <div className="h-[185px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={mcBacktestChart}
                margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v) => formatPHP(v)}
                />
                <Tooltip
                  formatter={(val: number) => [formatPHP(val, false), "PHP"]}
                />
                <Bar
                  dataKey="value"
                  name="Amount (PHP)"
                  fill={BRAND.amber}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Mean Term Gross Premium vs Expected Net Claim by Plan Tier"
          subtitle="Basic AV 70% · Standard AV 80% · Plus AV 85%"
        >
          <div className="h-[246px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.tierSummary}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tier" tick={{ fontSize: 11 }} />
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
                  dataKey="meanGrossPremium"
                  name="Mean Gross Premium"
                  fill={BRAND.brown}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="meanExpectedNetClaim"
                  name="Expected Net Claim"
                  fill={BRAND.amber}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="meanMcGrossLoss"
                  name="MC Gross Loss"
                  fill={BRAND.terracotta}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Row 2: COB Discount Impact + MC Tail Loss by State */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        <Panel
          title="Coordination of Benefits (COB) Discount Impact"
          subtitle="Mean monthly & term gross premium across COB tiers"
        >
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.cobBreakdown}
                margin={{ top: 10, right: 12, left: 0, bottom: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 9 }}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                />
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
                  dataKey="meanMonthlyPremium"
                  name="Mean Monthly Premium"
                  fill={BRAND.sage}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="meanGrossPremium"
                  name="Mean Term Premium"
                  fill={BRAND.amber}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Monte Carlo Loss Tail by Risk State (R1–R3)"
          subtitle="Expected, P95 and P99 annual gross loss"
        >
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.mlrVsMcByState}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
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
                  dataKey="meanMcExpectedAnnual"
                  name="MC Expected"
                  fill={BRAND.sage}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="meanMcP95Annual"
                  name="MC P95"
                  fill={BRAND.amber}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="meanMcP99Annual"
                  name="MC P99"
                  fill={BRAND.rust}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Row 3: Stage 3 MLR Regression Coefficients */}
      <Panel
        title="Stage 3 MLR coefficients by risk state"
        subtitle="OLS monthly cost weights across R1, R2 and R3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex gap-3 text-[11px] text-stone-600">
            {data.mlrCoefficients.map((c) => (
              <span key={c.stateCode}>
                <strong>{c.stateLabel}:</strong> N={c.nTrain.toLocaleString("en-PH")}
              </span>
            ))}
          </div>
          <div className="flex gap-1">
            {(
              [
                { id: "total", label: "Total Model" },
                { id: "routine", label: "Routine (OP+Rx)" },
                { id: "inpatient", label: "Inpatient" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCoefSplit(opt.id)}
                className={`px-2 py-0.5 text-[10px] rounded border ${
                  coefSplit === opt.id
                    ? "bg-tiger-brown text-white border-tiger-brown"
                    : "bg-white text-stone-600 border-stone-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={featureRows}
              margin={{ top: 8, right: 12, left: 0, bottom: 32 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="feature"
                tick={{ fontSize: 10 }}
                interval={0}
                angle={-20}
                textAnchor="end"
              />
              <YAxis
                tick={{ fontSize: 10 }}
                tickFormatter={(v) =>
                  v < 0 ? `(₱${Math.abs(v).toFixed(2)})` : `₱${v.toFixed(2)}`
                }
              />
              <Tooltip
                formatter={(val: number, name: string) => [
                  val < 0
                    ? `(₱${Math.abs(val).toFixed(2)}) / unit`
                    : `₱${val.toFixed(2)} / unit`,
                  name,
                ]}
              />
              <Legend verticalAlign="top" align="right" height={22} wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="R1" name="Low (R1)" fill={BRAND.sage} isAnimationActive={false} />
              <Bar dataKey="R2" name="Moderate (R2)" fill={BRAND.amber} isAnimationActive={false} />
              <Bar dataKey="R3" name="High (R3)" fill={BRAND.rust} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      {/* Row 4: State x Tier Pricing Matrix Table */}
      <Panel
        title="Risk State × Plan Tier Pricing Summary"
        subtitle="Mean monthly premium, term gross premium, expected net claim, and implied MLR"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500">
                <th className="py-1.5 pr-3 font-medium">Risk State</th>
                <th className="py-1.5 pr-3 font-medium">Plan Tier</th>
                <th className="py-1.5 pr-3 font-medium text-right">Students</th>
                <th className="py-1.5 pr-3 font-medium text-right">Mean Monthly</th>
                <th className="py-1.5 pr-3 font-medium text-right">Mean Term</th>
                <th className="py-1.5 pr-3 font-medium text-right">Exp. Net Claim</th>
                <th className="py-1.5 font-medium text-right">Implied MLR</th>
              </tr>
            </thead>
            <tbody>
              {data.tierByStateMatrix.map((row) => (
                <tr
                  key={`${row.state}-${row.tier}`}
                  className="border-b border-stone-100 last:border-0"
                >
                  <td className="py-1.5 pr-3 font-medium text-stone-800">
                    {row.state}
                  </td>
                  <td className="py-1.5 pr-3 text-stone-600">{row.tier}</td>
                  <td className="py-1.5 pr-3 text-right text-stone-700">
                    {row.count.toLocaleString("en-PH")}
                  </td>
                  <td className="py-1.5 pr-3 text-right font-medium text-tiger-brown">
                    {formatPHP(row.meanMonthlyPremium, false)}
                  </td>
                  <td className="py-1.5 pr-3 text-right text-stone-700">
                    {formatPHP(row.meanGrossPremium, false)}
                  </td>
                  <td className="py-1.5 pr-3 text-right text-stone-700">
                    {formatPHP(row.meanExpectedNetClaim, false)}
                  </td>
                  <td className="py-1.5 text-right font-semibold text-[#4F5F47]">
                    {row.impliedMlrPct.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
