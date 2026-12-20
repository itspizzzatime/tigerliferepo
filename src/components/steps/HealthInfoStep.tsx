"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ApplicationData } from "../ApplicationModal";

interface HealthInfoStepProps {
  data: ApplicationData;
  updateData: (data: Partial<ApplicationData>) => void;
  activeField?: keyof ApplicationData;
  treatmentOrRemissionDate: string;
  setTreatmentOrRemissionDate: (date: string) => void;
  isCurrentlyTreated: boolean;
  setIsCurrentlyTreated: (currentlyTreated: boolean) => void;
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
  screenReaderLabel?: boolean;
  optionDescriptions?: Record<string, string>;
  optionLabels?: Record<string, string>;
  helperText?: string;
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  disabled = false,
  screenReaderLabel = false,
  optionDescriptions,
  optionLabels,
  helperText,
}: SelectFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className={screenReaderLabel ? "sr-only" : ""}>
        {label} *
      </Label>
      {screenReaderLabel && (optionDescriptions || optionLabels) ? (
        <fieldset>
          <legend className="sr-only">{label}</legend>
          <div className="grid grid-cols-1 gap-3">
            {options.map((option) => (
              <label key={option} className="cursor-pointer">
                <input
                  type="radio"
                  name={id}
                  value={option}
                  checked={value === option}
                  onChange={() => onChange(option)}
                  required
                  disabled={disabled}
                  className="peer sr-only"
                />
                <span className="flex min-h-16 flex-col justify-center px-2 py-3 transition-colors peer-checked:font-semibold peer-checked:text-tiger-brown peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ust-gold">
                  <span className="font-medium text-foreground">
                    {optionLabels?.[option] ?? option}
                  </span>
                  {optionDescriptions?.[option] && (
                    <span className="mt-1 text-sm leading-snug text-muted-foreground">
                      {optionDescriptions[option]}
                    </span>
                  )}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          disabled={disabled}
          className="min-h-14 w-full border-0 bg-transparent px-2 py-3 text-base shadow-none focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <option value="">Select an option</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}
      {helperText && <p className="text-sm text-muted-foreground">{helperText}</p>}
    </div>
  );
}

function NumberCounterField({
  id,
  label,
  value,
  min,
  max,
  onChange,
  helperText,
}: {
  id: string;
  label: string;
  value: string;
  min: number;
  max: number;
  onChange: (value: string) => void;
  helperText: string;
}) {
  const numericValue = value === "" ? undefined : Number(value);
  const changeBy = (amount: number) => {
    if (numericValue === undefined) {
      onChange(String(min));
      return;
    }
    onChange(String(Math.min(max, Math.max(min, numericValue + amount))));
  };

  return (
    <div className="space-y-3">
      <Label htmlFor={id} className="sr-only">{label}</Label>
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => changeBy(-1)}
          disabled={numericValue === undefined || numericValue <= min}
          aria-label={`Decrease ${label.toLowerCase()}`}
          className="flex h-12 w-12 items-center justify-center rounded-full text-2xl font-medium text-tiger-brown transition-colors hover:text-ust-gold disabled:cursor-not-allowed disabled:opacity-40"
        >
          −
        </button>
        <Input
          id={id}
          type="number"
          min={min}
          max={max}
          step="1"
          required
          value={value}
          onChange={(event) => {
            const nextValue = event.target.value;
            if (nextValue === "") {
              onChange("");
              return;
            }
            const parsed = Number(nextValue);
            if (Number.isInteger(parsed) && parsed >= min && parsed <= max) {
              onChange(nextValue);
            }
          }}
          aria-label={label}
          className="h-14 w-28 border-0 bg-transparent text-center text-2xl font-semibold tabular-nums shadow-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        <button
          type="button"
          onClick={() => changeBy(1)}
          disabled={numericValue !== undefined && numericValue >= max}
          aria-label={`Increase ${label.toLowerCase()}`}
          className="flex h-12 w-12 items-center justify-center rounded-full text-2xl font-medium text-tiger-brown transition-colors hover:text-ust-gold disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>
      <p className="text-center text-sm text-muted-foreground">{helperText}</p>
    </div>
  );
}

function MeasurementSliderField({
  id,
  label,
  unit,
  min,
  max,
  value,
  onChange,
  screenReaderLabel,
}: {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  value: string;
  onChange: (value: string) => void;
  screenReaderLabel: boolean;
}) {
  const sliderId = `${id}-slider`;
  const handlePointerUp = (event: PointerEvent<HTMLInputElement>) => {
    if (!value) onChange(event.currentTarget.value);
  };
  const handleKeyUp = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!value) onChange(event.currentTarget.value);
  };

  return (
    <div className="space-y-4">
      <Label htmlFor={sliderId} className={screenReaderLabel ? "sr-only" : ""}>
        {label} *
      </Label>
      <output
        className="block text-center text-4xl font-semibold tabular-nums text-tiger-brown"
        aria-live="polite"
      >
        {value ? `${value} ${unit}` : "Choose"}
      </output>
      <input
        id={sliderId}
        type="range"
        min={min}
        max={max}
        step="1"
        value={value || String(min)}
        onChange={(event) => onChange(event.target.value)}
        onPointerUp={handlePointerUp}
        onKeyUp={handleKeyUp}
        aria-label={label}
        aria-valuetext={value ? `${value} ${unit}` : `Choose ${label.toLowerCase()}`}
        className="h-3 w-full cursor-pointer accent-ust-gold"
        data-testid={`slider-${id}`}
      />
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>{min} {unit}</span>
        <span>{max} {unit}</span>
      </div>
      <Input
        id={id}
        type="number"
        min={min}
        max={max}
        step="1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        className="sr-only"
        data-testid={`input-${id}`}
      />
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
  "Other",
];

export function getStatusOptionsForCondition(condition: string): string[] {
  if (!condition) {
    return [
      "Not Applicable",
      "Controlled / Stable",
      "Full Remission",
      "Uncontrolled / Active / With Complications",
    ];
  }
  if (condition === "None") {
    return ["Controlled / Stable"];
  }
  if (condition === "Resolved Acute Hospitalization") {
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

export function getRecencyOptionsForCondition(condition: string, status: string): string[] {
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

function getRecencyCategoryForDate(date: string, options: string[]): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const year = Number(date.slice(0, 4));
  if (!Number.isInteger(year) || year > new Date().getFullYear()) return "";

  const yearsAgo = new Date().getFullYear() - year;
  if (yearsAgo < 2) {
    if (options.includes("<2 Years / Active")) return "<2 Years / Active";
    if (options.includes("Currently Active / <2 Years")) {
      return "Currently Active / <2 Years";
    }
    return "";
  }
  if (yearsAgo <= 5 && options.includes("2-5 Years")) return "2-5 Years";
  if (yearsAgo > 5 && options.includes(">5 Years")) return ">5 Years";
  return "";
}

function getRecencyDateBounds(options: string[]): { min: string; max: string } {
  const currentYear = new Date().getFullYear();
  const supportsUnderTwoYears =
    options.includes("<2 Years / Active") ||
    options.includes("Currently Active / <2 Years");
  const minYear = options.includes(">5 Years")
    ? 1900
    : options.includes("2-5 Years")
      ? currentYear - 5
      : currentYear - 1;
  const maxYear = supportsUnderTwoYears
    ? currentYear
    : options.includes("2-5 Years")
      ? currentYear - 2
      : currentYear - 6;

  const today = new Date();
  const maxDate =
    maxYear === currentYear
      ? `${currentYear}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`
      : `${maxYear}-12-31`;

  return { min: `${minYear}-01-01`, max: maxDate };
}

export default function HealthInfoStep({
  data,
  updateData,
  activeField,
  treatmentOrRemissionDate,
  setTreatmentOrRemissionDate,
  isCurrentlyTreated,
  setIsCurrentlyTreated,
}: HealthInfoStepProps) {
  const showField = (field: keyof ApplicationData) =>
    activeField === undefined || activeField === field;
  const isSmokingOrVaping =
    data.tobaccoOrVapeUse !== "" && data.tobaccoOrVapeUse !== "None";
  const isDrinkingAlcohol =
    data.alcoholUse !== "" && data.alcoholUse !== "None";

  const handleSmokingStatusChange = (isUsing: boolean) => {
    if (!isUsing) {
      updateData({
        tobaccoOrVapeUse: "None",
        tobaccoVapeTimesPerWeek: "0",
      });
      return;
    }

    const frequency = Number(data.tobaccoVapeTimesPerWeek);
    if (Number.isInteger(frequency) && frequency >= 1 && frequency <= 7) {
      updateData({
        tobaccoOrVapeUse:
          frequency <= 2 ? "Occasional / Light" : "Current Regular Smoker / Vaper",
      });
    } else {
      updateData({ tobaccoOrVapeUse: "Pending", tobaccoVapeTimesPerWeek: "" });
    }
  };

  const handleSmokingFrequencyChange = (value: string) => {
    const frequency = Number(value);
    updateData({
      tobaccoVapeTimesPerWeek: value,
      tobaccoOrVapeUse:
        value === ""
          ? "Pending"
          : frequency <= 2
            ? "Occasional / Light"
            : "Current Regular Smoker / Vaper",
    });
  };

  const handleAlcoholStatusChange = (isDrinking: boolean) => {
    updateData({ alcoholUse: isDrinking ? "Pending" : "None" });
  };

  const statusOptions = getStatusOptionsForCondition(data.primaryMedicalCondition);
  const recencyOptions = getRecencyOptionsForCondition(
    data.primaryMedicalCondition,
    data.conditionControlStatus,
  );

  const handleConditionChange = (primaryMedicalCondition: string) => {
    setTreatmentOrRemissionDate("");
    setIsCurrentlyTreated(false);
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
      otherMedicalCondition:
        primaryMedicalCondition === "Other" ? data.otherMedicalCondition : "",
      conditionControlStatus: nextStatus,
      yearsSinceTreatmentOrRemission: nextRecency,
      maintenanceMedication: nextMeds,
    });
  };

  const handleStatusChange = (conditionControlStatus: string) => {
    setTreatmentOrRemissionDate("");
    setIsCurrentlyTreated(false);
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

  const handleTreatmentDateChange = (date: string) => {
    setTreatmentOrRemissionDate(date);
    setIsCurrentlyTreated(false);
    updateData({
      yearsSinceTreatmentOrRemission: getRecencyCategoryForDate(
        date,
        recencyOptions,
      ),
    });
  };

  const handleCurrentlyTreatedChange = (currentlyTreated: boolean) => {
    setIsCurrentlyTreated(currentlyTreated);
    if (currentlyTreated) {
      setTreatmentOrRemissionDate("");
      updateData({ yearsSinceTreatmentOrRemission: "Currently Active / <2 Years" });
    } else {
      updateData({ yearsSinceTreatmentOrRemission: "" });
    }
  };

  const recencyDateBounds = getRecencyDateBounds(recencyOptions);

  return (
    <section className="space-y-6">
      {activeField === undefined && <div>
        <h2 className="text-lg font-semibold text-[#282621]">Health and lifestyle</h2>
        <p className="mt-1 text-sm text-[#77746e]">
          Share the details we need to assess your coverage.
        </p>
      </div>}

      <div className={`grid gap-4 ${activeField ? "" : "sm:grid-cols-2"}`}>
        {showField("heightCm") && (
          <MeasurementSliderField
            id="heightCm"
            label="Height"
            unit="cm"
            min={100}
            max={250}
            value={data.heightCm}
            onChange={(heightCm) => updateData({ heightCm })}
            screenReaderLabel={activeField !== undefined}
          />
        )}
        {showField("weightKg") && (
          <MeasurementSliderField
            id="weightKg"
            label="Weight"
            unit="kg"
            min={25}
            max={250}
            value={data.weightKg}
            onChange={(weightKg) => updateData({ weightKg })}
            screenReaderLabel={activeField !== undefined}
          />
        )}
        {showField("primaryMedicalCondition") && (
          <div className="space-y-4">
            <SelectField
              id="hasMedicalCondition"
              label="Have you been diagnosed with a medical condition?"
              value={
                data.primaryMedicalCondition === ""
                  ? ""
                  : data.primaryMedicalCondition === "None"
                    ? "No"
                    : "Yes"
              }
              options={["No", "Yes"]}
              onChange={(value) => {
                if (value === "No") {
                  handleConditionChange("None");
                } else {
                  handleConditionChange("Pending");
                }
              }}
              screenReaderLabel={activeField !== undefined}
              optionDescriptions={{
                No: "I do not have a known or diagnosed medical condition.",
                Yes: "A health professional has diagnosed a condition. I will select it below.",
              }}
            />
            {data.primaryMedicalCondition !== "" &&
              data.primaryMedicalCondition !== "None" && (
                <SelectField
                  id="primaryMedicalCondition"
                  label="Which condition were you diagnosed with?"
                  value={data.primaryMedicalCondition}
                  options={medicalConditions.filter(
                    (condition) => condition !== "None",
                  )}
                  onChange={handleConditionChange}
                  screenReaderLabel
                  helperText="Choose the closest match to a diagnosis from a health professional."
                />
              )}
          </div>
        )}
        {showField("otherMedicalCondition") &&
          data.primaryMedicalCondition === "Other" && (
              <div className="space-y-2">
                <Label
                  htmlFor="otherMedicalCondition"
                  className={activeField ? "sr-only" : ""}
                >
                  Medical condition *
                </Label>
                <Input
                  id="otherMedicalCondition"
                  type="text"
                  value={data.otherMedicalCondition}
                  onChange={(event) =>
                    updateData({ otherMedicalCondition: event.target.value })
                  }
                  placeholder="Enter the diagnosed condition"
                  maxLength={120}
                  pattern=".*\S.*"
                  title="Enter the name of the diagnosed condition."
                  required
                  autoComplete="off"
                  data-testid="input-other-medical-condition"
                />
                {activeField === undefined && (
                  <p className="text-sm text-muted-foreground">
                    Other conditions use a high-risk default until a condition-specific
                    underwriting rule is available.
                  </p>
                )}
              </div>
          )}
        {showField("conditionControlStatus") && <SelectField
          id="conditionControlStatus"
          label="Condition Control Status"
          value={data.conditionControlStatus}
          options={statusOptions}
          onChange={handleStatusChange}
          disabled={statusOptions.length === 1}
          screenReaderLabel={activeField !== undefined}
          optionLabels={{
            "Not Applicable": "My condition is not applicable",
            "Controlled / Stable": "My condition is controlled or stable",
            "Full Remission": "My condition is in full remission",
            "Uncontrolled / Active / With Complications":
              "My condition is active or has complications",
          }}
        />}
        {showField("maintenanceMedication") && <SelectField
          id="maintenanceMedication"
          label="Maintenance Medication"
          value={data.maintenanceMedication}
          options={["No", "Yes"]}
          onChange={(maintenanceMedication) =>
            updateData({
              maintenanceMedication: maintenanceMedication as ApplicationData["maintenanceMedication"],
            })
          }
          screenReaderLabel={activeField !== undefined}
          optionDescriptions={{
            No: "I do not take ongoing prescription medication.",
            Yes: "I take medication regularly for a continuing condition.",
          }}
        />}
        {showField("yearsSinceTreatmentOrRemission") &&
          recencyOptions.length > 1 && (
            <div className="space-y-4">
              <Label
                htmlFor="treatmentOrRemissionDate"
                className={activeField ? "sr-only" : ""}
              >
                Date of most recent treatment or remission *
              </Label>
              <Input
                id="treatmentOrRemissionDate"
                type="date"
                value={treatmentOrRemissionDate}
                min={recencyDateBounds.min}
                max={recencyDateBounds.max}
                required={!isCurrentlyTreated}
                disabled={isCurrentlyTreated}
                onChange={(event) => handleTreatmentDateChange(event.target.value)}
                className="h-14 border-0 bg-transparent px-2 shadow-none focus-visible:ring-0"
                data-testid="input-treatment-remission-date"
              />
              {recencyOptions.includes("Currently Active / <2 Years") && (
                <label
                  htmlFor="currentlyTreated"
                  className="flex cursor-pointer items-start gap-3 py-2"
                >
                  <input
                    id="currentlyTreated"
                    type="checkbox"
                    checked={isCurrentlyTreated}
                    onChange={(event) =>
                      handleCurrentlyTreatedChange(event.target.checked)
                    }
                    className="mt-1 h-5 w-5 shrink-0 accent-ust-gold"
                    data-testid="checkbox-currently-treated"
                  />
                  <span className="font-medium text-[#282621]">
                    My condition is currently being treated
                  </span>
                </label>
              )}
              <p className="text-sm text-muted-foreground">
                Only the year is used to assign the matching treatment period.
              </p>
            </div>
          )}
        {showField("prior1YrOutpatientConsults") && <NumberCounterField
          id="prior1YrOutpatientConsults"
          label="Outpatient consultations in the past year"
          value={data.prior1YrOutpatientConsults}
          min={0}
          max={8}
          onChange={(prior1YrOutpatientConsults) => updateData({ prior1YrOutpatientConsults })}
          helperText="Count visits with a doctor or other health professional. Choose 0 if you had none."
        />}
        {showField("prior2YrHospitalizations") && <NumberCounterField
          id="prior2YrHospitalizations"
          label="Hospitalizations in the past two years"
          value={data.prior2YrHospitalizations}
          min={0}
          max={3}
          onChange={(prior2YrHospitalizations) => updateData({ prior2YrHospitalizations })}
          helperText="Choose 0 if you have not been hospitalized during this period."
        />}
        {showField("tobaccoOrVapeUse") && (
          <div className="space-y-4">
            <SelectField
              id="tobaccoStatus"
              label="Do you smoke or vape?"
              value={
                data.tobaccoOrVapeUse === ""
                  ? ""
                  : isSmokingOrVaping
                    ? "Yes"
                    : "No"
              }
              options={["No", "Yes"]}
              onChange={(value) => handleSmokingStatusChange(value === "Yes")}
              screenReaderLabel={activeField !== undefined}
              optionDescriptions={{
                No: "I do not smoke or use vape products.",
                Yes: "I smoke or vape. I will tell you how often below.",
              }}
            />
            {isSmokingOrVaping && (
              <div className="py-5">
                <h3 className="mb-1 text-base font-semibold text-foreground">
                  How many times per week do you smoke or vape?
                </h3>
                <NumberCounterField
                  id="tobaccoVapeTimesPerWeek"
                  label="Smoking or vaping times per week"
                  value={data.tobaccoVapeTimesPerWeek}
                  min={1}
                  max={7}
                  onChange={handleSmokingFrequencyChange}
                  helperText="1–2 times a week is categorized as Occasional / Light; 3–7 as Current Regular Smoker / Vaper."
                />
              </div>
            )}
          </div>
        )}
        {showField("alcoholUse") && (
          <div className="space-y-4">
            <SelectField
              id="alcoholStatus"
              label="Do you drink alcohol?"
              value={
                data.alcoholUse === ""
                  ? ""
                  : isDrinkingAlcohol
                    ? "Yes"
                    : "No"
              }
              options={["No", "Yes"]}
              onChange={(value) => handleAlcoholStatusChange(value === "Yes")}
              screenReaderLabel={activeField !== undefined}
              optionDescriptions={{
                No: "I do not drink alcohol.",
                Yes: "I drink alcohol. Choose the closest pattern below.",
              }}
            />
            {isDrinkingAlcohol && (
              <SelectField
                id="alcoholUse"
                label="Which best describes your drinking?"
                value={data.alcoholUse}
                options={["Occasional / Social", "Regular / Heavy"]}
                onChange={(alcoholUse) => updateData({ alcoholUse })}
                screenReaderLabel
                optionDescriptions={{
                  "Occasional / Social": "I drink occasionally, usually at social events.",
                  "Regular / Heavy": "I drink regularly or often consume larger amounts.",
                }}
              />
            )}
          </div>
        )}
        {showField("nonPrescribedNarcoticsUse") && <SelectField
          id="nonPrescribedNarcoticsUse"
          label="Non-Prescribed Narcotics Use"
          value={data.nonPrescribedNarcoticsUse}
          options={["No", "Yes"]}
          onChange={(nonPrescribedNarcoticsUse) =>
            updateData({
              nonPrescribedNarcoticsUse: nonPrescribedNarcoticsUse as ApplicationData["nonPrescribedNarcoticsUse"],
            })
          }
          screenReaderLabel={activeField !== undefined}
          optionDescriptions={{
            No: "I have not used narcotics without a prescription.",
            Yes: "I have used narcotics that were not prescribed to me.",
          }}
        />}
      </div>

    </section>
  );
}
