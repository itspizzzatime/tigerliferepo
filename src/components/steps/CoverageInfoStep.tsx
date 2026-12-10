"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { ApplicationData } from "../ApplicationModal";

interface CoverageInfoStepProps {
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
  helperText?: string;
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  disabled = false,
  helperText,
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
      {helperText && (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}

export default function CoverageInfoStep({
  data,
  updateData,
  onNext,
  onBack,
}: CoverageInfoStepProps) {
  const hasExtremeHobby =
    Boolean(data.extremeHobbyParticipation) &&
    data.extremeHobbyParticipation !== "None";
  const hobbyRiderOptions = hasExtremeHobby ? ["No", "Yes"] : ["N/A"];

  const numericAge = Number(data.age);
  const isMaternityEligible =
    data.sex === "Female" && Number.isFinite(numericAge) && numericAge >= 18;
  const maternityOptions = isMaternityEligible ? ["No", "Yes"] : ["N/A"];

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

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-2">Coverage, Activities &amp; Benefits</h3>
        <p className="text-muted-foreground">
          Select your academic placement, sports &amp; hobby exposures, coordination of benefits, and plan tier.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          id="extremeHobbyParticipation"
          label="Extreme Hobby Participation"
          value={data.extremeHobbyParticipation}
          options={[
            "None",
            "Mountaineering / Rock Climbing",
            "Scuba Diving / Watersports",
            "Motorsports / BMX",
            "Paragliding / Bungee / Parkour",
          ]}
          onChange={handleExtremeHobbyChange}
        />
        <SelectField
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
        />
        <SelectField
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
        />
        <SelectField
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
        />
        <SelectField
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
        />
        <SelectField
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
        />
        <SelectField
          id="selectedPlanTier"
          label="Selected Plan Tier"
          value={data.selectedPlanTier}
          options={["Basic", "Standard", "Plus"]}
          onChange={(selectedPlanTier) => updateData({ selectedPlanTier })}
          helperText="Actuarial Value: Basic 70%, Standard 80%, Plus 85%."
        />
        <SelectField
          id="policyTerm"
          label="Policy Term"
          value={data.policyTerm}
          options={["1 Semester", "Annual"]}
          onChange={(policyTerm) => updateData({ policyTerm })}
        />
        <SelectField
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
