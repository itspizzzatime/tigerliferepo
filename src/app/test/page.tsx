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
    <Card>
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary">
          {number}
        </span>
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          <CardDescription className="mt-1">{description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <LatexFormula formula={formula} />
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
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>How this premium was calculated</DialogTitle>
            <DialogDescription>
              A step-by-step solution using the values from the latest successful calculation.
            </DialogDescription>
          </DialogHeader>

          {quote && breakdown && (
            <div className="space-y-3">
              <div className="rounded-lg border bg-muted/30 p-4">
                <h3 className="font-semibold">Models used</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Underwriting maps health and lifestyle risk factors to a
                  medical score and risk state (R1–R3). State-specific Stage 3
                  multiple linear regression (MLR) coefficients estimate
                  monthly claims. A four-state Markov transition model projects
                  expected claims over the selected policy term. The final
                  premium adds trend, rider, expense, risk, and profit loadings.
                </p>
              </div>

              <CalculationStep
                number={1}
                title="Calculate BMI and underwriting state"
                description={`For this estimate: age ${calculatedApplication.age}, ${calculatedApplication.sex.toLowerCase()}, ${calculatedApplication.primaryMedicalCondition}; underwriting selected ${quote.stateLabel}.`}
                formula={`\\mathrm{BMI}=\\frac{${calculatedApplication.weightKg}}{(${formatEquationNumber(heightM)})^2}=${formatEquationNumber(breakdown.bmi)}\\;\\mathrm{kg/m^2},\\qquad S_{\\mathrm{med}}=${formatEquationNumber(breakdown.underwritingScore)}\\;\\Longrightarrow\\;R_{${breakdown.stateCode}}`}
              />
              <div className="flex justify-center py-1 text-primary" aria-hidden="true">
                <ArrowDown />
              </div>

              <CalculationStep
                number={2}
                title="Estimate monthly claims with the Stage 3 MLR"
                description="The state-specific linear model uses age, sex, BMI, bounded medical score, outpatient visits, hospitalizations, maintenance medication, and tobacco use. Coefficients shown are for the selected underwriting state."
                formula={`\\begin{aligned}\\widehat{C}_{s}&=\\max\\!\\left(1,\\beta_{0,s}+\\beta_{a,s}a+\\beta_{f,s}I_f+\\beta_{b,s}\\mathrm{BMI}+\\beta_{m,s}\\operatorname{clip}(S_{\\mathrm{med}},${breakdown.scoreBounds[0]},${breakdown.scoreBounds[1]})+\\beta_{o,s}O+\\beta_{h,s}H+\\beta_{M,s}M+\\beta_{t,s}T\\right)\\\\[6pt]\\boldsymbol{\\beta}_{R_{${breakdown.stateCode}}}&=(${Object.values(breakdown.mlrCoefficients).map((value) => formatEquationNumber(value)).join(",\\;")}),\\quad(a,I_f,\\mathrm{BMI},S_{\\mathrm{med}},O,H,M,T)=(${calculatedApplication.age},${femaleIndicator},${formatEquationNumber(breakdown.bmi)},${formatEquationNumber(breakdown.boundedUnderwritingScore)},${calculatedApplication.prior1YrOutpatientConsults},${calculatedApplication.prior2YrHospitalizations},${maintenanceMedicationIndicator},${tobaccoCode})\\\\[6pt]\\mathbf{c}&=(${breakdown.monthlyClaimCostByState.map((value) => formatEquationNumber(value, 2)).join(",\\;")})\\;\\mathrm{PHP/month}\\end{aligned}`}
              />
              <div className="flex justify-center py-1 text-primary" aria-hidden="true">
                <ArrowDown />
              </div>

              <CalculationStep
                number={3}
                title="Project gross claims across the term"
                description={`Monthly probabilities move between four risk states. R4 monthly cost is proxied at ${formatEquationNumber(breakdown.r4ProxyMultiplier, 1)} times the R3 cost. Summing each month's expected cost gives the term claim estimate.`}
                formula={`\\begin{aligned}P&=\\begin{bmatrix}0.985&0.013&0.0018&0.0002\\\\0.015&0.968&0.0155&0.0015\\\\0.002&0.022&0.964&0.012\\\\0&0&0&1\\end{bmatrix},\\quad\\mathbf{p}_{1}=\\mathbf{e}_{R_{${breakdown.stateCode}}},\\quad\\mathbf{p}_{m+1}=P^{\\mathsf T}\\mathbf{p}_{m}\\\\[6pt]\\mathbb{E}[C_{\\mathrm{gross}}]&=\\sum_{m=1}^{${quote.termMonths}}\\mathbf{p}_{m}^{\\mathsf T}\\mathbf{c}=${formatEquationNumber(breakdown.expectedGrossClaimCost, 4)}\\approx${formatEquationNumber(quote.expectedGrossClaimCost, 2)}\\;\\mathrm{PHP}\\end{aligned}`}
              />
              <div className="flex justify-center py-1 text-primary" aria-hidden="true">
                <ArrowDown />
              </div>

              <CalculationStep
                number={4}
                title="Apply trend, plan value, and coordination of benefits"
                description={`Selected plan: ${calculatedApplication.selectedPlanTier} (actuarial value ${formatEquationNumber(breakdown.planActuarialValue * 100, 0)}%). Coordination discount: ${formatEquationNumber(breakdown.cobDiscount * 100, 0)}%.`}
                formula={`\\mathbb{E}[C_{\\mathrm{net}}]=\\mathbb{E}[C_{\\mathrm{gross}}]\\times${formatEquationNumber(breakdown.trendFactor)}\\times${formatEquationNumber(breakdown.planActuarialValue)}\\times(1-${formatEquationNumber(breakdown.cobDiscount)})=${formatEquationNumber(breakdown.expectedNetClaimCost, 4)}\\approx${formatEquationNumber(quote.expectedNetClaimCost, 2)}\\;\\mathrm{PHP}`}
              />
              <div className="flex justify-center py-1 text-primary" aria-hidden="true">
                <ArrowDown />
              </div>

              <CalculationStep
                number={5}
                title="Add riders and premium loadings"
                description={`There are ${breakdown.activeRiders} active rider(s). Annual administration is ₱${formatEquationNumber(breakdown.fixedAdminAnnual, 0)}; risk margin is ${formatEquationNumber(breakdown.riskMargin * 100, 0)}%, variable expenses ${formatEquationNumber(breakdown.variableExpenseRatio * 100, 0)}%, and profit margin ${formatEquationNumber(breakdown.profitMarginRatio * 100, 0)}%.`}
                formula={`\\begin{aligned}P_{\\mathrm{rider}}&=${formatEquationNumber(breakdown.annualRiderCost, 0)}\\times${breakdown.activeRiders}\\times${formatEquationNumber(breakdown.termFraction)}=${formatEquationNumber(breakdown.riderPurePremium, 4)},\\quad P_{\\mathrm{pure}}=${formatEquationNumber(breakdown.expectedNetClaimCost, 4)}+${formatEquationNumber(breakdown.riderPurePremium, 4)}=${formatEquationNumber(breakdown.purePremium, 4)}\\\\[6pt]P_{\\mathrm{gross}}&=\\frac{P_{\\mathrm{pure}}(1+${formatEquationNumber(breakdown.riskMargin)})+${formatEquationNumber(breakdown.fixedAdminAnnual, 0)}(${formatEquationNumber(breakdown.termFraction)})}{1-${formatEquationNumber(breakdown.variableExpenseRatio)}-${formatEquationNumber(breakdown.profitMarginRatio)}}=${formatEquationNumber(breakdown.grossPremium, 4)}\\approx${formatEquationNumber(quote.grossPremium, 2)}\\;\\mathrm{PHP}\\end{aligned}`}
              />
              <div className="flex justify-center py-1 text-primary" aria-hidden="true">
                <ArrowDown />
              </div>

              <CalculationStep
                number={6}
                title="Convert to monthly premium"
                description="The final monthly amount is rounded to two decimal places."
                formula={`P_{\\mathrm{monthly}}=\\frac{\\operatorname{round}(P_{\\mathrm{gross}},2)}{T}=\\frac{${formatEquationNumber(quote.grossPremium, 2)}}{${quote.termMonths}}=${formatEquationNumber(quote.monthlyPremium, 2)}\\;\\mathrm{PHP/month}`}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
