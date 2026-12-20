"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import applicationHero from "@/lib/bg-2.jpg";
import NavBar from "./NavBar";
import BasicInfoStep from "./steps/BasicInfoStep";
import HealthInfoStep, {
  getRecencyOptionsForCondition,
  getStatusOptionsForCondition,
} from "./steps/HealthInfoStep";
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
  firstName: string;
  lastName: string;
  middleInitial: string;
  studentNumber: string;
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
  otherMedicalCondition: string;
  conditionControlStatus: string;
  maintenanceMedication: "Yes" | "No" | "";
  yearsSinceTreatmentOrRemission: string;
  prior1YrOutpatientConsults: string;
  prior2YrHospitalizations: string;
  tobaccoOrVapeUse: string;
  tobaccoVapeTimesPerWeek: string;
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
  firstName: "",
  lastName: "",
  middleInitial: "",
  studentNumber: "",
  collegeFaculty: "",
  yearLevel: "",
  age: "",
  sex: "",
  under18GuardianConsent: "Not Applicable",
  dpaConsent: "Pending",
  heightCm: "",
  weightKg: "",
  biometricSource: "Self-Reported",
  primaryMedicalCondition: "",
  otherMedicalCondition: "",
  conditionControlStatus: "",
  maintenanceMedication: "",
  yearsSinceTreatmentOrRemission: "",
  prior1YrOutpatientConsults: "0",
  prior2YrHospitalizations: "0",
  tobaccoOrVapeUse: "",
  tobaccoVapeTimesPerWeek: "",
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

type ApplicationQuestionField =
  | keyof ApplicationData
  | "email"
  | "password"
  | "confirmPassword";
type QuestionSection = "YOUR PROFILE" | "HEALTH & WELLNESS" | "YOUR COVERAGE" | "ACCOUNT";

const applicationSections: { id: QuestionSection; label: string }[] = [
  { id: "YOUR PROFILE", label: "Profile" },
  { id: "HEALTH & WELLNESS", label: "Health" },
  { id: "YOUR COVERAGE", label: "Coverage" },
  { id: "ACCOUNT", label: "Account" },
];

interface ApplicationQuestion {
  field: ApplicationQuestionField;
  section: QuestionSection;
  title: string;
  description: string;
}

function buildApplicationQuestions(data: ApplicationData): ApplicationQuestion[] {
  const question = (
    field: ApplicationQuestionField,
    section: QuestionSection,
    title: string,
    description: string,
  ): ApplicationQuestion => ({ field, section, title, description });
  const statusOptions = getStatusOptionsForCondition(data.primaryMedicalCondition);
  const recencyOptions = getRecencyOptionsForCondition(
    data.primaryMedicalCondition,
    data.conditionControlStatus,
  );
  const numericAge = Number(data.age);
  const isMaternityEligible =
    data.sex === "Female" && Number.isFinite(numericAge) && numericAge >= 18;

  return [
    question(
      "firstName",
      "YOUR PROFILE",
      "What is your first name?",
      "",
    ),
    question(
      "lastName",
      "YOUR PROFILE",
      "What is your last name?",
      "",
    ),
    question(
      "middleInitial",
      "YOUR PROFILE",
      "What is your middle initial? (optional)",
      "",
    ),
    question(
      "studentNumber",
      "YOUR PROFILE",
      "What is your student number?",
      "",
    ),
    question(
      "collegeFaculty",
      "YOUR PROFILE",
      "Which college or faculty do you attend?",
      "",
    ),
    ...(data.collegeFaculty
      ? [
          question(
            "yearLevel",
            "YOUR PROFILE",
            "What year level are you in?",
            "Choose your current year or grade level.",
          ),
        ]
      : []),
    question(
      "age",
      "YOUR PROFILE",
      "What is your age?",
      "Age helps us check eligibility and calculate your coverage.",
    ),
    question(
      "sex",
      "YOUR PROFILE",
      "What is your sex?",
      "This is used for eligibility and applicable coverage options.",
    ),
    ...(data.age !== "" && Number(data.age) < 18
      ? [
          question(
            "under18GuardianConsent",
            "YOUR PROFILE",
            "Does your parent or legal guardian consent?",
            "Applicants under 18 need a parent or guardian's consent.",
          ),
        ]
      : []),
    question(
      "dpaConsent",
      "YOUR PROFILE",
      "May we use your information to assess your application?",
      "Review what information is used and why, then confirm your consent.",
    ),
    question(
      "heightCm",
      "HEALTH & WELLNESS",
      "What is your height?",
      "Enter your height in centimeters.",
    ),
    question(
      "weightKg",
      "HEALTH & WELLNESS",
      "What is your weight?",
      "Enter your weight in kilograms.",
    ),
    question(
      "primaryMedicalCondition",
      "HEALTH & WELLNESS",
      "Do you have a medical condition we should know about?",
      "Select your primary condition, or choose None.",
    ),
    ...(data.primaryMedicalCondition === "Other"
      ? [
          question(
            "otherMedicalCondition",
            "HEALTH & WELLNESS",
            "What is the name of your medical condition?",
            "Other conditions use a high-risk default until a condition-specific underwriting rule is available.",
          ),
        ]
      : []),
    ...(statusOptions.length > 1
      ? [
          question(
            "conditionControlStatus",
            "HEALTH & WELLNESS",
            "How is your condition currently managed?",
            "Choose the statement that best reflects your experience.",
          ),
        ]
      : []),
    question(
      "maintenanceMedication",
      "HEALTH & WELLNESS",
      "Do you take maintenance medication?",
      "Include medication prescribed for an ongoing condition.",
    ),
    ...(recencyOptions.length > 1
      ? [
          question(
            "yearsSinceTreatmentOrRemission",
            "HEALTH & WELLNESS",
            "When was your most recent treatment or remission?",
            "Select the date of your most recent treatment or remission, or mark that treatment is ongoing.",
          ),
        ]
      : []),
    question(
      "prior1YrOutpatientConsults",
      "HEALTH & WELLNESS",
      "How many outpatient consultations have you had in the past year?",
      "Count consultations with a health professional.",
    ),
    question(
      "prior2YrHospitalizations",
      "HEALTH & WELLNESS",
      "How many times were you hospitalized in the past two years?",
      "Select the closest number of hospitalizations.",
    ),
    question(
      "tobaccoOrVapeUse",
      "HEALTH & WELLNESS",
      "Do you use tobacco or vape?",
      "Choose yes or no. If yes, tell us how many times per week so we can categorize your use clearly.",
    ),
    question(
      "alcoholUse",
      "HEALTH & WELLNESS",
      "How often do you drink alcohol?",
      "Choose the option that best describes your alcohol use.",
    ),
    question(
      "nonPrescribedNarcoticsUse",
      "HEALTH & WELLNESS",
      "Have you used non-prescribed narcotics?",
      "Answer based on your use history.",
    ),
    question(
      "extremeHobbyParticipation",
      "YOUR COVERAGE",
      "Do you participate in any extreme hobbies?",
      "Select None if you do not take part in the listed activities.",
    ),
    ...(data.extremeHobbyParticipation && data.extremeHobbyParticipation !== "None"
      ? [
          question(
            "hazardousHobbyRiderRequested",
            "YOUR COVERAGE",
            "Would you like to add the hazardous hobby rider?",
            "This optional rider provides coverage for eligible extreme hobby injuries.",
          ),
        ]
      : []),
    question(
      "academicPlacementType",
      "YOUR COVERAGE",
      "What type of academic placement do you have?",
      "Choose your current or upcoming placement.",
    ),
    question(
      "varsityOrContactSport",
      "YOUR COVERAGE",
      "What type of sport do you participate in?",
      "Include varsity and contact sports.",
    ),
    question(
      "philHealthKonsultaActive",
      "YOUR COVERAGE",
      "Do you have active PhilHealth Konsulta coverage?",
      "This may coordinate with your plan and reduce your premium.",
    ),
    question(
      "parentHmoDependent",
      "YOUR COVERAGE",
      "Are you a dependent on a parent's HMO?",
      "This may coordinate with your plan and reduce your premium.",
    ),
    question(
      "selectedPlanTier",
      "YOUR COVERAGE",
      "Which plan tier would you like?",
      "Compare the available plan tiers before choosing.",
    ),
    question(
      "policyTerm",
      "YOUR COVERAGE",
      "How long would you like your coverage to last?",
      "Choose a semester or annual policy term.",
    ),
    ...(isMaternityEligible
      ? [
          question(
            "maternityRiderRequested",
            "YOUR COVERAGE",
            "Would you like to add the maternity rider?",
            "This optional rider is available to eligible applicants.",
          ),
        ]
      : []),
    question(
      "email",
      "ACCOUNT",
      "What email should we use for your account?",
      "We'll use this email to save your application and provide access to your estimate.",
    ),
    question(
      "password",
      "ACCOUNT",
      "Create a password for your account",
      "Use at least 8 characters.",
    ),
    question(
      "confirmPassword",
      "ACCOUNT",
      "Can you confirm your password?",
      "Enter the same password again to make sure it is correct.",
    ),
  ];
}

export default function ApplicationModal({ open, onClose, onResultReady }: ApplicationModalProps) {
  const [applicationData, setApplicationData] = useState<ApplicationData>(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [treatmentOrRemissionDate, setTreatmentOrRemissionDate] = useState("");
  const [isCurrentlyTreated, setIsCurrentlyTreated] = useState(false);
  const [isDeclined, setIsDeclined] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();
  const { login } = useAuth();
  const questions = buildApplicationQuestions(applicationData);
  const activeQuestionIndex = Math.min(currentStep, questions.length - 1);
  const activeQuestion = questions[activeQuestionIndex];
  const activeSectionIndex = applicationSections.findIndex(
    (section) => section.id === activeQuestion.section,
  );
  const activeSectionQuestions = questions.filter(
    (question) => question.section === activeQuestion.section,
  );
  const questionInSectionIndex = activeSectionQuestions.findIndex(
    (question) => question.field === activeQuestion.field,
  );
  const withinSectionProgress =
    activeSectionQuestions.length > 1
      ? questionInSectionIndex / (activeSectionQuestions.length - 1)
      : 1;
  const sectionProgress =
    ((activeSectionIndex + withinSectionProgress) /
      (applicationSections.length - 1)) *
    100;

  const handleNext = () => {
    if (formRef.current?.reportValidity()) {
      setCurrentStep((step) => Math.min(step + 1, questions.length - 1));
    }
  };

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
    setCurrentStep(0);
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setTreatmentOrRemissionDate("");
    setIsCurrentlyTreated(false);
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
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) handleClose();
      }}
    >
      <DialogContent
        className="fixed inset-0 left-0 top-0 z-50 flex h-[100dvh] w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-0 bg-background p-0 shadow-none sm:rounded-none [&>button:last-of-type]:hidden"
        data-testid="dialog-application"
      >
        <NavBar applicationMode onApplicationHomeClick={handleClose} />

        <VisuallyHidden>
          <DialogTitle>Insurance Application</DialogTitle>
          <DialogDescription>
            Complete each question to apply for student health coverage.
          </DialogDescription>
        </VisuallyHidden>

        <main className="relative min-h-0 flex-1 overflow-hidden">
          <Image
            src={applicationHero}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#20140f]/55" />
          <div className="relative z-10 mx-auto flex h-full max-w-[900px] flex-col justify-center px-3 py-3 sm:px-8 sm:py-4">
            {isDeclined ? (
              <div className="mx-auto w-full max-w-[640px] rounded-2xl bg-white p-5 shadow-2xl sm:p-8">
                <DeclinePage onClose={handleClose} />
              </div>
            ) : (
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="mx-auto flex h-full min-h-0 w-full max-w-[760px] flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-2xl"
              >
                <div className="px-5 pb-3 pt-4 sm:px-8 sm:pb-4 sm:pt-5">
                  <div className="relative">
                    <div
                      className="absolute left-[12.5%] right-[12.5%] top-4 h-1 overflow-hidden bg-muted"
                      role="progressbar"
                      aria-label="Application progress"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(sectionProgress)}
                      aria-valuetext={`${applicationSections[activeSectionIndex].label} section`}
                    >
                      <span
                        className="block h-full bg-ust-gold transition-[width] duration-300"
                        style={{ width: `${sectionProgress}%` }}
                      />
                    </div>
                    <div
                      className="relative grid grid-cols-4"
                      role="list"
                      aria-label="Application sections"
                    >
                      {applicationSections.map((section, index) => {
                        const isActive = index <= activeSectionIndex;
                        const isCurrent = index === activeSectionIndex;
                        return (
                          <div
                            key={section.id}
                            className="relative z-10 flex flex-col items-center gap-2 text-center"
                            role="listitem"
                            aria-label={`${section.label}${isCurrent ? ", current" : isActive ? ", complete" : ""}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                                isActive
                                  ? "border-ust-gold bg-ust-gold text-tiger-brown"
                                  : "border-slate-300 bg-white text-slate-400"
                              } ${isCurrent ? "ring-4 ring-ust-gold/20" : ""}`}
                            >
                              <span className="h-2 w-2 rounded-full bg-current" />
                            </span>
                            <span
                              className={`text-xs sm:text-sm ${
                                isActive
                                  ? "font-semibold text-tiger-brown"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {section.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-8 sm:py-6">
                  <div key={activeQuestion.field} className="mb-5">
                    <h1 className="font-serif text-3xl font-semibold leading-tight tracking-[-0.025em] text-tiger-brown sm:text-[2.5rem]">
                      {activeQuestion.title}
                    </h1>
                  </div>

                  {activeQuestion.section === "YOUR PROFILE" && (
                    <BasicInfoStep
                      data={applicationData}
                      updateData={updateData}
                      activeField={activeQuestion.field as keyof ApplicationData}
                    />
                  )}
                  {activeQuestion.section === "HEALTH & WELLNESS" && (
                    <HealthInfoStep
                      data={applicationData}
                      updateData={updateData}
                      activeField={activeQuestion.field as keyof ApplicationData}
                      treatmentOrRemissionDate={treatmentOrRemissionDate}
                      setTreatmentOrRemissionDate={setTreatmentOrRemissionDate}
                      isCurrentlyTreated={isCurrentlyTreated}
                      setIsCurrentlyTreated={setIsCurrentlyTreated}
                    />
                  )}
                  {activeQuestion.section === "YOUR COVERAGE" && (
                    <CoverageInfoStep
                      data={applicationData}
                      updateData={updateData}
                      activeField={activeQuestion.field as keyof ApplicationData}
                    />
                  )}
                  {activeQuestion.section === "ACCOUNT" && (
                    <section className="py-2">
                      {activeQuestion.field === "email" && (
                        <>
                          <Label htmlFor="application-email" className="sr-only">
                            Email address
                          </Label>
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
                            className="h-14 text-lg focus-visible:ring-ust-gold"
                            data-testid="input-account-email"
                          />
                        </>
                      )}
                      {activeQuestion.field === "password" && (
                        <>
                          <Label htmlFor="application-password" className="sr-only">
                            Create password
                          </Label>
                          <Input
                            id="application-password"
                            type="password"
                            autoComplete="new-password"
                            minLength={8}
                            maxLength={256}
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                            className="h-14 text-lg focus-visible:ring-ust-gold"
                          />
                        </>
                      )}
                      {activeQuestion.field === "confirmPassword" && (
                        <>
                          <Label htmlFor="application-confirm-password" className="sr-only">
                            Confirm password
                          </Label>
                          <Input
                            id="application-confirm-password"
                            type="password"
                            autoComplete="new-password"
                            maxLength={256}
                            value={confirmPassword}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            required
                            className="h-14 text-lg focus-visible:ring-ust-gold"
                          />
                        </>
                      )}
                    </section>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between gap-4 bg-background/95 px-5 py-4 sm:px-8">
                  {activeQuestionIndex > 0 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setCurrentStep((step) => Math.max(step - 1, 0))}
                      disabled={isSubmitting}
                      className="text-tiger-brown hover:bg-muted"
                      data-testid="button-back"
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Your answers stay available as you move through the form
                    </span>
                  )}

                  {activeQuestion.field !== "confirmPassword" ? (
                    <Button
                      type="button"
                      onClick={handleNext}
                      disabled={isSubmitting}
                      className="min-w-36 bg-ust-gold font-semibold text-tiger-brown shadow-sm hover:bg-ust-gold/90"
                      data-testid="button-next"
                    >
                      Next
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="min-w-44 bg-ust-gold font-semibold text-tiger-brown shadow-sm hover:bg-ust-gold/90"
                      data-testid="button-submit-application"
                    >
                      {isSubmitting ? "Submitting..." : "See my estimate"}
                      {!isSubmitting && <ArrowRight className="ml-2 h-4 w-4" />}
                    </Button>
                  )}
                </div>
              </form>
            )}
          </div>
        </main>
      </DialogContent>
    </Dialog>
  );
}
