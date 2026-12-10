"use client";

import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ProgressIndicator from "./ProgressIndicator";
import InsuranceInfoStep from "./steps/InsuranceInfoStep";
import BasicInfoStep from "./steps/BasicInfoStep";
import HealthInfoStep from "./steps/HealthInfoStep";
import CoverageInfoStep from "./steps/CoverageInfoStep";
import ReviewStep from "./steps/ReviewStep";
import AcceptedPage from "./steps/AcceptedPage";
import DeclinePage from "./steps/DeclinePage";
import LoginStep from "./steps/LoginStep";
import { checkEligibility } from "./steps/utils/eligibility";
import { saveApplication } from "@/app/actions";
import { useRouter } from "next/navigation";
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
  const [currentStep, setCurrentStep] = useState(1);
  const [applicationData, setApplicationData] = useState<ApplicationData>(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  const stepLabels = ["Info", "Basic", "Health", "Coverage", "Review", "Result", "Account"];

  const goToStep = (step: number) => {
    setCurrentStep(step);
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNext = async (accountEmail?: string) => {
    if (currentStep === 7) {
      setIsSubmitting(true);

      const eligibilityResult = checkEligibility(applicationData);
      const isApproved = eligibilityResult === "Standard" || eligibilityResult === "Conditional";

      try {
        await saveApplication({
          ...applicationData,
          ...(accountEmail ? { email: accountEmail } : {}),
        });
        toast({
          title: "Application Submitted",
          description: "Your application has been saved successfully!",
        });

        if (onResultReady) {
          onResultReady(isApproved ? "approved" : "declined", applicationData);
        }

        if (isApproved) {
          router.push("/premium");
        }
      } catch {
        toast({
          title: "Error",
          description: "Failed to submit application. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
        handleClose();
      }
    } else {
      goToStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      goToStep(currentStep - 1);
    }
  };

  const handleClose = () => {
    setCurrentStep(1);
    setApplicationData(initialData);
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

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <InsuranceInfoStep onNext={() => handleNext()} />;
      case 2:
        return (
          <BasicInfoStep
            data={applicationData}
            updateData={updateData}
            onNext={() => handleNext()}
            onBack={handleBack}
          />
        );
      case 3:
        return (
          <HealthInfoStep
            data={applicationData}
            updateData={updateData}
            onNext={() => handleNext()}
            onBack={handleBack}
          />
        );
      case 4:
        return (
          <CoverageInfoStep
            data={applicationData}
            updateData={updateData}
            onNext={() => handleNext()}
            onBack={handleBack}
          />
        );
      case 5:
        return (
          <ReviewStep
            data={applicationData}
            onNext={() => handleNext()}
            onBack={handleBack}
            isSubmitting={isSubmitting}
          />
        );
      case 6: {
        const eligibility = checkEligibility(applicationData);

        if (eligibility === "Standard" || eligibility === "Conditional") {
          return (
            <AcceptedPage
              onContinue={() => goToStep(7)}
              applicationData={applicationData}
            />
          );
        }

        return <DeclinePage onClose={handleClose} />;
      }
      case 7:
        return (
          <LoginStep
            onNext={(accountEmail) => handleNext(accountEmail)}
            onClose={handleClose}
            onBack={handleBack}
            isSubmitting={isSubmitting}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        ref={contentRef}
        className="max-w-3xl max-h-[90vh] overflow-y-auto p-0"
        data-testid="dialog-application"
      >
        <VisuallyHidden>
          <DialogTitle>Insurance Application</DialogTitle>
        </VisuallyHidden>
        <div className="sticky top-0 bg-background z-10 p-6 border-b">
          <div className="flex items-center justify-between mb-6">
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
          {currentStep <= 7 && (
            <ProgressIndicator
              currentStep={currentStep}
              totalSteps={7}
              stepLabels={stepLabels}
            />
          )}
        </div>
        <div className="p-6">{renderStep()}</div>
      </DialogContent>
    </Dialog>
  );
}
