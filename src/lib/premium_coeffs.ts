import type { ApplicationData } from "@/components/ApplicationModal";
import {
  evaluateUnderwriting,
  type UnderwritingScoreDetails,
} from "@/components/steps/utils/eligibility";

type PricingInput = Pick<
  ApplicationData,
  | "age"
  | "sex"
  | "heightCm"
  | "weightKg"
  | "primaryMedicalCondition"
  | "conditionControlStatus"
  | "yearsSinceTreatmentOrRemission"
  | "maintenanceMedication"
  | "prior1YrOutpatientConsults"
  | "prior2YrHospitalizations"
  | "tobaccoOrVapeUse"
  | "alcoholUse"
  | "nonPrescribedNarcoticsUse"
  | "dpaConsent"
  | "under18GuardianConsent"
  | "selectedPlanTier"
  | "policyTerm"
  | "philHealthKonsultaActive"
  | "parentHmoDependent"
  | "hazardousHobbyRiderRequested"
  | "maternityRiderRequested"
>;

export interface PricingQuote {
  stateLabel: string;
  termMonths: number;
  expectedGrossClaimCost: number;
  expectedNetClaimCost: number;
  grossPremium: number;
  monthlyPremium: number;
  breakdown: PricingBreakdown;
}

type MlrCoefficients = {
  intercept: number;
  age: number;
  sexFemale: number;
  bmi: number;
  sMed: number;
  outpatientConsults: number;
  hospitalizations: number;
  maintenanceMedication: number;
  tobacco: number;
};

type MarkovTransitionMatrix = readonly [
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
];

export interface PricingBreakdown {
  bmi: number;
  underwritingScore: number;
  underwritingScoreDetails: UnderwritingScoreDetails;
  stateCode: 1 | 2 | 3;
  scoreBounds: [number, number];
  boundedUnderwritingScore: number;
  monthlyClaimCostByState: [number, number, number, number];
  mlrCoefficients: MlrCoefficients;
  mlrCoefficientsByState: Record<1 | 2 | 3, MlrCoefficients>;
  mlrScoreBoundsByState: Record<1 | 2 | 3, readonly [number, number]>;
  rawMlrPredictionByState: [number, number, number];
  monthlyClaimProjection: {
    month: number;
    stateProbabilities: [number, number, number, number];
    expectedClaimCost: number;
  }[];
  markovTransitionMatrix: MarkovTransitionMatrix;
  monteCarloSimulations: number;
  monteCarloMonthlyProjection: {
    month: number;
    meanClaimCost: number;
    p95ClaimCost: number;
    p99ClaimCost: number;
  }[];
  expectedGrossClaimCost: number;
  expectedNetClaimCost: number;
  grossPremium: number;
  planActuarialValue: number;
  cobDiscount: number;
  activeRiders: number;
  termFraction: number;
  riderPurePremium: number;
  purePremium: number;
  trendFactor: number;
  riskMargin: number;
  fixedAdminAnnual: number;
  variableExpenseRatio: number;
  profitMarginRatio: number;
  annualRiderCost: number;
  r4ProxyMultiplier: number;
}

const MLR_COEFFICIENTS: Record<1 | 2 | 3, MlrCoefficients> = {
  1: {
    intercept: -434.12296570675574,
    age: 18.857835491194304,
    sexFemale: 32.29556089999804,
    bmi: 7.967672175019787,
    sMed: 74.95576755407387,
    outpatientConsults: 53.13212555780685,
    hospitalizations: 163.45335930699764,
    maintenanceMedication: 502.56045862988697,
    tobacco: -4.8064639939200084,
  },
  2: {
    intercept: -538.3576403195613,
    age: 24.92586963883796,
    sexFemale: 40.34183847408125,
    bmi: 24.999161282670393,
    sMed: 93.22295345245726,
    outpatientConsults: 77.6267256367911,
    hospitalizations: 376.8135963665194,
    maintenanceMedication: 1009.5337035112851,
    tobacco: 87.8166439186879,
  },
  3: {
    intercept: -1607.1211037719095,
    age: 49.017365726567405,
    sexFemale: 82.48333100102084,
    bmi: 64.67267095166768,
    sMed: 295.17707080417244,
    outpatientConsults: 99.91841730120501,
    hospitalizations: 483.1649396154539,
    maintenanceMedication: 2024.0927393833967,
    tobacco: 298.28003422381977,
  },
};

const MONTHLY_STATE_TRANSITIONS = [
  [0.985, 0.013, 0.0018, 0.0002],
  [0.015, 0.968, 0.0155, 0.0015],
  [0.002, 0.022, 0.964, 0.012],
  [0, 0, 0, 1],
] as const satisfies MarkovTransitionMatrix;
const MONTE_CARLO_SIMULATIONS = 10_000;
const MLR_SCORE_BOUNDS = {
  1: [0, 2.99],
  2: [3, 5.99],
  3: [6, 11.99],
} as const;

const MLR_MIN_MONTHLY_COST = 1;
const R4_PROXY_MULTIPLIER = 2.5;
const TREND_FACTOR = 1.09;
const AV_BY_PLAN: Record<string, number> = {
  basic: 0.7,
  standard: 0.8,
  plus: 0.85,
};
const RISK_MARGIN = 0.05;
const FIXED_ADMIN_ANNUAL = 350;
const VARIABLE_EXPENSE_RATIO = 0.12;
const PROFIT_MARGIN_RATIO = 0.05;
const ANNUAL_RIDER_COST = 450;

function numberValue(value: string, label: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`${label} must be a valid number.`);
  }
  return parsed;
}

function getTermMonths(policyTerm: string): number {
  const term = policyTerm.trim().toLowerCase();
  if (term.includes("semester") || term.includes("half")) return 6;
  if (term.includes("quarter")) return 3;
  if (term.includes("annual") || term.includes("year")) return 12;

  const numericTerm = Number(term);
  if (Number.isInteger(numericTerm) && numericTerm >= 1 && numericTerm <= 24) {
    return numericTerm;
  }
  throw new Error("Select a valid policy term before calculating a premium.");
}

function predictMonthlyMlrCosts(
  input: PricingInput,
  stateCode: 1 | 2 | 3 | 4,
  sMed: number,
  bmi: number,
): {
  costs: [number, number, number, number];
  rawPredictions: [number, number, number];
} {
  const age = numberValue(input.age, "Age");
  if (input.sex !== "Female" && input.sex !== "Male") {
    throw new Error("Select a valid sex before calculating a premium.");
  }
  const sexFemale = input.sex === "Female" ? 1 : 0;
  const outpatientConsults = numberValue(
    input.prior1YrOutpatientConsults || "0",
    "Outpatient consultations",
  );
  const hospitalizations = numberValue(
    input.prior2YrHospitalizations || "0",
    "Hospitalizations",
  );
  const maintenanceMedication = input.maintenanceMedication === "Yes" ? 1 : 0;
  const tobacco =
    input.tobaccoOrVapeUse === "Current Regular Smoker / Vaper"
      ? 2
      : input.tobaccoOrVapeUse === "Occasional / Light"
        ? 1
        : 0;

  const predictForState = (state: 1 | 2 | 3): number => {
    const coefficients = MLR_COEFFICIENTS[state];
    const [lower, upper] = MLR_SCORE_BOUNDS[state];
    const boundedSmed = Math.min(upper, Math.max(lower, sMed));
    const prediction =
      coefficients.intercept +
      coefficients.age * age +
      coefficients.sexFemale * sexFemale +
      coefficients.bmi * bmi +
      coefficients.sMed * boundedSmed +
      coefficients.outpatientConsults * outpatientConsults +
      coefficients.hospitalizations * hospitalizations +
      coefficients.maintenanceMedication * maintenanceMedication +
      coefficients.tobacco * tobacco;
    return prediction;
  };

  const rawPredictions: [number, number, number] = [
    predictForState(1),
    predictForState(2),
    predictForState(3),
  ];
  const costs: [number, number, number, number] = [
    Math.max(MLR_MIN_MONTHLY_COST, rawPredictions[0]),
    Math.max(MLR_MIN_MONTHLY_COST, rawPredictions[1]),
    Math.max(MLR_MIN_MONTHLY_COST, rawPredictions[2]),
    0,
  ];

  if (stateCode === 1) {
    costs[1] = Math.max(costs[1], costs[0]);
    costs[2] = Math.max(costs[2], costs[1]);
  } else if (stateCode === 2) {
    costs[0] = Math.min(costs[0], costs[1]);
    costs[2] = Math.max(costs[2], costs[1]);
  } else {
    costs[1] = Math.min(costs[1], costs[2]);
    costs[0] = Math.min(costs[0], costs[1]);
  }

  costs[3] = costs[2] * R4_PROXY_MULTIPLIER;
  return { costs, rawPredictions };
}

function projectTermClaims(
  costs: [number, number, number, number],
  initialState: 1 | 2 | 3 | 4,
  termMonths: number,
): {
  expectedLoss: number;
  monthlyProjection: {
    month: number;
    stateProbabilities: [number, number, number, number];
    expectedClaimCost: number;
  }[];
} {
  let stateProbabilities = [0, 0, 0, 0];
  stateProbabilities[initialState - 1] = 1;
  let expectedLoss = 0;
  const monthlyProjection = [];

  for (let month = 0; month < termMonths; month += 1) {
    const expectedClaimCost = stateProbabilities.reduce(
      (total, probability, state) => total + probability * costs[state],
      0,
    );
    expectedLoss += expectedClaimCost;
    monthlyProjection.push({
      month: month + 1,
      stateProbabilities: [
        stateProbabilities[0],
        stateProbabilities[1],
        stateProbabilities[2],
        stateProbabilities[3],
      ] as [number, number, number, number],
      expectedClaimCost,
    });

    if (month < termMonths - 1) {
      stateProbabilities = MONTHLY_STATE_TRANSITIONS.map((row, nextState) =>
        stateProbabilities.reduce(
          (total, probability, currentState) =>
            total +
            probability *
              MONTHLY_STATE_TRANSITIONS[currentState][nextState],
          0,
        ),
      );
    }
  }

  return { expectedLoss, monthlyProjection };
}

function simulateMonthlyClaims(
  costs: [number, number, number, number],
  initialState: 1 | 2 | 3 | 4,
  termMonths: number,
): PricingBreakdown["monteCarloMonthlyProjection"] {
  const monthlySamples = Array.from({ length: termMonths }, () => [] as number[]);
  let seed = 0x5eed1234;
  // A fixed seed keeps the illustrative simulation stable between recalculations.
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 0x1_0000_0000;
  };

  for (let simulation = 0; simulation < MONTE_CARLO_SIMULATIONS; simulation += 1) {
    let state = initialState - 1;
    for (let month = 0; month < termMonths; month += 1) {
      monthlySamples[month].push(costs[state]);
      if (month === termMonths - 1) continue;

      const draw = random();
      let cumulativeProbability = 0;
      const transitions = MONTHLY_STATE_TRANSITIONS[state];
      for (let nextState = 0; nextState < transitions.length; nextState += 1) {
        cumulativeProbability += transitions[nextState];
        if (draw < cumulativeProbability) {
          state = nextState;
          break;
        }
      }
    }
  }

  return monthlySamples.map((samples, index) => {
    const sortedSamples = [...samples].sort((a, b) => a - b);
    const percentile = (quantile: number) =>
      sortedSamples[Math.min(sortedSamples.length - 1, Math.ceil(quantile * sortedSamples.length) - 1)];
    const meanClaimCost =
      samples.reduce((total, cost) => total + cost, 0) / samples.length;
    return {
      month: index + 1,
      meanClaimCost,
      p95ClaimCost: percentile(0.95),
      p99ClaimCost: percentile(0.99),
    };
  });
}

export function calculatePricing(input: PricingInput): PricingQuote {
  const underwriting = evaluateUnderwriting(input);
  if (underwriting.stateCode === 4) {
    throw new Error("This application is not eligible for a premium quote.");
  }

  const heightCm = numberValue(input.heightCm, "Height");
  const weightKg = numberValue(input.weightKg, "Weight");
  if (heightCm <= 0 || weightKg <= 0) {
    throw new Error("Height and weight must be greater than zero.");
  }

  const bmi = weightKg / ((heightCm / 100) ** 2);
  const termMonths = getTermMonths(input.policyTerm);
  const stateCode = underwriting.stateCode;
  const mlrPredictions = predictMonthlyMlrCosts(
    input,
    stateCode,
    underwriting.sMed,
    bmi,
  );
  const claimProjection = projectTermClaims(
    mlrPredictions.costs,
    stateCode,
    termMonths,
  );
  const monteCarloMonthlyProjection = simulateMonthlyClaims(
    mlrPredictions.costs,
    stateCode,
    termMonths,
  );
  const expectedGrossClaimCost = claimProjection.expectedLoss;

  const scoreBounds: [number, number] =
    stateCode === 1 ? [0, 2.99] : stateCode === 2 ? [3, 5.99] : [6, 11.99];
  const boundedUnderwritingScore = Math.min(
    scoreBounds[1],
    Math.max(scoreBounds[0], underwriting.sMed),
  );
  const planAv = AV_BY_PLAN[input.selectedPlanTier.trim().toLowerCase()];
  if (planAv === undefined) {
    throw new Error("Select a valid plan tier before calculating a premium.");
  }

  const cobDiscount = Math.min(
    0.35,
    (input.philHealthKonsultaActive === "Yes" ? 0.12 : 0) +
      (input.parentHmoDependent === "Yes" ? 0.25 : 0),
  );
  const activeRiders =
    (input.hazardousHobbyRiderRequested === "Yes" ? 1 : 0) +
    (input.maternityRiderRequested === "Yes" ? 1 : 0);
  const termFraction = termMonths / 12;
  const expectedNetClaimCost =
    expectedGrossClaimCost *
    TREND_FACTOR *
    planAv *
    (1 - cobDiscount);
  const riderPurePremium = activeRiders * ANNUAL_RIDER_COST * termFraction;
  const purePremium = expectedNetClaimCost + riderPurePremium;
  const expenseAndProfitDenominator =
    1 - VARIABLE_EXPENSE_RATIO - PROFIT_MARGIN_RATIO;
  const grossPremium =
    (purePremium * (1 + RISK_MARGIN) +
      FIXED_ADMIN_ANNUAL * termFraction) /
    expenseAndProfitDenominator;
  const roundedGrossPremium = Math.round(grossPremium * 100) / 100;

  return {
    stateLabel: underwriting.stateLabel,
    termMonths,
    expectedGrossClaimCost: Math.round(expectedGrossClaimCost * 100) / 100,
    expectedNetClaimCost: Math.round(expectedNetClaimCost * 100) / 100,
    grossPremium: roundedGrossPremium,
    monthlyPremium:
      Math.round((roundedGrossPremium / termMonths) * 100) / 100,
    breakdown: {
      bmi,
      underwritingScore: underwriting.sMed,
      underwritingScoreDetails: underwriting.scoreDetails,
      stateCode,
      scoreBounds,
      boundedUnderwritingScore,
      monthlyClaimCostByState: mlrPredictions.costs,
      mlrCoefficients: MLR_COEFFICIENTS[stateCode],
      mlrCoefficientsByState: MLR_COEFFICIENTS,
      mlrScoreBoundsByState: MLR_SCORE_BOUNDS,
      rawMlrPredictionByState: mlrPredictions.rawPredictions,
      monthlyClaimProjection: claimProjection.monthlyProjection,
      markovTransitionMatrix: MONTHLY_STATE_TRANSITIONS,
      monteCarloSimulations: MONTE_CARLO_SIMULATIONS,
      monteCarloMonthlyProjection,
      expectedGrossClaimCost,
      expectedNetClaimCost,
      grossPremium,
      planActuarialValue: planAv,
      cobDiscount,
      activeRiders,
      termFraction,
      riderPurePremium,
      purePremium,
      trendFactor: TREND_FACTOR,
      riskMargin: RISK_MARGIN,
      fixedAdminAnnual: FIXED_ADMIN_ANNUAL,
      variableExpenseRatio: VARIABLE_EXPENSE_RATIO,
      profitMarginRatio: PROFIT_MARGIN_RATIO,
      annualRiderCost: ANNUAL_RIDER_COST,
      r4ProxyMultiplier: R4_PROXY_MULTIPLIER,
    },
  };
}
