"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import InsuranceInfoStep from "./steps/InsuranceInfoStep";
import BasicInfoStep from "./steps/BasicInfoStep";
import HealthInfoStep from "./steps/HealthInfoStep";
import CoverageInfoStep from "./steps/CoverageInfoStep";
import DeclinePage from "./steps/DeclinePage";
import { checkEligibility } from "./steps/utils/eligibility";
import { saveApplication } from "@/app/actions";
import { useAuth } from "@/hooks/useAuth";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface ApplicationModalProps {
  open: boolean;
  onClose: () => void;
  onResultReady?: (status: "approved" | "declined", data: ApplicationData) => void;
}

export interface ApplicationData {
  // Basic & Academic Information (df_raw)
  collegeFaculty: string;
  yearLevel: string;
  age: string;
  sex: "Female" | "Male" | "";

  // Compliance Consents (df_admin / RA 10173)
  under18GuardianConsent: "Yes" | "Pending" | "No" | "Not Applicable";
  dpaConsent: "Yes" | "Pending" | "No";

  // Health & Lifestyle Information (df_raw)
  heightCm: string;
  weightKg: string;
  biometricSource: string;
  primaryMedicalCondition: string;
  conditionControlStatus: string;
  maintenanceMedication: "Yes" | "No" | "";
  yearsSinceTreatmentOrRemission: string;
  prior1YrOutpatientConsults: string;
  prior2YrHospitalizations: string;
  tobaccoOrVapeUse: string;
  alcoholUse: string;
  nonPrescribedNarcoticsUse: "Yes" | "No" | "";

  // Coverage, Activities & Plan Selection (df_raw)
  extremeHobbyParticipation: string;
  hazardousHobbyRiderRequested: string;
  academicPlacementType: string;
  varsityOrContactSport: string;
  philHealthKonsultaActive: "Yes" | "No" | "";
  parentHmoDependent: "Yes" | "No" | "";
  selectedPlanTier: string;
  policyTerm: string;
  maternityRiderRequested: string;
}

const initialData: ApplicationData = {
  collegeFaculty: "",
  yearLevel: "",
  age: "",
  sex: "",
  under18GuardianConsent: "Not Applicable",
  dpaConsent: "Pending",
  heightCm: "",
  weightKg: "",
  biometricSource: "",
  primaryMedicalCondition: "",
  conditionControlStatus: "",
  maintenanceMedication: "",
  yearsSinceTreatmentOrRemission: "",
  prior1YrOutpatientConsults: "",
  prior2YrHospitalizations: "",
  tobaccoOrVapeUse: "",
  alcoholUse: "",
  nonPrescribedNarcoticsUse: "",
  extremeHobbyParticipation: "",
  hazardousHobbyRiderRequested: "",
  academicPlacementType: "",
  varsityOrContactSport: "",
  philHealthKonsultaActive: "",
  parentHmoDependent: "",
  selectedPlanTier: "",
  policyTerm: "",
  maternityRiderRequested: "",
};

export default function ApplicationModal({ open, onClose, onResultReady }: ApplicationModalProps) {
  const [applicationData, setApplicationData] = useState<ApplicationData>(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isDeclined, setIsDeclined] = useState(false);
  const { toast } = useToast();
  const { login } = useAuth();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Enter the same password in both password fields.",
        variant: "destructive",
      });
      return;
    }

    const eligibilityResult = checkEligibility(applicationData);
    const isApproved =
      eligibilityResult === "Standard" || eligibilityResult === "Conditional";
    if (!isApproved) {
      setIsDeclined(true);
      onResultReady?.("declined", applicationData);
      return;
    }

    setIsSubmitting(true);
    try {
      const saveResult = await saveApplication(
        { ...applicationData, email: email.trim() },
        password,
      );
      if (!saveResult.success) {
        throw new Error(saveResult.error);
      }

      toast({
        title: "Application Submitted",
        description: "Your application has been saved successfully!",
      });
      onResultReady?.("approved", applicationData);
      await login(email.trim(), password);
      handleClose();
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setApplicationData(initialData);
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setIsDeclined(false);
    onClose();
  };

  const updateData = (newData: Partial<ApplicationData>) => {
    setApplicationData((prev) => {
      const next = { ...prev, ...newData };
      const numericAge = Number(next.age);
      const maternityEligible =
        next.sex === "Female" && next.age !== "" && Number.isFinite(numericAge) && numericAge >= 18;
      if (!maternityEligible) {
        next.maternityRiderRequested = "N/A";
      } else if (next.maternityRiderRequested === "N/A") {
        next.maternityRiderRequested = "";
      }
      return next;
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="max-w-4xl max-h-[90vh] overflow-y-auto p-0"
        data-testid="dialog-application"
      >
        <VisuallyHidden>
          <DialogTitle>Insurance Application</DialogTitle>
        </VisuallyHidden>
        <div className="sticky top-0 bg-background z-10 p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Insurance Application</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              data-testid="button-close-modal"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
        <div className="p-6">
          {isDeclined ? (
            <DeclinePage onClose={handleClose} />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-10">
              <div>
                <InsuranceInfoStep />
              </div>
              <BasicInfoStep
                data={applicationData}
                updateData={updateData}
              />
              <HealthInfoStep
                data={applicationData}
                updateData={updateData}
              />
              <CoverageInfoStep
                data={applicationData}
                updateData={updateData}
              />

              <section className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Create Your Account</h3>
                  <p className="text-muted-foreground">
                    Your account will save your application and provide access to your premium.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="application-email">Email Address *</Label>
                    <Input
                      id="application-email"
                      type="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      maxLength={254}
                      placeholder="student@ust.edu.ph"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                      data-testid="input-account-email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="application-password">Create Password *</Label>
                    <Input
                      id="application-password"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={256}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Password must be at least 8 characters.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="application-confirm-password">Confirm Password *</Label>
                    <Input
                      id="application-confirm-password"
                      type="password"
                      autoComplete="new-password"
                      maxLength={256}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      required
                    />
                  </div>
                </div>
              </section>

              <div className="flex justify-end border-t pt-6">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="button-submit-application"
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
