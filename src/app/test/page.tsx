"use client";

import { useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { ArrowDown, Calculator } from "lucide-react";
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
  conditionControlStatus: "Not Applicable",
  maintenanceMedication: "No",
  yearsSinceTreatmentOrRemission: "Not Applicable",
  prior1YrOutpatientConsults: "0",
  prior2YrHospitalizations: "0",
  tobaccoOrVapeUse: "None",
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

function LatexFormula({ formula }: { formula: string }) {
  const html = katex.renderToString(formula, { displayMode: true });

  return (
    <div
      className="overflow-x-auto rounded-md bg-muted/50 p-4 text-sm"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function CalculationStep({
  number,
  title,
  description,
  formula,
}: {
  number: number;
  title: string;
  description: string;
  formula: string;
}) {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="flex-row items-start gap-3 space-y-0 pb-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary">
          {number}
        </span>
        <CardTitle className="pt-1 text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          Equation and worked substitution
        </p>
        <LatexFormula formula={formula} />
        <p className="text-sm leading-relaxed text-muted-foreground">
          <strong className="text-foreground">Variables:</strong> {description}
        </p>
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
                    Expected claims are deterministic model estimates, not a
                    Monte Carlo tail-risk estimate.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={!quoteIsCurrent}
                    onClick={() => setShowCalculation(true)}
                  >
                    <Calculator className="mr-2 h-4 w-4" />
                    View calculation steps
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
                <DialogTitle className="text-xl">Premium calculation — full solution</DialogTitle>
                <DialogDescription>
                  Each step starts with its equation, followed by defined variables and the substituted values from this quote.
                </DialogDescription>
              </DialogHeader>

              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
                <section aria-label="Calculation solution" className="min-h-0 overflow-y-auto px-4 py-5 sm:px-6">
                  <div className="mx-auto max-w-4xl space-y-3">
                    <div className="rounded-lg border bg-muted/30 p-4">
                      <h3 className="font-semibold">Method overview</h3>
                      <p className="mt-2 text-sm text-muted-foreground">
                        The underwriting score determines a risk state. A state-specific Stage 3
                        regression estimates monthly claims; a four-state Markov model projects
                        those costs over the policy term. Trend, plan coverage, coordination of
                        benefits, riders, expenses, risk margin, and profit are then applied.
                      </p>
                    </div>

                    <CalculationStep
                      number={1}
                      title="Compute BMI, S_med, and underwriting state"
                      description={`Variable key: W_kg is weight in kilograms; H_cm is height in centimetres; H_m=H_cm/100 is height in metres. S_cond, S_narc, S_alc, S_tob, and S_BMI are the condition, narcotics, alcohol, tobacco, and BMI risk scores; w_cond, w_narc, w_alc, w_tob, and w_BMI are their corresponding weights in that same order. The largest component score is included at full value; only secondary scores above 1 contribute their weighted value. The raw BMI score is ${breakdown.underwritingScoreDetails.rawBmiScore}; the applied BMI score is ${breakdown.underwritingScoreDetails.bmiScore}. The BMI weight is ${formatEquationNumber(breakdown.underwritingScoreDetails.bmiWeight)} for the selected condition. The rounded score maps to R1 if S_med < 3, R2 if 3 ≤ S_med < 6, R3 if 6 ≤ S_med < 12; otherwise R4 / decline.`}
                      formula={`\\begin{aligned}\\mathrm{BMI}&=\\frac{W_{\\mathrm{kg}}}{H_{\\mathrm{m}}^2},\\quad H_{\\mathrm{m}}=\\frac{H_{\\mathrm{cm}}}{100}\\\\[3pt]S_{\\mathrm{med}}&=\\min\\!\\left(16,\\operatorname{round}_{4}\\left(\\max_i(S_i)+\\sum_{i\\ne i^*,\\,S_i>1}w_iS_i\\right)\\right),\\quad i^*=\\operatorname*{argmax}_i(S_i)\\\\[3pt](S_{\\mathrm{cond}},S_{\\mathrm{narc}},S_{\\mathrm{alc}},S_{\\mathrm{tob}},S_{\\mathrm{BMI}})&=(${breakdown.underwritingScoreDetails.scores.join(",\\;")})\\\\(w_{\\mathrm{cond}},w_{\\mathrm{narc}},w_{\\mathrm{alc}},w_{\\mathrm{tob}},w_{\\mathrm{BMI}})&=(${breakdown.underwritingScoreDetails.weights.map((value) => formatEquationNumber(value)).join(",\\;")})\\\\[3pt](\\Delta_{\\mathrm{cond}},\\Delta_{\\mathrm{narc}},\\Delta_{\\mathrm{alc}},\\Delta_{\\mathrm{tob}},\\Delta_{\\mathrm{BMI}})&=(${breakdown.underwritingScoreDetails.secondaryContributions.map((value) => formatEquationNumber(value)).join(",\\;")})\\\\[3pt]\\mathrm{BMI}&=\\frac{${calculatedApplication.weightKg}}{(${formatEquationNumber(heightM)})^2}=${formatEquationNumber(breakdown.bmi)}\\;\\mathrm{kg/m^2}\\\\S_{\\mathrm{med}}&=\\min\\!\\left(16,\\operatorname{round}_{4}\\left(${formatEquationNumber(breakdown.underwritingScoreDetails.dominantScore)}+${formatEquationNumber(breakdown.underwritingScoreDetails.secondarySum)}\\right)\\right)=${formatEquationNumber(breakdown.underwritingScore)}\\\\\\text{dominant component}&=\\text{${breakdown.underwritingScoreDetails.dominantFactor}},\\quad R_{${breakdown.stateCode}}\\;(${quote.stateLabel})\\end{aligned}`}
                    />
                    <div className="flex justify-center py-1 text-primary" aria-hidden="true"><ArrowDown /></div>

                    <CalculationStep
                      number={2}
                      title="Calculate the state-specific monthly claim estimates"
                      description={`Variable key: a = age in years; I_f = 1 for female and 0 for male; BMI = body mass index; S̄_s = S_med clipped to the bounds [L_s,U_s] for each state-specific model; O = outpatient consultations in the past year; H = hospitalizations in the past two years; M = maintenance-medication indicator; T_tob = tobacco-use code (0 none, 1 occasional, 2 regular). Coefficients follow (intercept, a, I_f, BMI, S̄_s, O, H, M, T_tob). Each raw estimate is floored at ₱1/month, then monotonic ordering is enforced around selected R${breakdown.stateCode}; R4 is proxied as ${formatEquationNumber(breakdown.r4ProxyMultiplier, 1)} × R3.`}
                      formula={`\\begin{aligned}\\widehat C_s^{raw}&=\\boldsymbol\\beta_s\\cdot(1,a,I_f,\\mathrm{BMI},\\bar S_s,O,H,M,T_{tob})^{\\mathsf T},\\quad C_s=\\max(1,\\widehat C_s^{raw})\\\\[3pt]\\bar S_{R1}&=\\operatorname{clip}(${formatEquationNumber(breakdown.underwritingScore)},${breakdown.mlrScoreBoundsByState[1][0]},${breakdown.mlrScoreBoundsByState[1][1]})=${formatEquationNumber(Math.min(breakdown.mlrScoreBoundsByState[1][1], Math.max(breakdown.mlrScoreBoundsByState[1][0], breakdown.underwritingScore)))},\\\\\\bar S_{R2}&=\\operatorname{clip}(${formatEquationNumber(breakdown.underwritingScore)},${breakdown.mlrScoreBoundsByState[2][0]},${breakdown.mlrScoreBoundsByState[2][1]})=${formatEquationNumber(Math.min(breakdown.mlrScoreBoundsByState[2][1], Math.max(breakdown.mlrScoreBoundsByState[2][0], breakdown.underwritingScore)))},\\\\\\bar S_{R3}&=\\operatorname{clip}(${formatEquationNumber(breakdown.underwritingScore)},${breakdown.mlrScoreBoundsByState[3][0]},${breakdown.mlrScoreBoundsByState[3][1]})=${formatEquationNumber(Math.min(breakdown.mlrScoreBoundsByState[3][1], Math.max(breakdown.mlrScoreBoundsByState[3][0], breakdown.underwritingScore)))}\\\\[3pt](a,I_f,\\mathrm{BMI},O,H,M,T_{tob})&=(${calculatedApplication.age},${femaleIndicator},${formatEquationNumber(breakdown.bmi)},${calculatedApplication.prior1YrOutpatientConsults},${calculatedApplication.prior2YrHospitalizations},${maintenanceMedicationIndicator},${tobaccoCode})\\\\[3pt]\\boldsymbol\\beta_{R1}&=(${Object.values(breakdown.mlrCoefficientsByState[1]).map((value) => formatEquationNumber(value)).join(",\\;")}),\\quad\\boldsymbol\\beta_{R2}=(${Object.values(breakdown.mlrCoefficientsByState[2]).map((value) => formatEquationNumber(value)).join(",\\;")})\\\\\\boldsymbol\\beta_{R3}&=(${Object.values(breakdown.mlrCoefficientsByState[3]).map((value) => formatEquationNumber(value)).join(",\\;")})\\\\[3pt](\\widehat C_{R1}^{raw},\\widehat C_{R2}^{raw},\\widehat C_{R3}^{raw})&=(${breakdown.rawMlrPredictionByState.map((value) => formatEquationNumber(value, 2)).join(",\\;")})\\\\(C_{R1},C_{R2},C_{R3},C_{R4})&=(${breakdown.monthlyClaimCostByState.map((value) => formatEquationNumber(value, 2)).join(",\\;")})\\;\\mathrm{PHP/month},\\quad C_{R4}=${formatEquationNumber(breakdown.r4ProxyMultiplier, 1)}C_{R3}`}
                    />
                    <div className="flex justify-center py-1 text-primary" aria-hidden="true"><ArrowDown /></div>

                    <CalculationStep
                      number={3}
                      title="Project expected gross claims month by month"
                      description={`P_ij is the probability of moving from state Ri this month to state Rj next month. The p_m row vector gives the state probabilities for month m; each month's expected cost is the dot product of those probabilities and the monthly state costs. N_months=${quote.termMonths} is the number of months in the selected policy term; the table shows every policy month.`}
                      formula={`\\begin{aligned}P&=\\begin{bmatrix}0.985&0.013&0.0018&0.0002\\\\0.015&0.968&0.0155&0.0015\\\\0.002&0.022&0.964&0.012\\\\0&0&0&1\\end{bmatrix},\\quad\\mathbf p_1=\\mathbf e_{R_{${breakdown.stateCode}}},\\quad\\mathbf p_{m+1}=\\mathbf p_mP\\\\[3pt]E_m&=\\mathbf p_m\\cdot(C_{R1},C_{R2},C_{R3},C_{R4})^{\\mathsf T}\\\\E[C_{\\mathrm{gross}}]&=\\sum_{m=1}^{${quote.termMonths}}E_m=${formatEquationNumber(breakdown.expectedGrossClaimCost, 6)}\\approx${formatPHP(quote.expectedGrossClaimCost)}\\end{aligned}`}
                    />
                    <div className="overflow-x-auto rounded-md border">
                      <table className="w-full min-w-[560px] text-right text-xs">
                        <thead className="bg-muted/60">
                          <tr>
                            <th className="px-3 py-2 text-left">Month (m)</th>
                            <th className="px-3 py-2">P(R1)</th>
                            <th className="px-3 py-2">P(R2)</th>
                            <th className="px-3 py-2">P(R3)</th>
                            <th className="px-3 py-2">P(R4)</th>
                            <th className="px-3 py-2">Expected claims (E_m)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {breakdown.monthlyClaimProjection.map((month) => (
                            <tr key={month.month} className="border-t">
                              <th className="px-3 py-2 text-left font-medium">{month.month}</th>
                              {month.stateProbabilities.map((probability, index) => (
                                <td key={index} className="px-3 py-2">{formatEquationNumber(probability, 6)}</td>
                              ))}
                              <td className="px-3 py-2">{formatPHP(month.expectedClaimCost)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex justify-center py-1 text-primary" aria-hidden="true"><ArrowDown /></div>

                    <CalculationStep
                      number={4}
                      title="Adjust claims for trend, plan value, and other coverage"
                      description={`AV is the selected plan's actuarial value (${formatEquationNumber(breakdown.planActuarialValue * 100, 0)}%). COB discount is capped at 35%; PhilHealth contributes 12% and a parent HMO contributes 25%. The trend factor is applied to gross claims before plan coverage and COB.`}
                      formula={`\\begin{aligned}I_{\\mathrm{PhilHealth}}&=${calculatedApplication.philHealthKonsultaActive === "Yes" ? 1 : 0},\\quad I_{\\mathrm{parentHMO}}=${calculatedApplication.parentHmoDependent === "Yes" ? 1 : 0}\\\\d_{\\mathrm{COB}}&=\\min\\!\\left(0.35,0.12I_{\\mathrm{PhilHealth}}+0.25I_{\\mathrm{parentHMO}}\\right)=${formatEquationNumber(breakdown.cobDiscount)}\\\\E[C_{\\mathrm{net}}]&=E[C_{\\mathrm{gross}}]\\times f_{\\mathrm{trend}}\\times AV\\times(1-d_{\\mathrm{COB}})\\\\&=${formatEquationNumber(breakdown.expectedGrossClaimCost, 6)}\\times${formatEquationNumber(breakdown.trendFactor)}\\times${formatEquationNumber(breakdown.planActuarialValue)}\\times(1-${formatEquationNumber(breakdown.cobDiscount)})\\\\&=${formatEquationNumber(breakdown.expectedNetClaimCost, 6)}\\approx${formatPHP(quote.expectedNetClaimCost)}\\end{aligned}`}
                    />
                    <div className="flex justify-center py-1 text-primary" aria-hidden="true"><ArrowDown /></div>

                    <CalculationStep
                      number={5}
                      title="Add riders and premium loadings"
                      description={`N_r is the number of active riders (${breakdown.activeRiders}); q is the annual rider cost; t = term months ÷ 12. A 5% risk margin and annual fixed administration are added to pure premium; variable expenses and profit are loaded through the denominator.`}
                      formula={`\\begin{aligned}t&=\\frac{${quote.termMonths}}{12}=${formatEquationNumber(breakdown.termFraction)},\\quad P_{\\mathrm{rider}}=qN_rt=${formatEquationNumber(breakdown.annualRiderCost, 0)}\\times${breakdown.activeRiders}\\times${formatEquationNumber(breakdown.termFraction)}=${formatEquationNumber(breakdown.riderPurePremium, 4)}\\\\P_{\\mathrm{pure}}&=E[C_{\\mathrm{net}}]+P_{\\mathrm{rider}}=${formatEquationNumber(breakdown.expectedNetClaimCost, 4)}+${formatEquationNumber(breakdown.riderPurePremium, 4)}=${formatEquationNumber(breakdown.purePremium, 4)}\\\\P_{\\mathrm{gross}}&=\\frac{P_{\\mathrm{pure}}(1+r)+A_{\\mathrm{annual}}t}{1-v-p}\\\\&=\\frac{${formatEquationNumber(breakdown.purePremium, 4)}(1+${formatEquationNumber(breakdown.riskMargin)})+${formatEquationNumber(breakdown.fixedAdminAnnual, 0)}(${formatEquationNumber(breakdown.termFraction)})}{1-${formatEquationNumber(breakdown.variableExpenseRatio)}-${formatEquationNumber(breakdown.profitMarginRatio)}}\\\\&=${formatEquationNumber(breakdown.grossPremium, 6)}\\approx${formatPHP(quote.grossPremium)}\\end{aligned}`}
                    />
                    <div className="flex justify-center py-1 text-primary" aria-hidden="true"><ArrowDown /></div>

                    <CalculationStep
                      number={6}
                      title="Calculate the monthly premium"
                      description={`N_months is the policy term length (${quote.termMonths} months). The term gross premium is rounded to cents by the pricing engine; the monthly installment is then computed from that rounded term premium and rounded to cents.`}
                      formula={`\\begin{aligned}P_{\\mathrm{term,rounded}}&=\\operatorname{round}(P_{\\mathrm{gross}},2)=${formatEquationNumber(quote.grossPremium, 2)}\\\\P_{\\mathrm{monthly}}&=\\operatorname{round}\\!\\left(\\frac{P_{\\mathrm{term,rounded}}}{N_{\\mathrm{months}}},2\\right)=\\operatorname{round}\\!\\left(\\frac{${formatEquationNumber(quote.grossPremium, 2)}}{${quote.termMonths}},2\\right)=${formatEquationNumber(quote.monthlyPremium, 2)}\\;\\mathrm{PHP/month}\\end{aligned}`}
                    />
                  </div>
                </section>

                <aside aria-label="Entered values and results" className="min-h-0 overflow-y-auto border-t bg-slate-50/80 px-4 py-5 lg:border-l lg:border-t-0 sm:px-6">
                  <div className="mx-auto max-w-xl space-y-4">
                    <section className="rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 p-5 text-white shadow-sm">
                      <p className="text-sm opacity-90">Monthly premium · P_monthly</p>
                      <p className="mt-1 text-3xl font-bold">{formatPHP(quote.monthlyPremium)}</p>
                      <p className="mt-2 text-sm opacity-90">
                        {formatPHP(quote.grossPremium)} total · {quote.termMonths} months
                      </p>
                    </section>
                    <section className="rounded-lg border bg-white p-4">
                      <h3 className="font-semibold">Calculated claims and risk state</h3>
                      <dl className="mt-2 divide-y text-sm">
                        <div className="flex justify-between gap-3 py-2"><dt className="text-muted-foreground">Expected gross claims · E[C_gross]</dt><dd className="text-right font-semibold">{formatPHP(quote.expectedGrossClaimCost)}</dd></div>
                        <div className="flex justify-between gap-3 py-2"><dt className="text-muted-foreground">Expected net covered claims · E[C_net]</dt><dd className="text-right font-semibold">{formatPHP(quote.expectedNetClaimCost)}</dd></div>
                        <div className="flex justify-between gap-3 py-2"><dt className="text-muted-foreground">Underwriting score · S_med</dt><dd className="text-right font-semibold">{formatEquationNumber(breakdown.underwritingScore)}</dd></div>
                        <div className="flex justify-between gap-3 py-2"><dt className="text-muted-foreground">Selected state</dt><dd className="text-right font-semibold">{quote.stateLabel}</dd></div>
                        <div className="flex justify-between gap-3 py-2"><dt className="text-muted-foreground">BMI</dt><dd className="text-right font-semibold">{formatEquationNumber(breakdown.bmi)} kg/m²</dd></div>
                        <div className="flex justify-between gap-3 py-2"><dt className="text-muted-foreground">Monthly costs · C_R1, C_R2, C_R3, C_R4</dt><dd className="max-w-[13rem] text-right font-semibold">{breakdown.monthlyClaimCostByState.map((value) => formatPHP(value)).join(" · ")}</dd></div>
                      </dl>
                    </section>
                    <section className="rounded-lg border bg-white p-4">
                      <h3 className="font-semibold">Applicant risk inputs</h3>
                      <p className="mt-1 text-xs text-muted-foreground">Variable name · entered value or derived value</p>
                      <dl className="mt-2 divide-y text-sm">
                        {[
                          ["a · age in years", calculatedApplication.age],
                          ["sex · applicant sex", calculatedApplication.sex],
                          ["I_f · female indicator", String(femaleIndicator)],
                          ["H_cm · height in centimetres", `${calculatedApplication.heightCm} cm`],
                          ["W_kg · weight in kilograms", `${calculatedApplication.weightKg} kg`],
                          ["BMI · body mass index", `${formatEquationNumber(breakdown.bmi)} kg/m²`],
                          ["condition · primary medical condition", calculatedApplication.primaryMedicalCondition],
                          ["status · condition control", calculatedApplication.conditionControlStatus],
                          ["recency · treatment / remission", calculatedApplication.yearsSinceTreatmentOrRemission],
                          ["S_cond · condition score", String(breakdown.underwritingScoreDetails.conditionScore)],
                          ["S_BMI,raw · pre-cap BMI score", String(breakdown.underwritingScoreDetails.rawBmiScore)],
                          ["S_BMI · BMI risk score", String(breakdown.underwritingScoreDetails.bmiScore)],
                          ["S_tob · tobacco score", String(breakdown.underwritingScoreDetails.tobaccoScore)],
                          ["S_alc · alcohol score", String(breakdown.underwritingScoreDetails.alcoholScore)],
                          ["S_narc · narcotics score", String(breakdown.underwritingScoreDetails.narcoticsScore)],
                          ["O · outpatient consults (past year)", calculatedApplication.prior1YrOutpatientConsults],
                          ["H · hospitalizations (past 2 years)", calculatedApplication.prior2YrHospitalizations],
                          ["M · maintenance medication indicator", String(maintenanceMedicationIndicator)],
                          ["T_tob · tobacco regression code", String(tobaccoCode)],
                          ["DPA consent", calculatedApplication.dpaConsent],
                          ["Guardian consent", calculatedApplication.under18GuardianConsent],
                        ].map(([variable, value]) => (
                          <div key={variable} className="flex justify-between gap-3 py-2">
                            <dt className="text-muted-foreground">{variable}</dt>
                            <dd className="text-right font-medium">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                    <section className="rounded-lg border bg-white p-4">
                      <h3 className="font-semibold">Coverage and adjustments</h3>
                      <dl className="mt-2 divide-y text-sm">
                        {[
                          ["Plan · actuarial value (AV)", `${calculatedApplication.selectedPlanTier} · ${formatEquationNumber(breakdown.planActuarialValue * 100, 0)}%`],
                          ["Policy term", `${calculatedApplication.policyTerm} · ${quote.termMonths} months`],
                          ["N_months · policy term length", `${quote.termMonths} months`],
                          ["I_PhilHealth · active Konsulta indicator", `${calculatedApplication.philHealthKonsultaActive} (${calculatedApplication.philHealthKonsultaActive === "Yes" ? 1 : 0})`],
                          ["I_parentHMO · HMO dependent indicator", `${calculatedApplication.parentHmoDependent} (${calculatedApplication.parentHmoDependent === "Yes" ? 1 : 0})`],
                          ["d_COB · coordination discount", `${formatEquationNumber(breakdown.cobDiscount * 100, 0)}%`],
                          ["Hazardous hobby rider", calculatedApplication.hazardousHobbyRiderRequested],
                          ["Maternity rider", calculatedApplication.maternityRiderRequested],
                          ["N_r · active rider count", String(breakdown.activeRiders)],
                        ].map(([variable, value]) => (
                          <div key={variable} className="flex justify-between gap-3 py-2">
                            <dt className="text-muted-foreground">{variable}</dt>
                            <dd className="text-right font-medium">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                    <p className="text-xs text-muted-foreground">
                      Expected claims are deterministic model estimates, not a Monte Carlo tail-risk estimate.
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
