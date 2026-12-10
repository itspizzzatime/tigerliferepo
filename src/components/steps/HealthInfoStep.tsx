"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ApplicationData } from "../ApplicationModal";

interface HealthInfoStepProps {
  data: ApplicationData;
  updateData: (data: Partial<ApplicationData>) => void;
  onNext: () => void;
  onBack: () => void;
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  disabled = false,
}: SelectFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label} *</Label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        disabled={disabled}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <option value="">Select an option</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

const medicalConditions = [
  "None",
  "Allergic Rhinitis",
  "Cancer",
  "Cardiovascular Disease",
  "Chronic Kidney Disease",
  "Diabetes",
  "GERD",
  "High Cholesterol",
  "Hypertension",
  "Iron-Deficiency Anemia",
  "Mental Health Condition",
  "Mild Intermittent Asthma",
  "Mild-Moderate Congenital Disorder",
  "Moderate Asthma",
  "Recurrent Non-Chronic Consultations",
  "Resolved Acute Hospitalization",
  "Severe Chronic Respiratory Disease",
  "Severe Congenital Disorder",
  "Severe Liver Disease",
  "Tuberculosis",
];

function getStatusOptionsForCondition(condition: string): string[] {
  if (!condition) {
    return [
      "Not Applicable",
      "Controlled / Stable",
      "Full Remission",
      "Uncontrolled / Active / With Complications",
    ];
  }
  if (condition === "None" || condition === "Resolved Acute Hospitalization") {
    return ["Not Applicable"];
  }
  if (
    condition === "Allergic Rhinitis" ||
    condition === "Mild Intermittent Asthma" ||
    condition === "Mild-Moderate Congenital Disorder" ||
    condition === "Recurrent Non-Chronic Consultations"
  ) {
    return ["Controlled / Stable"];
  }
  if (
    condition === "Iron-Deficiency Anemia" ||
    condition === "Mental Health Condition" ||
    condition === "Tuberculosis"
  ) {
    return [
      "Controlled / Stable",
      "Full Remission",
      "Uncontrolled / Active / With Complications",
    ];
  }
  if (condition === "Cancer") {
    return ["Full Remission", "Uncontrolled / Active / With Complications"];
  }
  return ["Controlled / Stable", "Uncontrolled / Active / With Complications"];
}

function getRecencyOptionsForCondition(condition: string, status: string): string[] {
  if (
    condition === "None" ||
    condition === "Allergic Rhinitis" ||
    condition === "Diabetes" ||
    condition === "GERD" ||
    condition === "High Cholesterol" ||
    condition === "Hypertension" ||
    condition === "Mild Intermittent Asthma" ||
    condition === "Mild-Moderate Congenital Disorder" ||
    condition === "Moderate Asthma"
  ) {
    return ["Not Applicable"];
  }
  if (condition === "Resolved Acute Hospitalization") {
    return ["Currently Active / <2 Years", "2-5 Years"];
  }
  if (condition === "Recurrent Non-Chronic Consultations") {
    return ["Currently Active / <2 Years"];
  }
  if (
    condition === "Cardiovascular Disease" ||
    condition === "Chronic Kidney Disease" ||
    condition === "Severe Chronic Respiratory Disease" ||
    condition === "Severe Congenital Disorder" ||
    condition === "Severe Liver Disease"
  ) {
    return status === "Controlled / Stable"
      ? ["<2 Years / Active", "Currently Active / <2 Years"]
      : ["Currently Active / <2 Years", "<2 Years / Active"];
  }
  if (
    condition === "Cancer" ||
    condition === "Iron-Deficiency Anemia" ||
    condition === "Mental Health Condition" ||
    condition === "Tuberculosis"
  ) {
    if (status === "Full Remission") {
      return ["2-5 Years", ">5 Years"];
    }
    return ["Currently Active / <2 Years", "2-5 Years", ">5 Years"];
  }
  return [
    "Not Applicable",
    "Currently Active / <2 Years",
    "<2 Years / Active",
    "2-5 Years",
    ">5 Years",
  ];
}

export default function HealthInfoStep({
  data,
  updateData,
  onNext,
  onBack,
}: HealthInfoStepProps) {
  const heightM = Number(data.heightCm) / 100;
  const weightKg = Number(data.weightKg);
  const bmi =
    heightM > 0 && weightKg > 0 ? weightKg / (heightM * heightM) : null;
  const needsBiometricAudit =
    data.biometricSource === "Self-Reported" &&
    bmi !== null &&
    (bmi < 16 || bmi >= 30);

  const statusOptions = getStatusOptionsForCondition(data.primaryMedicalCondition);
  const recencyOptions = getRecencyOptionsForCondition(
    data.primaryMedicalCondition,
    data.conditionControlStatus,
  );

  const handleConditionChange = (primaryMedicalCondition: string) => {
    const validStatuses = getStatusOptionsForCondition(primaryMedicalCondition);
    const nextStatus =
      validStatuses.length === 1
        ? validStatuses[0]
        : validStatuses.includes(data.conditionControlStatus)
          ? data.conditionControlStatus
          : "";

    const validRecencies = getRecencyOptionsForCondition(
      primaryMedicalCondition,
      nextStatus,
    );
    const nextRecency =
      validRecencies.length === 1
        ? validRecencies[0]
        : validRecencies.includes(data.yearsSinceTreatmentOrRemission)
          ? data.yearsSinceTreatmentOrRemission
          : "";

    const nextMeds =
      primaryMedicalCondition === "None" && !data.maintenanceMedication
        ? "No"
        : data.maintenanceMedication;

    updateData({
      primaryMedicalCondition,
      conditionControlStatus: nextStatus,
      yearsSinceTreatmentOrRemission: nextRecency,
      maintenanceMedication: nextMeds,
    });
  };

  const handleStatusChange = (conditionControlStatus: string) => {
    const validRecencies = getRecencyOptionsForCondition(
      data.primaryMedicalCondition,
      conditionControlStatus,
    );
    const nextRecency =
      validRecencies.length === 1
        ? validRecencies[0]
        : validRecencies.includes(data.yearsSinceTreatmentOrRemission)
          ? data.yearsSinceTreatmentOrRemission
          : "";
    updateData({
      conditionControlStatus,
      yearsSinceTreatmentOrRemission: nextRecency,
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-2">Health &amp; Lifestyle Information</h3>
        <p className="text-muted-foreground">
          Provide your biometrics, medical history, and lifestyle details used for underwriting.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="heightCm">Height (cm) *</Label>
          <Input
            id="heightCm"
            type="number"
            min="100"
            max="250"
            step="0.1"
            placeholder="e.g. 165.0"
            value={data.heightCm}
            onChange={(event) => updateData({ heightCm: event.target.value })}
            required
            data-testid="input-height"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="weightKg">Weight (kg) *</Label>
          <Input
            id="weightKg"
            type="number"
            min="25"
            max="250"
            step="0.1"
            placeholder="e.g. 58.5"
            value={data.weightKg}
            onChange={(event) => updateData({ weightKg: event.target.value })}
            required
            data-testid="input-weight"
          />
        </div>

        {bmi !== null && Number.isFinite(bmi) && (
          <div className="sm:col-span-2 rounded-md border bg-muted/50 px-4 py-2.5 text-sm flex flex-wrap items-center justify-between gap-2">
            <span>
              Calculated BMI:{" "}
              <strong className="text-foreground">{bmi.toFixed(2)} kg/m²</strong>
            </span>
            {needsBiometricAudit && (
              <span className="text-xs text-amber-700 font-medium">
                Note: Self-reported BMI outside 16.0–29.9 may require UST Health Service verification.
              </span>
            )}
          </div>
        )}

        <SelectField
          id="biometricSource"
          label="Biometric Source"
          value={data.biometricSource}
          options={["UST Health Service Record", "Self-Reported"]}
          onChange={(biometricSource) => updateData({ biometricSource })}
        />
        <SelectField
          id="primaryMedicalCondition"
          label="Primary Medical Condition"
          value={data.primaryMedicalCondition}
          options={medicalConditions}
          onChange={handleConditionChange}
        />
        <SelectField
          id="conditionControlStatus"
          label="Condition Control Status"
          value={data.conditionControlStatus}
          options={statusOptions}
          onChange={handleStatusChange}
          disabled={statusOptions.length === 1}
        />
        <SelectField
          id="maintenanceMedication"
          label="Maintenance Medication"
          value={data.maintenanceMedication}
          options={["No", "Yes"]}
          onChange={(maintenanceMedication) =>
            updateData({
              maintenanceMedication: maintenanceMedication as ApplicationData["maintenanceMedication"],
            })
          }
        />
        <SelectField
          id="yearsSinceTreatmentOrRemission"
          label="Years Since Treatment or Remission"
          value={data.yearsSinceTreatmentOrRemission}
          options={recencyOptions}
          onChange={(yearsSinceTreatmentOrRemission) =>
            updateData({ yearsSinceTreatmentOrRemission })
          }
          disabled={recencyOptions.length === 1}
        />
        <SelectField
          id="prior1YrOutpatientConsults"
          label="Prior 1-Year Outpatient Consults"
          value={data.prior1YrOutpatientConsults}
          options={Array.from({ length: 9 }, (_, index) => String(index))}
          onChange={(prior1YrOutpatientConsults) =>
            updateData({ prior1YrOutpatientConsults })
          }
        />
        <SelectField
          id="prior2YrHospitalizations"
          label="Prior 2-Year Hospitalizations"
          value={data.prior2YrHospitalizations}
          options={["0", "1", "2", "3"]}
          onChange={(prior2YrHospitalizations) => updateData({ prior2YrHospitalizations })}
        />
        <SelectField
          id="tobaccoOrVapeUse"
          label="Tobacco or Vape Use"
          value={data.tobaccoOrVapeUse}
          options={[
            "None",
            "Occasional / Light",
            "Current Regular Smoker / Vaper",
          ]}
          onChange={(tobaccoOrVapeUse) => updateData({ tobaccoOrVapeUse })}
        />
        <SelectField
          id="alcoholUse"
          label="Alcohol Use"
          value={data.alcoholUse}
          options={["None", "Occasional / Social", "Regular / Heavy"]}
          onChange={(alcoholUse) => updateData({ alcoholUse })}
        />
        <SelectField
          id="nonPrescribedNarcoticsUse"
          label="Non-Prescribed Narcotics Use"
          value={data.nonPrescribedNarcoticsUse}
          options={["No", "Yes"]}
          onChange={(nonPrescribedNarcoticsUse) =>
            updateData({
              nonPrescribedNarcoticsUse: nonPrescribedNarcoticsUse as ApplicationData["nonPrescribedNarcoticsUse"],
            })
          }
        />
      </div>

      <div className="flex justify-between gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onBack} data-testid="button-back">
          Back
        </Button>
        <Button type="submit" data-testid="button-next">
          Next
        </Button>
      </div>
    </form>
  );
}
