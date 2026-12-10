"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Panel from "../Panel";
import { BRAND, formatPHP } from "@/lib/brand";
import type { DashboardDatasetPayload } from "@/lib/dashboardDatasets";

const STATE_COLORS = [BRAND.sage, BRAND.amber, BRAND.terracotta, BRAND.rust];

function StatBars({
  title,
  items,
}: {
  title: string;
  items: { name: string; value: number }[];
}) {
  const total = items.reduce((s, item) => s + item.value, 0);
  return (
    <div>
      <h4 className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-2">
        {title}
      </h4>
      <div className="space-y-1.5">
        {items.map((item) => (
          <div key={item.name}>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-stone-700 truncate">{item.name}</span>
              <span className="font-semibold text-tiger-brown shrink-0">
                {item.value.toLocaleString("en-PH")}{" "}
                <span className="text-[10px] font-normal text-stone-400">
                  ({total ? ((item.value / total) * 100).toFixed(1) : "0.0"}%)
                </span>
              </span>
            </div>
            <div className="mt-1 h-1.5 bg-stone-100 overflow-hidden">
              <div
                className="h-full bg-ust-gold"
                style={{
                  width: `${total ? (item.value / total) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CohortRiskCharts({
  data,
}: {
  data: DashboardDatasetPayload["cohortAndRisk"];
}) {
  const top10Conditions = data.topMedicalConditions.slice(0, 10);

  return (
    <div className="space-y-3">
      {/* Row 1: Markov Risk States + Top Medical Conditions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
        <Panel
          title="Initial risk state"
          subtitle="Stage 1 underwriting distribution"
        >
          <div className="h-[230px] flex flex-col justify-between">
            <div className="h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.riskStates}
                    dataKey="count"
                    nameKey="state"
                    cx="50%"
                    cy="50%"
                    innerRadius={36}
                    outerRadius={58}
                    paddingAngle={2}
                  >
                    {data.riskStates.map((entry, idx) => (
                      <Cell
                        key={entry.state}
                        fill={STATE_COLORS[idx % STATE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number, name: string) => [
                      `${val.toLocaleString("en-PH")} students`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1 text-[11px]">
              {data.riskStates.map((st, idx) => (
                <div
                  key={st.state}
                  className="flex items-center justify-between"
                >
                  <span className="flex items-center gap-1.5 text-stone-700">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: STATE_COLORS[idx % STATE_COLORS.length],
                      }}
                    />
                    {st.state}
                  </span>
                  <span className="font-medium text-stone-900">
                    {st.count.toLocaleString("en-PH")} ({st.pct}%) ·{" "}
                    <span className="text-stone-500">
                      avg {formatPHP(st.meanAnnualClaim)}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Panel>

        <div className="lg:col-span-2">
          <Panel
            title="Primary medical conditions"
            subtitle={`Healthy baseline: ${data.noneConditionStat.count.toLocaleString("en-PH")} students · avg ${formatPHP(data.noneConditionStat.meanAnnualClaim)}/yr`}
          >
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={top10Conditions}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis
                    type="category"
                    dataKey="condition"
                    width={155}
                    tick={{ fontSize: 10 }}
                  />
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
      </div>

      {/* Row 2: Age Distribution by Risk State + BMI & Sex */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        <Panel
          title="Age Distribution by Risk State"
          subtitle="Ages 16–25 across risk states R1–R4"
        >
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.ageByRiskState}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="age" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend verticalAlign="top" align="right" height={22} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="Low" stackId="a" fill={BRAND.sage} name="Low (R1)" isAnimationActive={false} />
                <Bar
                  dataKey="Moderate"
                  stackId="a"
                  fill={BRAND.amber}
                  name="Moderate (R2)"
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="High"
                  stackId="a"
                  fill={BRAND.terracotta}
                  name="High (R3)"
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="Critical"
                  stackId="a"
                  fill={BRAND.rust}
                  name="Critical (R4)"
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="BMI Distribution & Mean Annual Claim"
          subtitle={`Sex split — Female: ${data.sexBreakdown.find((s) => s.sex === "Female")?.count.toLocaleString("en-PH")} (avg ${formatPHP(data.sexBreakdown.find((s) => s.sex === "Female")?.meanAnnualClaim || 0)}) · Male: ${data.sexBreakdown.find((s) => s.sex === "Male")?.count.toLocaleString("en-PH")} (avg ${formatPHP(data.sexBreakdown.find((s) => s.sex === "Male")?.meanAnnualClaim || 0)})`}
        >
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.bmiDistribution}
                margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bucket" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v) => formatPHP(v)}
                />
                <Tooltip
                  formatter={(val: number, name: string) =>
                    name === "Mean Claim"
                      ? [formatPHP(val, false), name]
                      : [val.toLocaleString("en-PH"), name]
                  }
                />
                <Legend verticalAlign="top" align="right" height={22} wrapperStyle={{ fontSize: 10 }} />
                <Bar
                  yAxisId="left"
                  dataKey="count"
                  name="Students"
                  fill={BRAND.amber}
                  isAnimationActive={false}
                />
                <Bar
                  yAxisId="right"
                  dataKey="meanAnnualClaim"
                  name="Mean Claim"
                  fill={BRAND.brown}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Row 3: Academic Units (Colleges) */}
      <Panel
        title="Enrollment & Mean Annual Claim by College / Faculty"
        subtitle="All 17 academic units"
      >
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.collegeBreakdown}
              margin={{ top: 8, right: 16, left: -10, bottom: 65 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="shortName"
                interval={0}
                angle={-40}
                textAnchor="end"
                height={65}
                tick={{ fontSize: 11 }}
              />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 10 }}
                tickFormatter={(v) => formatPHP(v)}
              />
              <Tooltip
                labelFormatter={(label) =>
                  data.collegeBreakdown.find((c) => c.shortName === label)
                    ?.college || label
                }
                formatter={(val: number, name: string) =>
                  name === "Mean Claim"
                    ? [formatPHP(val, false), name]
                    : [val.toLocaleString("en-PH"), name]
                }
              />
              <Legend verticalAlign="top" align="right" height={22} wrapperStyle={{ fontSize: 10 }} />
              <Bar
                yAxisId="left"
                dataKey="count"
                name="Students"
                fill={BRAND.amber}
                isAnimationActive={false}
              />
              <Bar
                yAxisId="right"
                dataKey="meanAnnualClaim"
                name="Mean Claim"
                fill={BRAND.brown}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      {/* Row 4: Consents & Admin Coverage Profile */}
      <Panel
        title="Consents, administration & coverage"
        subtitle="Compliance, payer identity, plan tiers and coverage flags"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <StatBars
            title="DPA Automated Scoring Consent"
            items={data.consentsAndAdmin.dpaConsent}
          />
          <StatBars
            title="Under-18 Guardian Consent"
            items={data.consentsAndAdmin.guardianConsent}
          />
          <StatBars
            title="Payer Identity"
            items={data.consentsAndAdmin.payerIdentity}
          />
          <StatBars
            title="Selected Plan Tier"
            items={data.consentsAndAdmin.planTiers}
          />
          <StatBars
            title="Policy Term"
            items={data.consentsAndAdmin.policyTerms}
          />
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-2">
              COB Coverage Active
            </h4>
            <div className="space-y-2.5">
              {data.consentsAndAdmin.cobFlags.map((f) => {
                const total = f.yes + f.no;
                const pct = total ? (f.yes / total) * 100 : 0;
                return (
                  <div key={f.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-stone-700">{f.label}</span>
                      <span className="font-semibold text-tiger-brown">
                        {f.yes.toLocaleString("en-PH")} Yes ({pct.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 bg-stone-100 overflow-hidden">
                      <div
                        className="h-full bg-[#7C9070]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
