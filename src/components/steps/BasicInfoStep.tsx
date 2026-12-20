"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ApplicationData } from "../ApplicationModal";

interface BasicInfoStepProps {
  data: ApplicationData;
  updateData: (data: Partial<ApplicationData>) => void;
  activeField?: keyof ApplicationData;
}

function ChoiceTiles({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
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
              className="peer sr-only"
            />
            <span className="flex min-h-14 items-center px-2 py-3 text-base font-medium text-foreground transition-colors peer-checked:font-semibold peer-checked:text-tiger-brown peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ust-gold">
              {option}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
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
  activeField,
}: BasicInfoStepProps) {
  const availableYearLevels = getYearLevelsForCollege(data.collegeFaculty);
  const isMinor = data.age !== "" && Number(data.age) < 18;
  const showField = (field: keyof ApplicationData) =>
    activeField === undefined || activeField === field;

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

  return (
    <section className="space-y-6">
      {activeField === undefined && (
        <div>
        <h2 className="text-lg font-semibold text-[#282621]">Student details</h2>
        <p className="mt-1 text-sm text-[#77746e]">
          Tell us about your studies and basic profile.
        </p>
        </div>
      )}

      <div className={`grid gap-4 ${activeField ? "" : "sm:grid-cols-2"}`}>
        {showField("firstName") && (
          <div className="space-y-2">
            <Label htmlFor="firstName" className={activeField ? "sr-only" : ""}>
              First name *
            </Label>
            <Input
              id="firstName"
              type="text"
              autoComplete="given-name"
              maxLength={80}
              pattern=".*\S.*"
              value={data.firstName}
              onChange={(event) => updateData({ firstName: event.target.value })}
              required
              className="h-14 text-lg focus-visible:ring-ust-gold"
              data-testid="input-first-name"
            />
          </div>
        )}

        {showField("lastName") && (
          <div className="space-y-2">
            <Label htmlFor="lastName" className={activeField ? "sr-only" : ""}>
              Last name *
            </Label>
            <Input
              id="lastName"
              type="text"
              autoComplete="family-name"
              maxLength={80}
              pattern=".*\S.*"
              value={data.lastName}
              onChange={(event) => updateData({ lastName: event.target.value })}
              required
              className="h-14 text-lg focus-visible:ring-ust-gold"
              data-testid="input-last-name"
            />
          </div>
        )}

        {showField("middleInitial") && (
          <div className="space-y-2">
            <Label htmlFor="middleInitial" className={activeField ? "sr-only" : ""}>
              Middle initial (optional)
            </Label>
            <Input
              id="middleInitial"
              type="text"
              autoComplete="additional-name"
              autoCapitalize="characters"
              maxLength={1}
              value={data.middleInitial}
              onChange={(event) =>
                updateData({ middleInitial: event.target.value.toUpperCase() })
              }
              className="h-14 text-lg focus-visible:ring-ust-gold"
              data-testid="input-middle-initial"
            />
          </div>
        )}

        {showField("studentNumber") && (
          <div className="space-y-2">
            <Label htmlFor="studentNumber" className={activeField ? "sr-only" : ""}>
              Student number *
            </Label>
            <Input
              id="studentNumber"
              type="text"
              autoComplete="off"
              maxLength={32}
              pattern=".*\S.*"
              value={data.studentNumber}
              onChange={(event) =>
                updateData({ studentNumber: event.target.value.trimStart() })
              }
              required
              className="h-14 text-lg focus-visible:ring-ust-gold"
              data-testid="input-student-number"
            />
          </div>
        )}

        {showField("collegeFaculty") && <div className="space-y-2">
          <Label htmlFor="collegeFaculty" className={activeField ? "sr-only" : ""}>
            College / Faculty *
          </Label>
          <select
            id="collegeFaculty"
            value={data.collegeFaculty}
            onChange={(event) => handleCollegeChange(event.target.value)}
            required
            data-testid="select-college"
            className="min-h-14 w-full border-0 bg-transparent px-2 py-3 text-base shadow-none focus:outline-none focus:ring-2 focus:ring-ust-gold"
          >
            <option value="">Select a college or faculty</option>
            {collegeFaculties.map((college) => (
              <option key={college} value={college}>
                {college}
              </option>
            ))}
          </select>
        </div>}

        {showField("yearLevel") && <div className="space-y-2">
          {activeField ? (
            <ChoiceTiles
              id="yearLevel"
              label="Year Level"
              value={data.yearLevel}
              options={availableYearLevels}
              onChange={(yearLevel) => updateData({ yearLevel })}
            />
          ) : (
            <>
              <Label htmlFor="yearLevel">Year Level *</Label>
              <select
                id="yearLevel"
                value={data.yearLevel}
                onChange={(event) => updateData({ yearLevel: event.target.value })}
                required
                data-testid="select-year-level"
                className="min-h-14 w-full border-0 bg-transparent px-2 py-3 text-base shadow-none focus:outline-none focus:ring-2 focus:ring-ust-gold"
              >
                <option value="">Select year level</option>
                {availableYearLevels.map((yearLevel) => (
                  <option key={yearLevel} value={yearLevel}>
                    {yearLevel}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>}

        {showField("age") && <div className="space-y-2">
          {activeField ? (
            <div className="space-y-4 py-5">
              <output className="block text-center text-4xl font-semibold tabular-nums text-tiger-brown" aria-live="polite">
                {data.age || "Choose"}
              </output>
              <input
                id="age-slider"
                type="range"
                min="16"
                max="25"
                step="1"
                value={data.age || "16"}
                onChange={(event) => handleAgeChange(event.target.value)}
                onPointerUp={(event) => {
                  if (!data.age) handleAgeChange(event.currentTarget.value);
                }}
                onKeyUp={(event) => {
                  if (!data.age) handleAgeChange(event.currentTarget.value);
                }}
                aria-label="Age"
                aria-valuetext={data.age ? `${data.age} years old` : "Choose your age"}
                className="h-3 w-full cursor-pointer accent-ust-gold"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>16 years</span>
                <span>25 years</span>
              </div>
              <Label htmlFor="age" className="sr-only">
                Age
              </Label>
              <Input
                id="age"
                type="number"
                min="16"
                max="25"
                step="1"
                value={data.age}
                onChange={(event) => handleAgeChange(event.target.value)}
                required
                className="sr-only"
                data-testid="input-age"
              />
              <p className="text-center text-xs text-muted-foreground">
                This plan is available to students aged 16–25.
              </p>
            </div>
          ) : (
            <>
              <Label htmlFor="age">Age *</Label>
              <Input
                id="age"
                type="number"
                min="16"
                max="25"
                step="1"
                placeholder="e.g. 19"
                value={data.age}
                onChange={(event) => handleAgeChange(event.target.value)}
                required
                className="h-14 text-lg focus-visible:ring-ust-gold"
                data-testid="input-age"
              />
              <p className="text-xs text-muted-foreground">
                Standard student eligibility covers ages 16–25.
              </p>
            </>
          )}
        </div>}

        {showField("sex") && <div className="space-y-2">
          {activeField ? (
            <ChoiceTiles
              id="sex"
              label="Sex"
              value={data.sex}
              options={["Female", "Male"]}
              onChange={(sex) =>
                updateData({ sex: sex as ApplicationData["sex"] })
              }
            />
          ) : (
            <>
              <Label htmlFor="sex">Sex *</Label>
              <select
                id="sex"
                value={data.sex}
                onChange={(event) =>
                  updateData({ sex: event.target.value as ApplicationData["sex"] })
                }
                required
                data-testid="select-sex"
                className="min-h-14 w-full border-0 bg-transparent px-2 py-3 text-base shadow-none focus:outline-none focus:ring-2 focus:ring-ust-gold"
              >
                <option value="">Select sex</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </>
          )}
        </div>}
      </div>

      {(showField("under18GuardianConsent") || showField("dpaConsent")) && (
        <div className="space-y-6 pt-5">
          {activeField === undefined && (
            <h3 className="text-lg font-semibold text-[#282621]">
              Consent and privacy
            </h3>
          )}

          {isMinor && showField("under18GuardianConsent") && (
            <section className="space-y-3 border-l-4 border-ust-gold pl-4">
              <h3 className="font-semibold text-[#282621]">
                Parent or legal guardian consent
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Since you are under 18, a parent or legal guardian must review
                this application and agree to your enrollment and health
                assessment.
              </p>
              <label
                htmlFor="under18GuardianConsent"
                className="flex cursor-pointer items-start gap-3 py-2"
              >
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
                  className="mt-1 h-5 w-5 shrink-0 accent-ust-gold"
                />
                <span className="text-sm font-medium leading-relaxed text-[#282621]">
                  I confirm that my parent or legal guardian has reviewed this
                  application and consents to my enrollment and health assessment.
                </span>
              </label>
            </section>
          )}

          {showField("dpaConsent") && (
            <section className="space-y-4">
              <h3 className="font-semibold text-[#282621]">
                How we use your information
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                We use your information to review your application and determine
                your premium. This includes:
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                This includes your name and student number, enrollment details,
                height and weight, health and lifestyle answers, and automated
                underwriting and risk-tier scoring to support the assessment.
              </p>
              <label
                htmlFor="dpaConsent"
                className="flex cursor-pointer items-start gap-3 py-4"
              >
                <input
                  id="dpaConsent"
                  type="checkbox"
                  checked={data.dpaConsent === "Yes"}
                  onChange={(event) =>
                    updateData({ dpaConsent: event.target.checked ? "Yes" : "Pending" })
                  }
                  required
                  data-testid="checkbox-dpa-consent"
                  className="mt-1 h-5 w-5 shrink-0 accent-ust-gold"
                />
                <span className="space-y-1">
                  <span className="block font-semibold text-[#282621]">
                    I consent to the use of my information for this application.
                  </span>
                  <span className="block text-sm leading-relaxed text-muted-foreground">
                    Required to assess eligibility and calculate my premium under
                    the Data Privacy Act (RA 10173).
                  </span>
                </span>
              </label>
            </section>
          )}
        </div>
      )}

    </section>
  );
}
