"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ApplicationData } from "../ApplicationModal";

interface BasicInfoStepProps {
  data: ApplicationData;
  updateData: (data: Partial<ApplicationData>) => void;
  onNext: () => void;
  onBack: () => void;
}

const collegeFaculties = [
  "College of Accountancy",
  "College of Architecture",
  "College of Commerce and Business Administration",
  "College of Education",
  "College of Fine Arts and Design",
  "College of Information and Computing Sciences",
  "College of Nursing",
  "College of Rehabilitation Sciences",
  "College of Science",
  "College of Tourism and Hospitality Management",
  "Conservatory of Music",
  "Faculty of Arts and Letters",
  "Faculty of Engineering",
  "Faculty of Medicine and Surgery",
  "Faculty of Pharmacy",
  "Institute of Physical Education and Athletics",
  "Senior High School",
];

function getYearLevelsForCollege(collegeFaculty: string): string[] {
  if (collegeFaculty === "Senior High School") {
    return ["SHS Grade 11", "SHS Grade 12"];
  }
  if (collegeFaculty === "Faculty of Medicine and Surgery") {
    return ["1st Year", "2nd Year"];
  }
  if (
    collegeFaculty === "College of Architecture" ||
    collegeFaculty === "Faculty of Pharmacy"
  ) {
    return ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"];
  }
  if (!collegeFaculty) {
    return [
      "1st Year",
      "2nd Year",
      "3rd Year",
      "4th Year",
      "5th Year",
      "SHS Grade 11",
      "SHS Grade 12",
    ];
  }
  return ["1st Year", "2nd Year", "3rd Year", "4th Year"];
}

export default function BasicInfoStep({
  data,
  updateData,
  onNext,
  onBack,
}: BasicInfoStepProps) {
  const availableYearLevels = getYearLevelsForCollege(data.collegeFaculty);
  const isMinor = data.age !== "" && Number(data.age) < 18;
  const isValid =
    Boolean(
      data.collegeFaculty &&
        data.yearLevel &&
        data.age &&
        data.sex &&
        data.dpaConsent === "Yes",
    ) &&
    (!isMinor || data.under18GuardianConsent === "Yes");

  const handleCollegeChange = (collegeFaculty: string) => {
    const validYears = getYearLevelsForCollege(collegeFaculty);
    const nextYearLevel = validYears.includes(data.yearLevel) ? data.yearLevel : "";
    updateData({ collegeFaculty, yearLevel: nextYearLevel });
  };

  const handleAgeChange = (age: string) => {
    const numericAge = Number(age);
    const under18GuardianConsent =
      age !== "" && Number.isFinite(numericAge) && numericAge < 18
        ? data.under18GuardianConsent === "Not Applicable"
          ? "Pending"
          : data.under18GuardianConsent
        : "Not Applicable";
    updateData({ age, under18GuardianConsent });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValid) return;
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-2">Student &amp; Demographic Information</h3>
        <p className="text-muted-foreground">
          Provide your academic unit, year level, age, sex, and required consents.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="collegeFaculty">College / Faculty *</Label>
          <select
            id="collegeFaculty"
            value={data.collegeFaculty}
            onChange={(event) => handleCollegeChange(event.target.value)}
            required
            data-testid="select-college"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Select a college or faculty</option>
            {collegeFaculties.map((college) => (
              <option key={college} value={college}>
                {college}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="yearLevel">Year Level *</Label>
          <select
            id="yearLevel"
            value={data.yearLevel}
            onChange={(event) => updateData({ yearLevel: event.target.value })}
            required
            data-testid="select-year-level"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Select year level</option>
            {availableYearLevels.map((yearLevel) => (
              <option key={yearLevel} value={yearLevel}>
                {yearLevel}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="age">Age *</Label>
          <Input
            id="age"
            type="number"
            min="1"
            max="120"
            step="1"
            placeholder="e.g. 19"
            value={data.age}
            onChange={(event) => handleAgeChange(event.target.value)}
            required
            data-testid="input-age"
          />
          <p className="text-xs text-muted-foreground">
            Standard student eligibility covers ages 16–25.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sex">Sex *</Label>
          <select
            id="sex"
            value={data.sex}
            onChange={(event) =>
              updateData({ sex: event.target.value as ApplicationData["sex"] })
            }
            required
            data-testid="select-sex"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Select sex</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
          </select>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <h4 className="text-sm font-semibold text-foreground">
          Compliance &amp; Data Privacy Consents
        </h4>

        {isMinor && (
          <div className="space-y-2 rounded-md border border-amber-200 bg-amber-50/60 p-4">
            <div className="flex items-start gap-3">
              <input
                id="under18GuardianConsent"
                type="checkbox"
                checked={data.under18GuardianConsent === "Yes"}
                onChange={(event) =>
                  updateData({
                    under18GuardianConsent: event.target.checked ? "Yes" : "Pending",
                  })
                }
                required
                data-testid="checkbox-guardian-consent"
                className="mt-1"
              />
              <div className="space-y-1">
                <Label htmlFor="under18GuardianConsent">
                  Under-18 Parent / Legal Guardian Consent *
                </Label>
                <p className="text-sm text-muted-foreground">
                  I confirm that my parent or legal guardian has reviewed this student
                  health insurance application and consents to my enrollment and medical
                  risk assessment. Required for applicants under 18.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2 rounded-md border p-4">
          <div className="flex items-start gap-3">
            <input
              id="dpaConsent"
              type="checkbox"
              checked={data.dpaConsent === "Yes"}
              onChange={(event) =>
                updateData({ dpaConsent: event.target.checked ? "Yes" : "Pending" })
              }
              required
              data-testid="checkbox-dpa-consent"
              className="mt-1"
            />
            <div className="space-y-1">
              <Label htmlFor="dpaConsent">
                Data Privacy Act (RA 10173) &amp; Automated Scoring Consent *
              </Label>
              <p className="text-sm text-muted-foreground">
                I consent to the processing of my student, biometric, and medical
                information—including automated underwriting and risk-tier scoring—to
                evaluate eligibility and calculate my insurance premium.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onBack} data-testid="button-back">
          Back
        </Button>
        <Button type="submit" disabled={!isValid} data-testid="button-next">
          Next
        </Button>
      </div>
    </form>
  );
}
