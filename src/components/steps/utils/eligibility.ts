import type { ApplicationData } from "../../ApplicationModal";

export type EligibilityResult = "Decline" | "Conditional" | "Standard";
export type UnderwritingInput = Pick<
  ApplicationData,
  | "age"
  | "heightCm"
  | "weightKg"
  | "primaryMedicalCondition"
  | "conditionControlStatus"
  | "yearsSinceTreatmentOrRemission"
  | "tobaccoOrVapeUse"
  | "alcoholUse"
  | "nonPrescribedNarcoticsUse"
  | "dpaConsent"
  | "under18GuardianConsent"
>;

export interface UnderwritingScoreDetails {
  conditionScore: number;
  narcoticsScore: number;
  alcoholScore: number;
  tobaccoScore: number;
  rawBmiScore: number;
  bmiScore: number;
  bmiWeight: number;
  scores: [number, number, number, number, number];
  weights: [number, number, number, number, number];
  dominantFactor: string;
  dominantScore: number;
  secondaryContributions: [number, number, number, number, number];
  secondarySum: number;
}

const LINKED_BMI_CONDITIONS = new Set([
  "Diabetes",
  "Hypertension",
  "High Cholesterol",
  "Mild Intermittent Asthma",
  "Moderate Asthma",
  "Severe Chronic Respiratory Disease",
  "Cardiovascular Disease",
]);

function getConditionScore(
  condition: string,
  status: string,
  recency: string,
): number {
  const isUncontrolled = status === "Uncontrolled / Active / With Complications";
  const isRemission = status === "Full Remission";
  const recNorm = recency.replace(/\u2013|–/g, "-");
  const is2PlusYears = recNorm === "2-5 Years" || recNorm === ">5 Years";
  const isGt5Years = recNorm === ">5 Years";

  switch (condition) {
    case "None":
    case "Resolved Acute Hospitalization":
      return 1;
    case "Other":
      return 9;
    case "Allergic Rhinitis":
    case "Mild Intermittent Asthma":
      return 2;
    case "Iron-Deficiency Anemia":
      if (isRemission) return 1;
      if (isUncontrolled) return 4;
      return 2;
    case "GERD":
      return isUncontrolled ? 4 : 2;
    case "Tuberculosis":
      if (isRemission || is2PlusYears) return 2;
      if (isUncontrolled) return 9;
      return 4;
    case "Recurrent Non-Chronic Consultations":
      return 3;
    case "High Cholesterol":
      return isUncontrolled ? 6 : 3;
    case "Hypertension":
    case "Moderate Asthma":
      return isUncontrolled ? 6 : 4;
    case "Mild-Moderate Congenital Disorder":
      return 4;
    case "Mental Health Condition":
      if (isRemission) return 2;
      if (isUncontrolled) return 9;
      return 4;
    case "Diabetes":
      return isUncontrolled ? 9 : 6;
    case "Cancer":
      if (isRemission && isGt5Years) return 4;
      if (isRemission) return 6;
      return 16;
    case "Severe Chronic Respiratory Disease":
    case "Severe Congenital Disorder":
    case "Cardiovascular Disease":
    case "Severe Liver Disease":
      return isUncontrolled ? 12 : 9;
    case "Chronic Kidney Disease":
      return isUncontrolled ? 16 : 12;
    default:
      return 9;
  }
}

function getBmiScore(bmi: number): number {
  if (!Number.isFinite(bmi)) return 1;
  if (bmi < 16.0) return 4;
  if (bmi < 18.5) return 2;
  if (bmi < 25.0) return 1;
  if (bmi < 30.0) return 2;
  if (bmi < 35.0) return 4;
  if (bmi < 40.0) return 6;
  return 9;
}

export function evaluateUnderwriting(data: UnderwritingInput): {
  result: EligibilityResult;
  sMed: number;
  stateCode: 1 | 2 | 3 | 4;
  stateLabel: string;
  scoreDetails: UnderwritingScoreDetails;
} {
  const age = Number(data.age);
  const heightCm = Number(data.heightCm);
  const weightKg = Number(data.weightKg);
  const bmi =
    heightCm > 0 && weightKg > 0
      ? weightKg / ((heightCm / 100) ** 2)
      : Number.NaN;

  const sCond = getConditionScore(
    data.primaryMedicalCondition || "None",
    data.conditionControlStatus,
    data.yearsSinceTreatmentOrRemission,
  );
  const sBmiRaw = getBmiScore(bmi);
  const sTob =
    data.tobaccoOrVapeUse === "Current Regular Smoker / Vaper"
      ? 4
      : data.tobaccoOrVapeUse === "Occasional / Light"
        ? 2
        : 1;
  const sAlc = data.alcoholUse === "Regular / Heavy" ? 6 : 1;
  const sNarc = data.nonPrescribedNarcoticsUse === "Yes" ? 12 : 1;

  const otherMax = Math.max(sCond, sTob, sAlc, sNarc);
  const sBmi = otherMax === 1 ? Math.min(sBmiRaw, 5) : sBmiRaw;
  const wBmi = LINKED_BMI_CONDITIONS.has(data.primaryMedicalCondition)
    ? 0.1
    : 0.25;

  const scores = [sCond, sNarc, sAlc, sTob, sBmi];
  const weights = [0.25, 0.25, 0.25, 0.25, wBmi];

  let maxIdx = 0;
  for (let i = 1; i < scores.length; i++) {
    if (scores[i] > scores[maxIdx]) maxIdx = i;
  }
  const sMax = scores[maxIdx];
  const secondaryContributions = scores.map((score, index) =>
    index !== maxIdx && score > 1 ? weights[index] * score : 0,
  );
  const secondarySum = secondaryContributions.reduce((sum, contribution) => sum + contribution, 0);
  const sMed = Math.min(16, Math.round((sMax + secondarySum) * 10000) / 10000);
  const factorNames = ["medical condition", "non-prescribed narcotics", "alcohol", "tobacco / vape", "BMI"];
  const scoreDetails: UnderwritingScoreDetails = {
    conditionScore: sCond,
    narcoticsScore: sNarc,
    alcoholScore: sAlc,
    tobaccoScore: sTob,
    rawBmiScore: sBmiRaw,
    bmiScore: sBmi,
    bmiWeight: wBmi,
    scores: [sCond, sNarc, sAlc, sTob, sBmi],
    weights: [0.25, 0.25, 0.25, 0.25, wBmi],
    dominantFactor: factorNames[maxIdx],
    dominantScore: sMax,
    secondaryContributions: [
      secondaryContributions[0],
      secondaryContributions[1],
      secondaryContributions[2],
      secondaryContributions[3],
      secondaryContributions[4],
    ],
    secondarySum,
  };

  let stateCode: 1 | 2 | 3 | 4 = 4;
  if (sMed < 3.0) stateCode = 1;
  else if (sMed < 6.0) stateCode = 2;
  else if (sMed < 12.0) stateCode = 3;

  const stateLabels: Record<1 | 2 | 3 | 4, string> = {
    1: "Low (R1)",
    2: "Moderate (R2)",
    3: "High (R3)",
    4: "Critical (R4)",
  };

  const consentsOk =
    data.dpaConsent === "Yes" &&
    (age >= 18 || data.under18GuardianConsent === "Yes");

  if (!Number.isFinite(age) || age < 16 || age > 25 || !consentsOk || stateCode === 4) {
    return {
      result: "Decline",
      sMed,
      stateCode: 4,
      stateLabel: stateLabels[4],
      scoreDetails,
    };
  }

  return {
    result: stateCode === 1 ? "Standard" : "Conditional",
    sMed,
    stateCode,
    stateLabel: stateLabels[stateCode],
    scoreDetails,
  };
}

export function checkEligibility(data: ApplicationData): EligibilityResult {
  return evaluateUnderwriting(data).result;
}
