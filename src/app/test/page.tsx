"use client";

import { useState } from "react";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

export default function TestPremiumCalculatorPage() {
  const [application, setApplication] = useState(initialApplication);
  const [quote, setQuote] = useState<PricingQuote | null>(() =>
    calculatePricing(initialApplication),
  );
  const [calculationError, setCalculationError] = useState<string | null>(null);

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <NavBar />
      <main className="mx-auto max-w-6xl px-4 py-8 pt-24 sm:px-6">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Test tool
          </p>
          <h1 className="mt-1 text-3xl font-bold">Premium Calculator</h1>
          <p className="mt-2 text-muted-foreground">
            Adjust the sample applicant details and calculate the premium and
            expected claim costs using the current pricing model.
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
              <CardDescription>
                Results update when you submit the calculator.
              </CardDescription>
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
    </div>
  );
}
