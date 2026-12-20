"use client";

import { Label } from "@/components/ui/label";
import type { ApplicationData } from "../ApplicationModal";

interface CoverageInfoStepProps {
  data: ApplicationData;
  updateData: (data: Partial<ApplicationData>) => void;
  activeField?: keyof ApplicationData;
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
  helperText?: string;
  screenReaderLabel?: boolean;
  optionDescriptions?: Record<string, string>;
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  disabled = false,
  helperText,
  screenReaderLabel = false,
  optionDescriptions,
}: SelectFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className={screenReaderLabel ? "sr-only" : ""}>
        {label} *
      </Label>
      {screenReaderLabel && optionDescriptions ? (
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
                  <span className="font-medium text-foreground">{option}</span>
                  <span className="mt-1 text-sm leading-snug text-muted-foreground">
                    {optionDescriptions[option]}
                  </span>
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
          className="min-h-14 w-full border-0 bg-transparent px-2 py-3 text-base shadow-none focus:outline-none focus:ring-2 focus:ring-ust-gold disabled:cursor-not-allowed disabled:opacity-60"
        >
          <option value="">Select an option</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}
      {helperText && (
        <p className="text-sm text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}

export default function CoverageInfoStep({
  data,
  updateData,
  activeField,
}: CoverageInfoStepProps) {
  const hasExtremeHobby =
    Boolean(data.extremeHobbyParticipation) &&
    data.extremeHobbyParticipation !== "None";
  const hobbyRiderOptions = hasExtremeHobby ? ["No", "Yes"] : ["N/A"];

  const numericAge = Number(data.age);
  const isMaternityEligible =
    data.sex === "Female" && Number.isFinite(numericAge) && numericAge >= 18;
  const maternityOptions = isMaternityEligible ? ["No", "Yes"] : ["N/A"];
  const showField = (field: keyof ApplicationData) =>
    activeField === undefined || activeField === field;

  const handleExtremeHobbyChange = (extremeHobbyParticipation: string) => {
    const nextHobbyRider =
      extremeHobbyParticipation === "None"
        ? "N/A"
        : data.hazardousHobbyRiderRequested === "N/A"
          ? ""
          : data.hazardousHobbyRiderRequested;
    updateData({
      extremeHobbyParticipation,
      hazardousHobbyRiderRequested: nextHobbyRider,
    });
  };

  return (
    <section className="space-y-6">
      {activeField === undefined && <div>
        <h2 className="text-lg font-semibold text-[#282621]">Coverage and benefits</h2>
        <p className="mt-1 text-sm text-[#77746e]">
          Choose your plan and tell us about your activities.
        </p>
      </div>}

      <div className={`grid gap-4 ${activeField ? "" : "sm:grid-cols-2"}`}>
        {showField("extremeHobbyParticipation") && (
          <div className="space-y-4">
            <SelectField
              id="hasExtremeHobby"
              label="Do you take part in extreme hobbies?"
              value={
                data.extremeHobbyParticipation === ""
                  ? ""
                  : hasExtremeHobby
                    ? "Yes"
                    : "No"
              }
              options={["No", "Yes"]}
              onChange={(value) =>
                handleExtremeHobbyChange(value === "Yes" ? "Pending" : "None")
              }
              screenReaderLabel={activeField !== undefined}
              optionDescriptions={{
                No: "I do not take part in the listed activities.",
                Yes: "I take part in one of these activities. I will choose it below.",
              }}
            />
            {hasExtremeHobby && (
              <SelectField
                id="extremeHobbyParticipation"
                label="Which activity do you take part in?"
                value={data.extremeHobbyParticipation}
                options={[
                  "Mountaineering / Rock Climbing",
                  "Scuba Diving / Watersports",
                  "Motorsports / BMX",
                  "Paragliding / Bungee / Parkour",
                ]}
                onChange={handleExtremeHobbyChange}
                screenReaderLabel
                helperText="Choose the activity that best describes your participation."
              />
            )}
          </div>
        )}
        {showField("hazardousHobbyRiderRequested") && <SelectField
          id="hazardousHobbyRiderRequested"
          label="Hazardous Hobby Rider Requested"
          value={
            !data.extremeHobbyParticipation || data.extremeHobbyParticipation === "None"
              ? "N/A"
              : data.hazardousHobbyRiderRequested
          }
          options={hobbyRiderOptions}
          onChange={(hazardousHobbyRiderRequested) =>
            updateData({ hazardousHobbyRiderRequested })
          }
          disabled={!hasExtremeHobby}
          helperText={
            hasExtremeHobby
              ? "Optional ₱450/yr rider for extreme hobby injuries."
              : "Not applicable when no extreme hobby is selected."
          }
          screenReaderLabel={activeField !== undefined}
          optionDescriptions={{
            No: "I do not want to add the optional rider.",
            Yes: "Add the rider for eligible injuries related to my selected hobby.",
          }}
        />}
        {showField("academicPlacementType") && <SelectField
          id="academicPlacementType"
          label="Academic Placement Type"
          value={data.academicPlacementType}
          options={[
            "Classroom",
            "Laboratory",
            "Clinical / Hospital Duty",
            "Manufacturing",
            "Field Work / Site OJT",
          ]}
          onChange={(academicPlacementType) => updateData({ academicPlacementType })}
          screenReaderLabel={activeField !== undefined}
          helperText="Choose the setting where you complete most of your academic or practical work."
        />}
        {showField("varsityOrContactSport") && <SelectField
          id="varsityOrContactSport"
          label="Varsity or Contact Sport"
          value={data.varsityOrContactSport}
          options={[
            "None / Recreational",
            "Low-Impact Sport",
            "Moderate-Impact Sport",
            "High-Contact Sport",
          ]}
          onChange={(varsityOrContactSport) => updateData({ varsityOrContactSport })}
          screenReaderLabel={activeField !== undefined}
          optionDescriptions={{
            "None / Recreational": "Casual activity without organized competition or contact.",
            "Low-Impact Sport": "Activities with limited physical contact and lower injury exposure.",
            "Moderate-Impact Sport": "Regular competitive activity with some contact or impact.",
            "High-Contact Sport": "Sports involving frequent or forceful physical contact.",
          }}
        />}
        {showField("philHealthKonsultaActive") && <SelectField
          id="philHealthKonsultaActive"
          label="Active PhilHealth Konsulta"
          value={data.philHealthKonsultaActive}
          options={["Yes", "No"]}
          onChange={(philHealthKonsultaActive) =>
            updateData({
              philHealthKonsultaActive: philHealthKonsultaActive as ApplicationData["philHealthKonsultaActive"],
            })
          }
          helperText="Provides a 12% Coordination of Benefits discount."
          screenReaderLabel={activeField !== undefined}
          optionDescriptions={{
            Yes: "I have an active PhilHealth Konsulta registration.",
            No: "I do not currently have active PhilHealth Konsulta coverage.",
          }}
        />}
        {showField("parentHmoDependent") && <SelectField
          id="parentHmoDependent"
          label="Parent HMO Dependent"
          value={data.parentHmoDependent}
          options={["Yes", "No"]}
          onChange={(parentHmoDependent) =>
            updateData({
              parentHmoDependent: parentHmoDependent as ApplicationData["parentHmoDependent"],
            })
          }
          helperText="Provides a 25% Coordination of Benefits discount (35% cap if paired with PhilHealth)."
          screenReaderLabel={activeField !== undefined}
          optionDescriptions={{
            Yes: "I am covered as a dependent on a parent's HMO plan.",
            No: "I am not covered as a dependent on a parent's HMO plan.",
          }}
        />}
        {showField("selectedPlanTier") && <SelectField
          id="selectedPlanTier"
          label="Selected Plan Tier"
          value={data.selectedPlanTier}
          options={["Basic", "Standard", "Plus"]}
          onChange={(selectedPlanTier) => updateData({ selectedPlanTier })}
          helperText="Actuarial Value: Basic 70%, Standard 80%, Plus 85%."
          screenReaderLabel={activeField !== undefined}
          optionDescriptions={{
            Basic: "Essential coverage with a 70% actuarial value.",
            Standard: "Balanced coverage with an 80% actuarial value.",
            Plus: "Enhanced coverage with an 85% actuarial value.",
          }}
        />}
        {showField("policyTerm") && <SelectField
          id="policyTerm"
          label="Policy Term"
          value={data.policyTerm}
          options={["1 Semester", "Annual"]}
          onChange={(policyTerm) => updateData({ policyTerm })}
          screenReaderLabel={activeField !== undefined}
          optionDescriptions={{
            "1 Semester": "Coverage for one semester (6 months).",
            Annual: "Coverage for a full year (12 months).",
          }}
        />}
        {showField("maternityRiderRequested") && <SelectField
          id="maternityRiderRequested"
          label="Maternity Rider Requested"
          value={isMaternityEligible ? data.maternityRiderRequested : "N/A"}
          options={maternityOptions}
          onChange={(maternityRiderRequested) =>
            updateData({ maternityRiderRequested })
          }
          disabled={!isMaternityEligible}
          helperText={
            isMaternityEligible
              ? "Optional ₱450/yr maternity rider."
              : "Available for female applicants aged 18 and above."
          }
          screenReaderLabel={activeField !== undefined}
          optionDescriptions={{
            No: "I do not want to add the optional maternity rider.",
            Yes: "Add maternity coverage to my eligible plan.",
          }}
        />}
      </div>

    </section>
  );
}
