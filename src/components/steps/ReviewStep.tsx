"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileCheck, Heart, Shield, User } from "lucide-react";
import type { ApplicationData } from "../ApplicationModal";

interface ReviewStepProps {
  data: ApplicationData;
  onNext: () => void;
  onBack: () => void;
  isSubmitting: boolean;
}

function ReviewField({
  label,
  value,
  testId,
}: {
  label: string;
  value: string;
  testId?: string;
}) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className="font-medium" data-testid={testId}>
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default function ReviewStep({
  data,
  onNext,
  onBack,
  isSubmitting,
}: ReviewStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-2">Review Your Application</h3>
        <p className="text-muted-foreground">
          Review your application details and consents before continuing to underwriting evaluation.
        </p>
      </div>

      <div className="space-y-4">
        <Card>
          <CardContent className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <h4 className="font-semibold text-primary">Student &amp; Academic Profile</h4>
            </div>
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <ReviewField label="First name" value={data.firstName} />
              <ReviewField label="Last name" value={data.lastName} />
              <ReviewField label="Middle initial" value={data.middleInitial} />
              <ReviewField label="Student number" value={data.studentNumber} />
              <ReviewField label="College / Faculty" value={data.collegeFaculty} testId="review-college" />
              <ReviewField label="Year Level" value={data.yearLevel} testId="review-year-level" />
              <ReviewField label="Age" value={data.age} testId="review-age" />
              <ReviewField label="Sex" value={data.sex} testId="review-sex" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-primary" />
              <h4 className="font-semibold text-primary">RA 10173 &amp; Guardian Consents</h4>
            </div>
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <ReviewField
                label="Under-18 Guardian Consent"
                value={data.under18GuardianConsent}
              />
              <ReviewField
                label="DPA Automated Scoring Consent"
                value={data.dpaConsent}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              <h4 className="font-semibold text-primary">Health &amp; Lifestyle Information</h4>
            </div>
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <ReviewField label="Height (cm)" value={data.heightCm} />
              <ReviewField label="Weight (kg)" value={data.weightKg} />
              <ReviewField label="Biometric Source" value={data.biometricSource} />
              <ReviewField
                label="Primary Medical Condition"
                value={data.primaryMedicalCondition}
              />
              {data.primaryMedicalCondition === "Other" && (
                <ReviewField
                  label="Other medical condition"
                  value={data.otherMedicalCondition}
                />
              )}
              <ReviewField
                label="Condition Control Status"
                value={data.conditionControlStatus}
              />
              <ReviewField
                label="Maintenance Medication"
                value={data.maintenanceMedication}
              />
              <ReviewField
                label="Years Since Treatment or Remission"
                value={data.yearsSinceTreatmentOrRemission}
              />
              <ReviewField
                label="Prior 1-Year Outpatient Consults"
                value={data.prior1YrOutpatientConsults}
              />
              <ReviewField
                label="Prior 2-Year Hospitalizations"
                value={data.prior2YrHospitalizations}
              />
              <ReviewField label="Tobacco or Vape Use" value={data.tobaccoOrVapeUse} />
              <ReviewField label="Alcohol Use" value={data.alcoholUse} />
              <ReviewField
                label="Non-Prescribed Narcotics Use"
                value={data.nonPrescribedNarcoticsUse}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <h4 className="font-semibold text-primary">Coverage, Activities &amp; Benefits</h4>
            </div>
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <ReviewField
                label="Extreme Hobby Participation"
                value={data.extremeHobbyParticipation}
              />
              <ReviewField
                label="Hazardous Hobby Rider Requested"
                value={data.hazardousHobbyRiderRequested}
              />
              <ReviewField
                label="Academic Placement Type"
                value={data.academicPlacementType}
              />
              <ReviewField
                label="Varsity or Contact Sport"
                value={data.varsityOrContactSport}
              />
              <ReviewField
                label="Active PhilHealth Konsulta"
                value={data.philHealthKonsultaActive}
              />
              <ReviewField label="Parent HMO Dependent" value={data.parentHmoDependent} />
              <ReviewField label="Selected Plan Tier" value={data.selectedPlanTier} />
              <ReviewField label="Policy Term" value={data.policyTerm} />
              <ReviewField
                label="Maternity Rider Requested"
                value={data.maternityRiderRequested}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-md bg-muted p-4">
        <p className="text-sm text-muted-foreground">
          Please review your information carefully. Submitting will evaluate your eligibility
          and take you to account creation to save your policy.
        </p>
      </div>

      <div className="flex justify-between gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isSubmitting}
          data-testid="button-back"
        >
          Back
        </Button>
        <Button
          type="button"
          onClick={onNext}
          disabled={isSubmitting}
          data-testid="button-next"
        >
          Next
        </Button>
      </div>
    </div>
  );
}
