"use client";

import { useState, type ReactNode } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Calculator } from "lucide-react";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ApplicationData } from "@/components/ApplicationModal";
import { calculatePricing, type PricingQuote } from "@/lib/premium_coeffs";

const initialApplication: ApplicationData = {
  firstName: "",
  lastName: "",
  middleInitial: "",
  studentNumber: "",
  collegeFaculty: "",
  yearLevel: "",
  age: "20",
  sex: "Female",
  under18GuardianConsent: "Not Applicable",
  dpaConsent: "Yes",
  heightCm: "165",
  weightKg: "60",
  biometricSource: "Self-Reported",
  primaryMedicalCondition: "None",
  otherMedicalCondition: "",
  conditionControlStatus: "Not Applicable",
  maintenanceMedication: "No",
  yearsSinceTreatmentOrRemission: "Not Applicable",
  prior1YrOutpatientConsults: "0",
  prior2YrHospitalizations: "0",
  tobaccoOrVapeUse: "None",
  tobaccoVapeTimesPerWeek: "0",
  alcoholUse: "None",
  nonPrescribedNarcoticsUse: "No",
  extremeHobbyParticipation: "None",
  hazardousHobbyRiderRequested: "No",
  academicPlacementType: "Classroom",
  varsityOrContactSport: "None / Recreational",
  philHealthKonsultaActive: "No",
  parentHmoDependent: "No",
  selectedPlanTier: "Standard",
  policyTerm: "Annual",
  maternityRiderRequested: "No",
};

const RISK_STATE_LABELS = ["R1", "R2", "R3", "R4"] as const;

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  disabled = false,
}: {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        disabled={disabled}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function formatPHP(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatEquationNumber(value: number, precision = 4) {
  return Number(value.toFixed(precision)).toString();
}

function InlineLatex({ math }: { math: string }) {
  const html = katex.renderToString(math, {
    displayMode: false,
    throwOnError: false,
  });

  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

function LatexFormula({ formula }: { formula: string }) {
  const html = katex.renderToString(formula, {
    displayMode: true,
    throwOnError: false,
  });

  return (
    <div
      className="overflow-x-auto rounded-md bg-muted/50 px-3 py-2 text-xs"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function CalculationStep({
  number,
  title,
  formula,
  variables,
}: {
  number: number;
  title: string;
  formula: string;
  variables: ReactNode;
}) {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="flex-row items-center gap-3 space-y-0 pb-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary">
          {number}
        </span>
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 pt-0">
        <LatexFormula formula={formula} />
        <p className="text-xs leading-relaxed text-muted-foreground">{variables}</p>
      </CardContent>
    </Card>
  );
}

export default function TestPremiumCalculatorPage() {
  const [application, setApplication] = useState(initialApplication);
  const [quote, setQuote] = useState<PricingQuote | null>(() =>
    calculatePricing(initialApplication),
  );
  const [calculatedApplication, setCalculatedApplication] =
    useState(initialApplication);
  const [calculationError, setCalculationError] = useState<string | null>(null);
  const [showCalculation, setShowCalculation] = useState(false);

  const quoteIsCurrent =
    quote !== null &&
    calculationError === null &&
    JSON.stringify(application) === JSON.stringify(calculatedApplication);

  const updateField = <K extends keyof ApplicationData,>(
    key: K,
    value: ApplicationData[K],
  ) => {
    setApplication((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setQuote(calculatePricing(application));
      setCalculatedApplication({ ...application });
      setCalculationError(null);
    } catch (error) {
      setQuote(null);
      setCalculationError(
        error instanceof Error ? error.message : "Unable to calculate this premium.",
      );
    }
  };

  const numericAge = Number(application.age);
  const isMaternityEligible =
    application.sex === "Female" && Number.isFinite(numericAge) && numericAge >= 18;
  const breakdown = quote?.breakdown;
  const heightM = Number(calculatedApplication.heightCm) / 100;
  const femaleIndicator = calculatedApplication.sex === "Female" ? 1 : 0;
  const maintenanceMedicationIndicator =
    calculatedApplication.maintenanceMedication === "Yes" ? 1 : 0;
  const tobaccoCode =
    calculatedApplication.tobaccoOrVapeUse === "Current Regular Smoker / Vaper"
      ? 2
      : calculatedApplication.tobaccoOrVapeUse === "Occasional / Light"
        ? 1
        : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <NavBar />
      <main className="mx-auto max-w-6xl px-4 py-8 pt-24 sm:px-6">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Calculator
          </p>
          <h1 className="mt-1 text-3xl font-bold">Premium Calculator</h1>
          <p className="mt-2 text-muted-foreground">
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
          <Card>
            <CardHeader>
              <CardTitle>Applicant and coverage inputs</CardTitle>
              <CardDescription>
                The form starts with a valid sample profile. Change any inputs,
                then recalculate.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-8">
                <section className="space-y-4">
                  <h2 className="text-lg font-semibold">Applicant risk profile</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="calculator-age">Age</Label>
                      <Input
                        id="calculator-age"
                        type="number"
                        min="16"
                        max="25"
                        step="1"
                        value={application.age}
                        onChange={(event) => {
                          const age = event.target.value;
                          setApplication((current) => ({
                            ...current,
                            age,
                            maternityRiderRequested:
                              current.sex !== "Female" || Number(age) < 18
                                ? "No"
                                : current.maternityRiderRequested,
                          }));
                        }}
                        required
                      />
                    </div>
                    <SelectField
                      id="calculator-sex"
                      label="Sex"
                      value={application.sex}
                      options={["Female", "Male"]}
                      onChange={(value) => {
                        const sex = value as ApplicationData["sex"];
                        setApplication((current) => ({
                          ...current,
                          sex,
                          maternityRiderRequested:
                            sex !== "Female" || Number(current.age) < 18
                              ? "No"
                              : current.maternityRiderRequested,
                        }));
                      }}
                    />
                    <div className="space-y-2">
                      <Label htmlFor="calculator-height">Height (cm)</Label>
                      <Input
                        id="calculator-height"
                        type="number"
                        min="100"
                        max="250"
                        step="0.1"
                        value={application.heightCm}
                        onChange={(event) => updateField("heightCm", event.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="calculator-weight">Weight (kg)</Label>
                      <Input
                        id="calculator-weight"
                        type="number"
                        min="25"
                        max="250"
                        step="0.1"
                        value={application.weightKg}
                        onChange={(event) => updateField("weightKg", event.target.value)}
                        required
                      />
                    </div>
                    <SelectField
                      id="calculator-condition"
                      label="Primary medical condition"
                      value={application.primaryMedicalCondition}
                      options={[
                        "None",
                        "Allergic Rhinitis",
                        "Diabetes",
                        "Hypertension",
                        "Cancer",
                        "Cardiovascular Disease",
                        "Chronic Kidney Disease",
                      ]}
                      onChange={(value) =>
                        updateField("primaryMedicalCondition", value)
                      }
                    />
                    <SelectField
                      id="calculator-condition-status"
                      label="Condition status"
                      value={application.conditionControlStatus}
                      options={[
                        "Not Applicable",
                        "Controlled / Stable",
                        "Full Remission",
                        "Uncontrolled / Active / With Complications",
                      ]}
                      onChange={(value) =>
                        updateField("conditionControlStatus", value)
                      }
                    />
                    <SelectField
                      id="calculator-condition-recency"
                      label="Treatment or remission recency"
                      value={application.yearsSinceTreatmentOrRemission}
                      options={[
                        "Not Applicable",
                        "Currently Active / <2 Years",
                        "<2 Years / Active",
                        "2-5 Years",
                        ">5 Years",
                      ]}
                      onChange={(value) =>
                        updateField("yearsSinceTreatmentOrRemission", value)
                      }
                    />
                    <SelectField
                      id="calculator-maintenance-medication"
                      label="Maintenance medication"
                      value={application.maintenanceMedication}
                      options={["No", "Yes"]}
                      onChange={(value) =>
                        updateField(
                          "maintenanceMedication",
                          value as ApplicationData["maintenanceMedication"],
                        )
                      }
                    />
                    <div className="space-y-2">
                      <Label htmlFor="calculator-outpatient">Outpatient consults (past year)</Label>
                      <Input
                        id="calculator-outpatient"
                        type="number"
                        min="0"
                        max="8"
                        step="1"
                        value={application.prior1YrOutpatientConsults}
                        onChange={(event) =>
                          updateField("prior1YrOutpatientConsults", event.target.value)
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="calculator-hospitalizations">Hospitalizations (past 2 years)</Label>
                      <Input
                        id="calculator-hospitalizations"
                        type="number"
                        min="0"
                        max="3"
                        step="1"
                        value={application.prior2YrHospitalizations}
                        onChange={(event) =>
                          updateField("prior2YrHospitalizations", event.target.value)
                        }
                        required
                      />
                    </div>
                    <SelectField
                      id="calculator-tobacco"
                      label="Tobacco or vape use"
                      value={application.tobaccoOrVapeUse}
                      options={[
                        "None",
                        "Occasional / Light",
                        "Current Regular Smoker / Vaper",
                      ]}
                      onChange={(value) => updateField("tobaccoOrVapeUse", value)}
                    />
                    <SelectField
                      id="calculator-alcohol"
                      label="Alcohol use"
                      value={application.alcoholUse}
                      options={["None", "Occasional / Social", "Regular / Heavy"]}
                      onChange={(value) => updateField("alcoholUse", value)}
                    />
                    <SelectField
                      id="calculator-narcotics"
                      label="Non-prescribed narcotics use"
                      value={application.nonPrescribedNarcoticsUse}
                      options={["No", "Yes"]}
                      onChange={(value) =>
                        updateField(
                          "nonPrescribedNarcoticsUse",
                          value as ApplicationData["nonPrescribedNarcoticsUse"],
                        )
                      }
                    />
                    <SelectField
                      id="calculator-guardian-consent"
                      label="Guardian consent (required under 18)"
                      value={application.under18GuardianConsent}
                      options={["Not Applicable", "Yes", "No"]}
                      onChange={(value) =>
                        updateField(
                          "under18GuardianConsent",
                          value as ApplicationData["under18GuardianConsent"],
                        )
                      }
                    />
                    <SelectField
                      id="calculator-dpa-consent"
                      label="Data privacy consent"
                      value={application.dpaConsent}
                      options={["Yes", "No", "Pending"]}
                      onChange={(value) =>
                        updateField(
                          "dpaConsent",
                          value as ApplicationData["dpaConsent"],
                        )
                      }
                    />
                  </div>
                </section>

                <section className="space-y-4 border-t pt-6">
                  <h2 className="text-lg font-semibold">Coverage and adjustments</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField
                      id="calculator-plan"
                      label="Plan tier"
                      value={application.selectedPlanTier}
                      options={["Basic", "Standard", "Plus"]}
                      onChange={(value) => updateField("selectedPlanTier", value)}
                    />
                    <SelectField
                      id="calculator-term"
                      label="Policy term"
                      value={application.policyTerm}
                      options={["1 Semester", "Annual"]}
                      onChange={(value) => updateField("policyTerm", value)}
                    />
                    <SelectField
                      id="calculator-philhealth"
                      label="Active PhilHealth Konsulta"
                      value={application.philHealthKonsultaActive}
                      options={["No", "Yes"]}
                      onChange={(value) =>
                        updateField(
                          "philHealthKonsultaActive",
                          value as ApplicationData["philHealthKonsultaActive"],
                        )
                      }
                    />
                    <SelectField
                      id="calculator-parent-hmo"
                      label="Parent HMO dependent"
                      value={application.parentHmoDependent}
                      options={["No", "Yes"]}
                      onChange={(value) =>
                        updateField(
                          "parentHmoDependent",
                          value as ApplicationData["parentHmoDependent"],
                        )
                      }
                    />
                    <SelectField
                      id="calculator-hobby-rider"
                      label="Hazardous hobby rider"
                      value={application.hazardousHobbyRiderRequested}
                      options={["No", "Yes"]}
                      onChange={(value) =>
                        updateField("hazardousHobbyRiderRequested", value)
                      }
                    />
                    <SelectField
                      id="calculator-maternity-rider"
                      label="Maternity rider"
                      value={isMaternityEligible ? application.maternityRiderRequested : "No"}
                      options={["No", "Yes"]}
                      disabled={!isMaternityEligible}
                      onChange={(value) =>
                        updateField("maternityRiderRequested", value)
                      }
                    />
                  </div>
                </section>

                <Button type="submit" className="w-full sm:w-auto">
                  Calculate Premium
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle>Premium estimate</CardTitle>
            </CardHeader>
            <CardContent>
              {calculationError ? (
                <p role="alert" className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
                  {calculationError}
                </p>
              ) : quote ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 p-6 text-center text-white">
                    <p className="text-sm opacity-90">Monthly premium</p>
                    <p className="mt-1 text-4xl font-bold">{formatPHP(quote.monthlyPremium)}</p>
                    <p className="mt-2 text-sm opacity-90">
                      {formatPHP(quote.grossPremium)} total for {quote.termMonths} months
                    </p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <div className="flex items-center justify-between gap-4 py-2">
                      <span className="text-sm text-muted-foreground">
                        Expected gross claims · policy term
                      </span>
                      <strong className="text-right">{formatPHP(quote.expectedGrossClaimCost)}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t py-2">
                      <span className="text-sm text-muted-foreground">
                        Expected net covered claims · policy term
                      </span>
                      <strong className="text-right">{formatPHP(quote.expectedNetClaimCost)}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t py-2">
                      <span className="text-sm text-muted-foreground">Underwriting state</span>
                      <strong className="text-right">{quote.stateLabel}</strong>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Monte Carlo results simulate risk-state transitions only,
                    not claim frequency or severity.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={!quoteIsCurrent}
                    onClick={() => setShowCalculation(true)}
                  >
                    <Calculator className="mr-2 h-4 w-4" />
                    View pricing explanation
                  </Button>
                  {!quoteIsCurrent && (
                    <p className="text-xs text-muted-foreground">
                      Recalculate to view the solution for the current inputs.
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Enter applicant details and calculate to see an estimate.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={showCalculation} onOpenChange={setShowCalculation}>
        <DialogContent className="!inset-0 !left-0 !top-0 !flex !h-[100dvh] !w-screen !max-w-none !translate-x-0 !translate-y-0 !flex-col !gap-0 !rounded-none !border-0 !p-0 overflow-hidden">
          {quote && breakdown && (
            <>
              <DialogHeader className="shrink-0 border-b px-6 py-5 pr-14 text-left">
                <DialogTitle>Pricing explanation</DialogTitle>
                <DialogDescription>
                  A concise summary of the quote and its main inputs.
                </DialogDescription>
              </DialogHeader>

              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
                <section aria-label="Pricing explanation" className="min-h-0 overflow-y-auto px-4 py-5 sm:px-6">
                  <div className="mx-auto max-w-4xl space-y-3">
                    <CalculationStep
                      number={1}
                      title="Risk classification"
                      formula={`\\begin{aligned}\\mathrm{BMI}&=\\frac{W_{\\mathrm{kg}}}{H_{\\mathrm{m}}^2}=\\frac{${calculatedApplication.weightKg}}{(${formatEquationNumber(heightM)})^2}=${formatEquationNumber(breakdown.bmi)}\\\\S_{\\mathrm{med}}&=\\min\\!\\left(16,\\operatorname{round}_4(S_{\\max}+\\sum w_iS_i)\\right)=\\min\\!\\left(16,\\operatorname{round}_4(${formatEquationNumber(breakdown.underwritingScoreDetails.dominantScore)}+${formatEquationNumber(breakdown.underwritingScoreDetails.secondarySum)} )\\right)=${formatEquationNumber(breakdown.underwritingScore)}\\\\&\\Rightarrow R_{${breakdown.stateCode}}\\;(${quote.stateLabel})\\end{aligned}`}
                      variables={
                        <>
                          <InlineLatex math="W_{\mathrm{kg}}" />: weight;{" "}
                          <InlineLatex math="H_{\mathrm{m}}" />: height;{" "}
                          <InlineLatex math="S_i" />: risk scores;{" "}
                          <InlineLatex math="w_i" />: score weights.
                        </>
                      }
                    />
                    <CalculationStep
                      number={2}
                      title="Monthly claim estimates (MLR Fit)"
                      formula={`\\begin{aligned}\\widehat C_s^{\\mathrm{raw}}&=\\boldsymbol\\beta_s\\cdot(1,a,I_f,\\mathrm{BMI},\\bar S_s,O,H,M,T_{\\mathrm{tob}})^{\\mathsf T},\\quad C_s=\\max(1,\\widehat C_s^{\\mathrm{raw}})\\\\(a,I_f,\\mathrm{BMI},O,H,M,T_{\\mathrm{tob}})&=(${calculatedApplication.age},${femaleIndicator},${formatEquationNumber(breakdown.bmi)},${calculatedApplication.prior1YrOutpatientConsults},${calculatedApplication.prior2YrHospitalizations},${maintenanceMedicationIndicator},${tobaccoCode})\\\\(\\widehat C_{R1}^{\\mathrm{raw}},\\widehat C_{R2}^{\\mathrm{raw}},\\widehat C_{R3}^{\\mathrm{raw}})&=(${breakdown.rawMlrPredictionByState.slice(0, 3).map((value) => formatEquationNumber(value, 2)).join(",\\;")})\\\\(C_{R1},C_{R2},C_{R3})&=(${breakdown.monthlyClaimCostByState.slice(0, 3).map((value) => formatEquationNumber(value, 2)).join(",\\;")})\\;\\mathrm{PHP/month}\\end{aligned}`}
                      variables={
                        <>
                          <InlineLatex math="\boldsymbol{\beta}_s" />: state model;{" "}
                          <InlineLatex math="a" />: age; <InlineLatex math="I_f" />: female flag;{" "}
                          <InlineLatex math="\mathrm{BMI}" />: body mass index;{" "}
                          <InlineLatex math="\bar S_s" />: clipped risk score;{" "}
                          <InlineLatex math="O/H" />: prior visits/admissions; <InlineLatex math="M" />: maintenance medication;{" "}
                          <InlineLatex math="T_{\mathrm{tob}}" />: tobacco code; <InlineLatex math="C_s" />: monthly cost.
                        </>
                      }
                    />
                    <CalculationStep
                      number={3}
                      title="Gross claims over the policy term"
                      formula={`\\begin{aligned}\\mathbf p_1&=\\mathbf e_{R_{${breakdown.stateCode}}},\\quad\\mathbf p_{m+1}=\\mathbf p_mP\\\\E_m&=\\sum_s p_{s,m}C_s\\\\E[C_{\\mathrm{gross}}]&=\\sum_{m=1}^{${quote.termMonths}}E_m=${formatEquationNumber(breakdown.expectedGrossClaimCost, 2)}\\approx\\mathrm{PHP}\\,${formatEquationNumber(quote.expectedGrossClaimCost, 2)}\\end{aligned}`}
                      variables={
                        <>
                          <InlineLatex math="P" />: monthly state transitions;{" "}
                          <InlineLatex math="p_{s,m}" />: probability of state <InlineLatex math="s" /> in month <InlineLatex math="m" />;{" "}
                          <InlineLatex math="C_s" />: monthly state cost.
                        </>
                      }
                    />
                    <section className="rounded-lg border bg-white p-3">
                      <h3 className="font-semibold">Monte Carlo monthly claims</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {breakdown.monteCarloSimulations.toLocaleString("en-PH")} trials · gross PHP/month.
                      </p>
                      <div className="mt-2 overflow-x-auto">
                        <table className="w-full min-w-[440px] text-right text-xs">
                          <thead className="bg-muted/60">
                            <tr>
                              <th className="px-2 py-2 text-left">Month</th>
                              <th className="px-2 py-2">Mean</th>
                              <th className="px-2 py-2">P95</th>
                              <th className="px-2 py-2">P99</th>
                            </tr>
                          </thead>
                          <tbody>
                            {breakdown.monteCarloMonthlyProjection.map((month) => (
                              <tr key={month.month} className="border-t">
                                <th className="px-2 py-2 text-left font-medium">{month.month}</th>
                                <td className="px-2 py-2">{formatPHP(month.meanClaimCost)}</td>
                                <td className="px-2 py-2">{formatPHP(month.p95ClaimCost)}</td>
                                <td className="px-2 py-2">{formatPHP(month.p99ClaimCost)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                    <section className="rounded-lg border bg-white p-3">
                      <h3 className="font-semibold">Markov transition matrix</h3>
                      <div className="mt-2 overflow-x-auto">
                        <table className="w-full min-w-[360px] text-right text-xs">
                          <thead className="bg-muted/60">
                            <tr>
                              <th className="px-2 py-2 text-left">From / To</th>
                              {RISK_STATE_LABELS.map((state) => (
                                <th key={state} className="px-2 py-2">{state}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {breakdown.markovTransitionMatrix.map((row, index) => (
                              <tr key={RISK_STATE_LABELS[index]} className="border-t">
                                <th className="px-2 py-2 text-left font-medium">
                                  {RISK_STATE_LABELS[index]}
                                </th>
                                {row.map((probability, nextState) => (
                                  <td key={RISK_STATE_LABELS[nextState]} className="px-2 py-2">
                                    {probability.toFixed(4)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                    <CalculationStep
                      number={4}
                      title="Net covered claims"
                      formula={`\\begin{aligned}E[C_{\\mathrm{net}}]&=E[C_{\\mathrm{gross}}]\\times f_{\\mathrm{trend}}\\times AV\\times(1-d_{\\mathrm{COB}})\\\\&=${formatEquationNumber(breakdown.expectedGrossClaimCost, 2)}\\times${formatEquationNumber(breakdown.trendFactor)}\\times${formatEquationNumber(breakdown.planActuarialValue)}\\times(1-${formatEquationNumber(breakdown.cobDiscount)})\\\\&=${formatEquationNumber(breakdown.expectedNetClaimCost, 2)}\\approx\\mathrm{PHP}\\,${formatEquationNumber(quote.expectedNetClaimCost, 2)}\\end{aligned}`}
                      variables={
                        <>
                          <InlineLatex math="f_{\mathrm{trend}}" />: medical trend; <InlineLatex math="AV" />: plan value;{" "}
                          <InlineLatex math="d_{\mathrm{COB}}" />: coordination discount.
                        </>
                      }
                    />
                    <CalculationStep
                      number={5}
                      title="Premium"
                      formula={`\\begin{aligned}t&=\\frac{${quote.termMonths}}{12}=${formatEquationNumber(breakdown.termFraction)},\\quad P_{\\mathrm{rider}}=${formatEquationNumber(breakdown.annualRiderCost, 0)}\\times${breakdown.activeRiders}\\times${formatEquationNumber(breakdown.termFraction)}=${formatEquationNumber(breakdown.riderPurePremium, 2)}\\\\P_{\\mathrm{pure}}&=${formatEquationNumber(breakdown.expectedNetClaimCost, 2)}+${formatEquationNumber(breakdown.riderPurePremium, 2)}=${formatEquationNumber(breakdown.purePremium, 2)}\\\\P_{\\mathrm{gross}}&=\\frac{P_{\\mathrm{pure}}(1+r)+A_{\\mathrm{annual}}t}{1-v-p}\\\\&=\\frac{${formatEquationNumber(breakdown.purePremium, 2)}(1+${formatEquationNumber(breakdown.riskMargin)})+${formatEquationNumber(breakdown.fixedAdminAnnual, 0)}\\times${formatEquationNumber(breakdown.termFraction)}}{1-${formatEquationNumber(breakdown.variableExpenseRatio)}-${formatEquationNumber(breakdown.profitMarginRatio)}}=${formatEquationNumber(breakdown.grossPremium, 2)}\\\\P_{\\mathrm{monthly}}&=\\operatorname{round}\\!\\left(\\frac{${formatEquationNumber(quote.grossPremium, 2)}}{${quote.termMonths}},2\\right)=${formatEquationNumber(quote.monthlyPremium, 2)}\\;\\mathrm{PHP/month}\\end{aligned}`}
                      variables={
                        <>
                          <InlineLatex math="t" />: term in years; <InlineLatex math="r" />: risk margin;{" "}
                          <InlineLatex math="A_{\mathrm{annual}}" />: admin load;{" "}
                          <InlineLatex math="v" />: expenses; <InlineLatex math="p" />: profit load.
                        </>
                      }
                    />
                  </div>
                </section>

                <aside aria-label="Entered values and results" className="min-h-0 overflow-y-auto border-t bg-slate-50/80 px-4 py-5 lg:border-l lg:border-t-0 sm:px-6">
                  <div className="mx-auto max-w-xl space-y-4">
                    <section className="rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 p-5 text-white shadow-sm">
                      <p className="text-sm opacity-90">
                        Monthly premium · <InlineLatex math="P_{\mathrm{monthly}}" />
                      </p>
                      <p className="mt-1 text-3xl font-bold">{formatPHP(quote.monthlyPremium)}</p>
                      <p className="mt-2 text-sm opacity-90">
                        {formatPHP(quote.grossPremium)} total · {quote.termMonths} months
                      </p>
                    </section>
                    <section className="rounded-lg border bg-white p-4">
                      <h3 className="font-semibold">Claims and state</h3>
                      <dl className="mt-2 divide-y text-sm">
                        <div className="flex justify-between gap-3 py-2">
                          <dt className="text-muted-foreground">
                            Gross claims · <InlineLatex math="E[C_{\mathrm{gross}}]" />
                          </dt>
                          <dd className="text-right font-semibold">{formatPHP(quote.expectedGrossClaimCost)}</dd>
                        </div>
                        <div className="flex justify-between gap-3 py-2">
                          <dt className="text-muted-foreground">
                            Net covered claims · <InlineLatex math="E[C_{\mathrm{net}}]" />
                          </dt>
                          <dd className="text-right font-semibold">{formatPHP(quote.expectedNetClaimCost)}</dd>
                        </div>
                        <div className="flex justify-between gap-3 py-2">
                          <dt className="text-muted-foreground">
                            Score · <InlineLatex math="S_{\mathrm{med}}" />
                          </dt>
                          <dd className="text-right font-semibold">{formatEquationNumber(breakdown.underwritingScore)}</dd>
                        </div>
                        <div className="flex justify-between gap-3 py-2">
                          <dt className="text-muted-foreground">
                            State · <InlineLatex math={`R_{${breakdown.stateCode}}`} />
                          </dt>
                          <dd className="text-right font-semibold">{quote.stateLabel}</dd>
                        </div>
                        <div className="flex justify-between gap-3 py-2">
                          <dt className="text-muted-foreground">
                            <InlineLatex math="\mathrm{BMI}" />
                          </dt>
                          <dd className="text-right font-semibold">
                            {formatEquationNumber(breakdown.bmi)} <InlineLatex math="\mathrm{kg/m^2}" />
                          </dd>
                        </div>
                      </dl>
                    </section>
                    <section className="rounded-lg border bg-white p-4">
                      <h3 className="font-semibold">Risk inputs</h3>
                      <dl className="mt-2 divide-y text-sm">
                        {(
                          [
                            {
                              key: "a",
                              label: (
                                <>
                                  <InlineLatex math="a" /> · age
                                </>
                              ),
                              value: calculatedApplication.age,
                            },
                            {
                              key: "sex",
                              label: (
                                <>
                                  <InlineLatex math="\mathrm{sex}" /> · sex
                                </>
                              ),
                              value: calculatedApplication.sex,
                            },
                            {
                              key: "I_f",
                              label: (
                                <>
                                  <InlineLatex math="I_f" /> · female flag
                                </>
                              ),
                              value: String(femaleIndicator),
                            },
                            {
                              key: "H_cm",
                              label: (
                                <>
                                  <InlineLatex math="H_{\mathrm{cm}}" /> · height
                                </>
                              ),
                              value: `${calculatedApplication.heightCm} cm`,
                            },
                            {
                              key: "W_kg",
                              label: (
                                <>
                                  <InlineLatex math="W_{\mathrm{kg}}" /> · weight
                                </>
                              ),
                              value: `${calculatedApplication.weightKg} kg`,
                            },
                            {
                              key: "BMI",
                              label: (
                                <>
                                  <InlineLatex math="\mathrm{BMI}" /> · BMI
                                </>
                              ),
                              value: (
                                <>
                                  {formatEquationNumber(breakdown.bmi)} <InlineLatex math="\mathrm{kg/m^2}" />
                                </>
                              ),
                            },
                            {
                              key: "condition",
                              label: (
                                <>
                                  <InlineLatex math="\mathrm{condition}" /> · condition
                                </>
                              ),
                              value: calculatedApplication.primaryMedicalCondition,
                            },
                            {
                              key: "status",
                              label: (
                                <>
                                  <InlineLatex math="\mathrm{status}" /> · status
                                </>
                              ),
                              value: calculatedApplication.conditionControlStatus,
                            },
                            {
                              key: "recency",
                              label: (
                                <>
                                  <InlineLatex math="\mathrm{recency}" /> · treatment recency
                                </>
                              ),
                              value: calculatedApplication.yearsSinceTreatmentOrRemission,
                            },
                            {
                              key: "S_cond",
                              label: (
                                <>
                                  <InlineLatex math="S_{\mathrm{cond}}" /> · condition score
                                </>
                              ),
                              value: String(breakdown.underwritingScoreDetails.conditionScore),
                            },
                            {
                              key: "S_BMI,raw",
                              label: (
                                <>
                                  <InlineLatex math="S_{\mathrm{BMI,raw}}" /> · raw BMI score
                                </>
                              ),
                              value: String(breakdown.underwritingScoreDetails.rawBmiScore),
                            },
                            {
                              key: "S_BMI",
                              label: (
                                <>
                                  <InlineLatex math="S_{\mathrm{BMI}}" /> · BMI score
                                </>
                              ),
                              value: String(breakdown.underwritingScoreDetails.bmiScore),
                            },
                            {
                              key: "S_tob",
                              label: (
                                <>
                                  <InlineLatex math="S_{\mathrm{tob}}" /> · tobacco score
                                </>
                              ),
                              value: String(breakdown.underwritingScoreDetails.tobaccoScore),
                            },
                            {
                              key: "S_alc",
                              label: (
                                <>
                                  <InlineLatex math="S_{\mathrm{alc}}" /> · alcohol score
                                </>
                              ),
                              value: String(breakdown.underwritingScoreDetails.alcoholScore),
                            },
                            {
                              key: "S_narc",
                              label: (
                                <>
                                  <InlineLatex math="S_{\mathrm{narc}}" /> · narcotics score
                                </>
                              ),
                              value: String(breakdown.underwritingScoreDetails.narcoticsScore),
                            },
                            {
                              key: "w_cond",
                              label: (
                                <>
                                  <InlineLatex math="w_{\mathrm{cond}}" /> · condition weight
                                </>
                              ),
                              value: `${formatEquationNumber(breakdown.underwritingScoreDetails.weights[0] * 100, 0)}%`,
                            },
                            {
                              key: "w_narc",
                              label: (
                                <>
                                  <InlineLatex math="w_{\mathrm{narc}}" /> · narcotics weight
                                </>
                              ),
                              value: `${formatEquationNumber(breakdown.underwritingScoreDetails.weights[1] * 100, 0)}%`,
                            },
                            {
                              key: "w_alc",
                              label: (
                                <>
                                  <InlineLatex math="w_{\mathrm{alc}}" /> · alcohol weight
                                </>
                              ),
                              value: `${formatEquationNumber(breakdown.underwritingScoreDetails.weights[2] * 100, 0)}%`,
                            },
                            {
                              key: "w_tob",
                              label: (
                                <>
                                  <InlineLatex math="w_{\mathrm{tob}}" /> · tobacco weight
                                </>
                              ),
                              value: `${formatEquationNumber(breakdown.underwritingScoreDetails.weights[3] * 100, 0)}%`,
                            },
                            {
                              key: "w_BMI",
                              label: (
                                <>
                                  <InlineLatex math="w_{\mathrm{BMI}}" /> · BMI weight
                                </>
                              ),
                              value: `${formatEquationNumber(breakdown.underwritingScoreDetails.weights[4] * 100, 0)}%`,
                            },
                            {
                              key: "O",
                              label: (
                                <>
                                  <InlineLatex math="O" /> · OP visits
                                </>
                              ),
                              value: calculatedApplication.prior1YrOutpatientConsults,
                            },
                            {
                              key: "H",
                              label: (
                                <>
                                  <InlineLatex math="H" /> · hospitalizations
                                </>
                              ),
                              value: calculatedApplication.prior2YrHospitalizations,
                            },
                            {
                              key: "M",
                              label: (
                                <>
                                  <InlineLatex math="M" /> · maintenance med
                                </>
                              ),
                              value: String(maintenanceMedicationIndicator),
                            },
                            {
                              key: "T_tob",
                              label: (
                                <>
                                  <InlineLatex math="T_{\mathrm{tob}}" /> · tobacco code
                                </>
                              ),
                              value: String(tobaccoCode),
                            },
                          ] as Array<{ key: string; label: ReactNode; value: ReactNode }>
                        ).map(({ key, label, value }) => (
                          <div key={key} className="flex justify-between gap-3 py-2">
                            <dt className="text-muted-foreground">{label}</dt>
                            <dd className="text-right font-medium">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                    <section className="rounded-lg border bg-white p-4">
                      <h3 className="font-semibold">Coverage</h3>
                      <dl className="mt-2 divide-y text-sm">
                        {(
                          [
                            {
                              key: "AV",
                              label: (
                                <>
                                  Plan (<InlineLatex math="AV" />)
                                </>
                              ),
                              value: `${calculatedApplication.selectedPlanTier} · ${formatEquationNumber(breakdown.planActuarialValue * 100, 0)}%`,
                            },
                            {
                              key: "Policy term",
                              label: "Policy term",
                              value: `${calculatedApplication.policyTerm} · ${quote.termMonths} months`,
                            },
                            {
                              key: "I_PhilHealth",
                              label: (
                                <>
                                  <InlineLatex math="I_{\mathrm{PhilHealth}}" /> · PhilHealth
                                </>
                              ),
                              value: `${calculatedApplication.philHealthKonsultaActive} (${calculatedApplication.philHealthKonsultaActive === "Yes" ? 1 : 0})`,
                            },
                            {
                              key: "I_parentHMO",
                              label: (
                                <>
                                  <InlineLatex math="I_{\mathrm{parentHMO}}" /> · parent HMO
                                </>
                              ),
                              value: `${calculatedApplication.parentHmoDependent} (${calculatedApplication.parentHmoDependent === "Yes" ? 1 : 0})`,
                            },
                            {
                              key: "d_COB",
                              label: (
                                <>
                                  <InlineLatex math="d_{\mathrm{COB}}" /> · COB discount
                                </>
                              ),
                              value: `${formatEquationNumber(breakdown.cobDiscount * 100, 0)}%`,
                            },
                            {
                              key: "Hazardous hobby rider",
                              label: "Hazardous hobby rider",
                              value: calculatedApplication.hazardousHobbyRiderRequested,
                            },
                            {
                              key: "Maternity rider",
                              label: "Maternity rider",
                              value: calculatedApplication.maternityRiderRequested,
                            },
                            {
                              key: "N_r",
                              label: (
                                <>
                                  <InlineLatex math="N_r" /> · riders
                                </>
                              ),
                              value: String(breakdown.activeRiders),
                            },
                          ] as Array<{ key: string; label: ReactNode; value: ReactNode }>
                        ).map(({ key, label, value }) => (
                          <div key={key} className="flex justify-between gap-3 py-2">
                            <dt className="text-muted-foreground">{label}</dt>
                            <dd className="text-right font-medium">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                    <p className="text-xs text-muted-foreground">
                      Monte Carlo results simulate risk-state transitions only, not claim frequency or severity.
                    </p>
                  </div>
                </aside>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}