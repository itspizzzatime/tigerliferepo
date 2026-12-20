import * as fs from "fs";
import * as path from "path";

export type RiskStateStat = {
  state: string;
  code: number;
  count: number;
  pct: number;
  meanAnnualClaim: number;
  meanMonthlyClaim: number;
  zeroClaimPct: number;
};

export type AgeRiskRow = {
  age: string;
  Low: number;
  Moderate: number;
  High: number;
  Critical: number;
};

export type ConditionStat = {
  condition: string;
  count: number;
  meanAnnualClaim: number;
  totalAnnualClaim: number;
  outpatientMean: number;
  pharmacyMean: number;
  inpatientMean: number;
};

export type CollegeStat = {
  college: string;
  shortName: string;
  count: number;
  insurableCount: number;
  declinedCount: number;
  totalAnnualClaim: number;
  meanAnnualClaim: number;
};

export type CategoryByStateRow = {
  state: string;
  outpatientTotal: number;
  pharmacyTotal: number;
  inpatientTotal: number;
  outpatientMean: number;
  pharmacyMean: number;
  inpatientMean: number;
  totalMean: number;
};

export type ExposureClaimRow = {
  label: string;
  count: number;
  meanAnnualClaim: number;
};

export type TierSummaryRow = {
  tier: string;
  count: number;
  avFactor: number;
  meanMonthlyPremium: number;
  meanGrossPremium: number;
  meanExpectedNetClaim: number;
  impliedMlrPct: number;
};

export type TierStateRow = {
  state: string;
  tier: string;
  count: number;
  meanMonthlyPremium: number;
  meanGrossPremium: number;
  meanExpectedNetClaim: number;
  impliedMlrPct: number;
};

export type CobBreakdownRow = {
  label: string;
  discountPct: number;
  count: number;
  meanMonthlyPremium: number;
  meanGrossPremium: number;
};

export type MlrCoefRow = {
  stateCode: number;
  stateLabel: string;
  nTrain: number;
  intercept: number;
  routineIntercept: number;
  inpatientIntercept: number;
  features: {
    feature: string;
    label: string;
    total: number;
    routine: number;
    inpatient: number;
  }[];
};

export type RecentSubmission = {
  id: string;
  policyId: string;
  college: string;
  yearLevel: string;
  age: string;
  planTier: string;
  status: string;
  createdAt?: string;
};

export type DashboardDatasetPayload = {
  kpis: {
    totalCohort: number;
    compliantCohort: number;
    insurablePricingCount: number;
    declinedR4Count: number;
    biometricVerifyFlags: number;
    zeroClaimPct: number;
    totalGrossPremium: number;
    expectedNetClaims: number;
    expectedMlrPct: number;
    p95MlrPct: number;
    p99MlrPct: number;
    tvar99MlrPct: number;
  };
  cohortAndRisk: {
    riskStates: RiskStateStat[];
    ageByRiskState: AgeRiskRow[];
    sexBreakdown: { sex: string; count: number; meanAnnualClaim: number }[];
    bmiDistribution: { bucket: string; count: number; meanAnnualClaim: number }[];
    noneConditionStat: ConditionStat;
    topMedicalConditions: ConditionStat[];
    collegeBreakdown: CollegeStat[];
    consentsAndAdmin: {
      dpaConsent: { name: string; value: number }[];
      guardianConsent: { name: string; value: number }[];
      payerIdentity: { name: string; value: number }[];
      planTiers: { name: string; value: number }[];
      policyTerms: { name: string; value: number }[];
      cobFlags: { label: string; yes: number; no: number }[];
    };
  };
  claimsAnalysis: {
    claimsByCategoryAndState: CategoryByStateRow[];
    claimSeverityBuckets: { bucket: string; count: number }[];
    topConditionsByClaim: ConditionStat[];
    exposureFactors: {
      tobacco: ExposureClaimRow[];
      alcohol: ExposureClaimRow[];
      placement: ExposureClaimRow[];
      sport: ExposureClaimRow[];
      extremeHobby: ExposureClaimRow[];
    };
    opVisitDistribution: { bucket: string; count: number }[];
    hospEventDistribution: { bucket: string; count: number }[];
  };
  pricingAndActuarial: {
    tierSummary: TierSummaryRow[];
    tierByStateMatrix: TierStateRow[];
    cobBreakdown: CobBreakdownRow[];
    riderBreakdown: {
      riders: string;
      count: number;
      meanMonthlyPremium: number;
      meanRiderPure: number;
    }[];
    mlrCoefficients: MlrCoefRow[];
  };
  recentSubmissions: RecentSubmission[];
  cohortHighlights: {
    policyId: string;
    college: string;
    state: string;
    planTier: string;
    expectedAnnualGrossClaim: number;
  }[];
};

const COLLEGE_SHORT_NAMES: Record<string, string> = {
  "Senior High School": "SHS",
  "Faculty of Arts and Letters": "Arts & Letters",
  "Faculty of Engineering": "Engineering",
  "Faculty of Pharmacy": "Pharmacy",
  "College of Science": "Science",
  "College of Commerce and Business Administration": "Commerce",
  "College of Information and Computing Sciences": "CICS",
  "College of Tourism and Hospitality Management": "CTHM",
  "Faculty of Medicine and Surgery": "Medicine",
  "College of Accountancy": "Accountancy",
  "College of Architecture": "Architecture",
  "College of Fine Arts and Design": "CFAD",
  "College of Education": "Education",
  "College of Rehabilitation Sciences": "CRS",
  "College of Nursing": "Nursing",
  "Institute of Physical Education and Athletics": "IPEA",
  "Conservatory of Music": "Music",
};

function splitCsvLine(line: string): string[] {
  if (!line.includes('"')) {
    return line.split(",");
  }
  const vals: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      vals.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  vals.push(cur);
  return vals;
}

function readCsvRows(filename: string): { headers: string[]; rows: string[][] } {
  const filePath = path.join(process.cwd(), "src", "data", filename);
  const raw = fs.readFileSync(filePath, "utf-8").trim();
  const lines = raw.split(/\r?\n/);
  const headers = splitCsvLine(lines[0]);
  const rows: string[][] = [];
  for (let i = 1; i < lines.length; i++) {
    if (lines[i]) rows.push(splitCsvLine(lines[i]));
  }
  return { headers, rows };
}

type MlrModelConfig = {
  component_split: {
    enabled: boolean;
    routine_features: string[];
    inpatient_features: string[];
  };
  state_smed_bounds: Record<string, [number, number]>;
  clamp_counterfactual_smed: boolean;
  enforce_counterfactual_monotonicity: boolean;
  min_monthly_cost_php: number;
  catastrophic_r4_proxy_mult: number;
};

type DashboardMlrConfig = {
  mlr: MlrModelConfig;
  monte_carlo: {
    default_horizon_months: number;
    p_monthly: number[][];
  };
};

type MlrComponentModel = {
  intercept: number;
  terms: { feature: string; claimIndex: number; coefficient: number }[];
};

type MlrStateModel = {
  routine: MlrComponentModel;
  inpatient: MlrComponentModel;
};

function requiredColumnIndex(
  headers: string[],
  column: string,
  source: string,
): number {
  const index = headers.indexOf(column);
  if (index < 0) {
    throw new Error(`Missing required column "${column}" in ${source}.`);
  }
  return index;
}

function readFiniteNumber(
  row: string[],
  index: number,
  context: string,
): number {
  const value = Number(row[index]);
  if (!Number.isFinite(value)) {
    throw new Error(`Expected a finite number for ${context}.`);
  }
  return value;
}

function createMlrExpectedAnnualScorer(
  claimHeaders: string[],
  coefficientHeaders: string[],
  coefficientRows: string[][],
  config: DashboardMlrConfig,
): (claimRow: string[]) => number {
  const { mlr, monte_carlo: monteCarlo } = config;
  const split = mlr.component_split;
  if (!split.enabled) {
    throw new Error("Dashboard expected-claim scoring requires component MLR coefficients.");
  }

  const horizon = monteCarlo.default_horizon_months;
  const transitions = monteCarlo.p_monthly;
  if (
    !Number.isInteger(horizon) ||
    horizon < 1 ||
    transitions.length !== 4 ||
    transitions.some(
      (row) =>
        row.length !== 4 ||
        row.some((probability) => !Number.isFinite(probability) || probability < 0) ||
        Math.abs(row.reduce((total, probability) => total + probability, 0) - 1) >
          1e-9,
    )
  ) {
    throw new Error("Invalid monthly MLR projection configuration.");
  }

  const coefficientIndex = (column: string) =>
    requiredColumnIndex(coefficientHeaders, column, "mlr_stage3_coefficients.csv");
  const claimIndex = (column: string) =>
    requiredColumnIndex(claimHeaders, column, "df_claims.csv");
  const featureIndices = new Map<string, number>();
  for (const feature of new Set([
    ...split.routine_features,
    ...split.inpatient_features,
  ])) {
    featureIndices.set(feature, claimIndex(feature));
  }

  const readComponentModel = (
    row: string[],
    component: "Routine" | "Inpatient",
    features: string[],
  ): MlrComponentModel => ({
    intercept: readFiniteNumber(
      row,
      coefficientIndex(`${component}_Intercept`),
      `${component} intercept`,
    ),
    terms: features.map((feature) => ({
      feature,
      claimIndex: featureIndices.get(feature)!,
      coefficient: readFiniteNumber(
        row,
        coefficientIndex(`${component}_${feature}`),
        `${component} coefficient for ${feature}`,
      ),
    })),
  });

  const stateCodeIndex = coefficientIndex("State_Code");
  const stateModels = new Map<number, MlrStateModel>();
  for (const row of coefficientRows) {
    const stateCode = readFiniteNumber(row, stateCodeIndex, "MLR state code");
    if (!Number.isInteger(stateCode) || stateCode < 1 || stateCode > 3) {
      throw new Error(`Invalid MLR coefficient state code: ${stateCode}.`);
    }
    if (stateModels.has(stateCode)) {
      throw new Error(`Duplicate MLR coefficients for state ${stateCode}.`);
    }
    stateModels.set(stateCode, {
      routine: readComponentModel(row, "Routine", split.routine_features),
      inpatient: readComponentModel(row, "Inpatient", split.inpatient_features),
    });
  }
  for (const stateCode of [1, 2, 3]) {
    if (!stateModels.has(stateCode)) {
      throw new Error(`Missing MLR coefficients for state ${stateCode}.`);
    }
  }

  const claimStateIndex = claimIndex("Initial_State_Code");
  const policyIdIndex = claimIndex("Policy_ID");
  const smedIndex = claimIndex("S_med");
  const minMonthlyCost = mlr.min_monthly_cost_php;
  const r4ProxyMultiplier = mlr.catastrophic_r4_proxy_mult;
  if (
    !Number.isFinite(minMonthlyCost) ||
    minMonthlyCost < 0 ||
    !Number.isFinite(r4ProxyMultiplier) ||
    r4ProxyMultiplier < 0
  ) {
    throw new Error("Invalid MLR minimum cost or R4 proxy multiplier.");
  }

  return (claimRow) => {
    const policyId = claimRow[policyIdIndex] || "unknown policy";
    const initialState = readFiniteNumber(
      claimRow,
      claimStateIndex,
      `Initial_State_Code for ${policyId}`,
    );
    if (!Number.isInteger(initialState) || initialState < 1 || initialState > 4) {
      throw new Error(`Invalid initial state ${initialState} for ${policyId}.`);
    }

    const rawSmed = readFiniteNumber(claimRow, smedIndex, `S_med for ${policyId}`);
    const monthlyCosts = [1, 2, 3].map((stateCode) => {
      const bounds = mlr.state_smed_bounds[String(stateCode)];
      if (!bounds) {
        throw new Error(`Missing S_med bounds for MLR state ${stateCode}.`);
      }
      const scoreSmed = mlr.clamp_counterfactual_smed
        ? Math.min(bounds[1], Math.max(bounds[0], rawSmed))
        : rawSmed;
      const model = stateModels.get(stateCode)!;
      const componentPrediction = (component: MlrComponentModel) =>
        Math.max(
          0,
          component.intercept +
            component.terms.reduce((total, term) => {
              const featureValue =
                term.feature === "S_med"
                  ? scoreSmed
                  : readFiniteNumber(
                      claimRow,
                      term.claimIndex,
                      `${term.feature} for ${policyId}`,
                    );
              return total + term.coefficient * featureValue;
            }, 0),
        );

      return Math.max(
        minMonthlyCost,
        componentPrediction(model.routine) +
          componentPrediction(model.inpatient),
      );
    });

    if (mlr.enforce_counterfactual_monotonicity) {
      if (initialState === 1) {
        monthlyCosts[1] = Math.max(monthlyCosts[1], monthlyCosts[0]);
        monthlyCosts[2] = Math.max(monthlyCosts[2], monthlyCosts[1]);
      } else if (initialState === 2) {
        monthlyCosts[0] = Math.min(monthlyCosts[0], monthlyCosts[1]);
        monthlyCosts[2] = Math.max(monthlyCosts[2], monthlyCosts[1]);
      } else if (initialState === 3) {
        monthlyCosts[1] = Math.min(monthlyCosts[1], monthlyCosts[2]);
        monthlyCosts[0] = Math.min(monthlyCosts[0], monthlyCosts[1]);
      } else {
        monthlyCosts[1] = Math.max(monthlyCosts[1], monthlyCosts[0]);
        monthlyCosts[2] = Math.max(monthlyCosts[2], monthlyCosts[1]);
      }
    }
    const stateCosts = [
      monthlyCosts[0],
      monthlyCosts[1],
      monthlyCosts[2],
      monthlyCosts[2] * r4ProxyMultiplier,
    ];

    let probabilities = [0, 0, 0, 0];
    probabilities[initialState - 1] = 1;
    let expectedGrossClaim = 0;
    for (let month = 0; month < horizon; month += 1) {
      expectedGrossClaim += probabilities.reduce(
        (total, probability, state) => total + probability * stateCosts[state],
        0,
      );
      if (month < horizon - 1) {
        probabilities = transitions.map((_, nextState) =>
          probabilities.reduce(
            (total, probability, currentState) =>
              total +
              probability * transitions[currentState][nextState],
            0,
          ),
        );
      }
    }
    return expectedGrossClaim;
  };
}

function buildStaticDatasetAggregates(): Omit<
  DashboardDatasetPayload,
  "recentSubmissions"
> {
  const claimsCsv = readCsvRows("df_claims.csv");
  const adminCsv = readCsvRows("df_admin.csv");
  const pricingCsv = readCsvRows("student_pricing_results.csv");
  const mcCsv = readCsvRows("portfolio_mc_summary.csv");
  const coefCsv = readCsvRows("mlr_stage3_coefficients.csv");
  const mlrConfigPath = path.join(
    process.cwd(),
    "analysis",
    "pricing",
    "config",
    "markov_and_mlr.json",
  );
  const modelConfig = JSON.parse(
    fs.readFileSync(mlrConfigPath, "utf-8"),
  ) as DashboardMlrConfig;
  const scoreExpectedAnnualGrossClaim = createMlrExpectedAnnualScorer(
    claimsCsv.headers,
    coefCsv.headers,
    coefCsv.rows,
    modelConfig,
  );

  const cIdx = (col: string) => claimsCsv.headers.indexOf(col);
  const aIdx = (col: string) => adminCsv.headers.indexOf(col);
  const pIdx = (col: string) => pricingCsv.headers.indexOf(col);
  const mIdx = (col: string) => mcCsv.headers.indexOf(col);
  const kIdx = (col: string) => coefCsv.headers.indexOf(col);

  // Portfolio MC summary
  const mcRow = mcCsv.rows[0];
  const portfolioMc = {
    insurableStudents: Number(mcRow[mIdx("Insurable_Students")]),
    totalGrossPremium: Number(mcRow[mIdx("Total_Gross_Premium_PHP")]),
    expectedNetClaims: Number(mcRow[mIdx("Expected_Net_Claims_PHP")]),
    expectedMlrPct: Number(mcRow[mIdx("Expected_MLR_Pct")]),
    p95MlrPct: Number(mcRow[mIdx("P95_MLR_Pct")]),
    p99MlrPct: Number(mcRow[mIdx("P99_MLR_Pct")]),
    tvar99MlrPct: Number(mcRow[mIdx("TVaR99_MLR_Pct")]),
  };

  // Indices for df_claims
  const iPolicy = cIdx("Policy_ID");
  const iCollege = cIdx("College_Faculty");
  const iAge = cIdx("Age");
  const iSex = cIdx("Sex");
  const iBmi = cIdx("BMI");
  const iCond = cIdx("Primary_Medical_Condition");
  const iTob = cIdx("Tobacco_or_Vape_Use");
  const iAlc = cIdx("Alcohol_Use");
  const iHobby = cIdx("Extreme_Hobby_Participation");
  const iPlace = cIdx("Academic_Placement_Type");
  const iSport = cIdx("Varsity_or_Contact_Sport");
  const iPhil = cIdx("PhilHealth_Konsulta_Active");
  const iHmo = cIdx("Parent_HMO_Dependent");
  const iTier = cIdx("Selected_Plan_Tier");
  const iTerm = cIdx("Policy_Term");
  const iStateCode = cIdx("Initial_State_Code");
  const iStateLabel = cIdx("Initial_State_S0");
  const iBioFlag = cIdx("Biometric_Verify_Flag");
  const iElig = cIdx("Insurable_Eligible");
  const iOpVisits = cIdx("Sim_OP_Visits_12m");
  const iHospEvents = cIdx("Sim_Hosp_Events_12m");
  const iOpClaim = cIdx("Annual_Outpatient_Claim_PHP");
  const iRxClaim = cIdx("Annual_Pharmacy_Claim_PHP");
  const iIpClaim = cIdx("Annual_Inpatient_Claim_PHP");
  const iGrossClaim = cIdx("Annual_Gross_Claim_PHP");
  const iMonthlyClaim = cIdx("Monthly_Gross_Claim_PHP");

  // Indices for df_admin
  const iaPayer = aIdx("Payer_Identity");
  const iaGuard = aIdx("Under_18_Guardian_Consent");
  const iaDpa = aIdx("DPA_Automated_Scoring_Consent");

  let compliantCohort = 0;
  let declinedR4Count = 0;
  let biometricVerifyFlags = 0;
  let zeroClaimCount = 0;

  const stateAgg = new Map<
    string,
    {
      code: number;
      count: number;
      gross: number;
      monthly: number;
      op: number;
      rx: number;
      ip: number;
      zero: number;
    }
  >();
  const ageMap = new Map<number, AgeRiskRow>();
  const sexMap = new Map<string, { count: number; gross: number }>();
  const bmiBuckets = [
    { label: "<16.0", min: -Infinity, max: 16, count: 0, gross: 0 },
    { label: "16.0–18.4", min: 16, max: 18.5, count: 0, gross: 0 },
    { label: "18.5–24.9", min: 18.5, max: 25, count: 0, gross: 0 },
    { label: "25.0–29.9", min: 25, max: 30, count: 0, gross: 0 },
    { label: "30.0–34.9", min: 30, max: 35, count: 0, gross: 0 },
    { label: "35.0+", min: 35, max: Infinity, count: 0, gross: 0 },
  ];
  const condMap = new Map<
    string,
    { count: number; gross: number; op: number; rx: number; ip: number }
  >();
  const collegeMap = new Map<
    string,
    { count: number; insurable: number; declined: number; gross: number }
  >();

  const dpaCounts = new Map<string, number>();
  const guardCounts = new Map<string, number>();
  const payerCounts = new Map<string, number>();
  const tierCounts = new Map<string, number>();
  const termCounts = new Map<string, number>();
  let philYes = 0;
  let philNo = 0;
  let hmoYes = 0;
  let hmoNo = 0;

  const severityBuckets = [
    { label: "₱0", count: 0 },
    { label: "₱1–2.5k", count: 0 },
    { label: "₱2.5k–5k", count: 0 },
    { label: "₱5k–10k", count: 0 },
    { label: "₱10k–25k", count: 0 },
    { label: "₱25k–50k", count: 0 },
    { label: "₱50k–100k", count: 0 },
    { label: "₱100k+", count: 0 },
  ];

  const expMaps = {
    tobacco: new Map<string, { count: number; gross: number }>(),
    alcohol: new Map<string, { count: number; gross: number }>(),
    placement: new Map<string, { count: number; gross: number }>(),
    sport: new Map<string, { count: number; gross: number }>(),
    extremeHobby: new Map<string, { count: number; gross: number }>(),
  };

  const opVisitsMap = new Map<string, number>();
  const hospEventsMap = new Map<string, number>();
  const cohortHighlights: DashboardDatasetPayload["cohortHighlights"] = [];

  const incExp = (
    m: Map<string, { count: number; gross: number }>,
    key: string,
    gross: number,
  ) => {
    const cur = m.get(key) || { count: 0, gross: 0 };
    cur.count += 1;
    cur.gross += gross;
    m.set(key, cur);
  };

  for (let i = 0; i < claimsCsv.rows.length; i++) {
    const row = claimsCsv.rows[i];
    const adminRow = adminCsv.rows[i];

    const age = Number(row[iAge]);
    const sex = row[iSex];
    const bmi = Number(row[iBmi]);
    const cond = row[iCond];
    const college = row[iCollege];
    const stateLabel = row[iStateLabel];
    const stateCode = Number(row[iStateCode]);
    const eligible = row[iElig] === "True";
    const bioFlag = row[iBioFlag] === "True";
    const op = Number(row[iOpClaim]);
    const rx = Number(row[iRxClaim]);
    const ip = Number(row[iIpClaim]);
    const gross = Number(row[iGrossClaim]);
    const monthly = Number(row[iMonthlyClaim]);
    const expectedAnnualGrossClaim = scoreExpectedAnnualGrossClaim(row);

    const dpa = adminRow?.[iaDpa] || "Unknown";
    const guard = adminRow?.[iaGuard] || "Not Applicable";
    const payer = adminRow?.[iaPayer] || "Unknown";

    if (dpa === "Yes" && (age >= 18 || guard === "Yes")) {
      compliantCohort += 1;
    }
    if (!eligible) declinedR4Count += 1;
    if (bioFlag) biometricVerifyFlags += 1;
    if (gross === 0) zeroClaimCount += 1;

    // State aggregate
    const stEntry = stateAgg.get(stateLabel) || {
      code: stateCode,
      count: 0,
      gross: 0,
      monthly: 0,
      op: 0,
      rx: 0,
      ip: 0,
      zero: 0,
    };
    stEntry.count += 1;
    stEntry.gross += gross;
    stEntry.monthly += monthly;
    stEntry.op += op;
    stEntry.rx += rx;
    stEntry.ip += ip;
    if (gross === 0) stEntry.zero += 1;
    stateAgg.set(stateLabel, stEntry);

    // Age x State
    const ageRow = ageMap.get(age) || {
      age: String(age),
      Low: 0,
      Moderate: 0,
      High: 0,
      Critical: 0,
    };
    if (stateCode === 1) ageRow.Low += 1;
    else if (stateCode === 2) ageRow.Moderate += 1;
    else if (stateCode === 3) ageRow.High += 1;
    else ageRow.Critical += 1;
    ageMap.set(age, ageRow);

    // Sex
    incExp(sexMap, sex, gross);

    // BMI buckets
    for (const b of bmiBuckets) {
      if (bmi >= b.min && bmi < b.max) {
        b.count += 1;
        b.gross += gross;
        break;
      }
    }

    // Condition
    const cEntry = condMap.get(cond) || {
      count: 0,
      gross: 0,
      op: 0,
      rx: 0,
      ip: 0,
    };
    cEntry.count += 1;
    cEntry.gross += gross;
    cEntry.op += op;
    cEntry.rx += rx;
    cEntry.ip += ip;
    condMap.set(cond, cEntry);

    // College
    const colEntry = collegeMap.get(college) || {
      count: 0,
      insurable: 0,
      declined: 0,
      gross: 0,
    };
    colEntry.count += 1;
    if (eligible) colEntry.insurable += 1;
    else colEntry.declined += 1;
    colEntry.gross += gross;
    collegeMap.set(college, colEntry);

    // Consents & Admin
    dpaCounts.set(dpa, (dpaCounts.get(dpa) || 0) + 1);
    guardCounts.set(guard, (guardCounts.get(guard) || 0) + 1);
    payerCounts.set(payer, (payerCounts.get(payer) || 0) + 1);
    tierCounts.set(row[iTier], (tierCounts.get(row[iTier]) || 0) + 1);
    termCounts.set(row[iTerm], (termCounts.get(row[iTerm]) || 0) + 1);

    if (row[iPhil] === "Yes") philYes += 1;
    else philNo += 1;
    if (row[iHmo] === "Yes") hmoYes += 1;
    else hmoNo += 1;

    // Claim severity buckets
    if (gross === 0) severityBuckets[0].count += 1;
    else if (gross <= 2500) severityBuckets[1].count += 1;
    else if (gross <= 5000) severityBuckets[2].count += 1;
    else if (gross <= 10000) severityBuckets[3].count += 1;
    else if (gross <= 25000) severityBuckets[4].count += 1;
    else if (gross <= 50000) severityBuckets[5].count += 1;
    else if (gross <= 100000) severityBuckets[6].count += 1;
    else severityBuckets[7].count += 1;

    // Exposure factors
    incExp(expMaps.tobacco, row[iTob], gross);
    incExp(expMaps.alcohol, row[iAlc], gross);
    incExp(expMaps.placement, row[iPlace], gross);
    incExp(expMaps.sport, row[iSport], gross);
    incExp(expMaps.extremeHobby, row[iHobby], gross);

    // Visit & Hospitalization frequency
    const opV = Number(row[iOpVisits]);
    const opKey = opV >= 8 ? "8+" : String(opV);
    opVisitsMap.set(opKey, (opVisitsMap.get(opKey) || 0) + 1);

    const hospV = Number(row[iHospEvents]);
    const hospKey = hospV >= 3 ? "3+" : String(hospV);
    hospEventsMap.set(hospKey, (hospEventsMap.get(hospKey) || 0) + 1);

    if (i < 6) {
      cohortHighlights.push({
        policyId: row[iPolicy],
        college: COLLEGE_SHORT_NAMES[college] || college,
        state: stateLabel,
        planTier: row[iTier],
        expectedAnnualGrossClaim,
      });
    }
  }

  const totalCohort = claimsCsv.rows.length;
  const stateOrder = ["Low (R1)", "Moderate (R2)", "High (R3)", "Critical (R4)"];

  const riskStates: RiskStateStat[] = stateOrder.map((state) => {
    const s = stateAgg.get(state)!;
    return {
      state,
      code: s.code,
      count: s.count,
      pct: Math.round((s.count / totalCohort) * 1000) / 10,
      meanAnnualClaim: Math.round(s.gross / s.count),
      meanMonthlyClaim: Math.round(s.monthly / s.count),
      zeroClaimPct: Math.round((s.zero / s.count) * 1000) / 10,
    };
  });

  const claimsByCategoryAndState: CategoryByStateRow[] = stateOrder.map((state) => {
    const s = stateAgg.get(state)!;
    return {
      state,
      outpatientTotal: Math.round(s.op),
      pharmacyTotal: Math.round(s.rx),
      inpatientTotal: Math.round(s.ip),
      outpatientMean: Math.round(s.op / s.count),
      pharmacyMean: Math.round(s.rx / s.count),
      inpatientMean: Math.round(s.ip / s.count),
      totalMean: Math.round(s.gross / s.count),
    };
  });

  const ageByRiskState = Array.from(ageMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, v]) => v);

  const sexBreakdown = Array.from(sexMap.entries()).map(([sex, v]) => ({
    sex,
    count: v.count,
    meanAnnualClaim: Math.round(v.gross / v.count),
  }));

  const bmiDistribution = bmiBuckets.map((b) => ({
    bucket: b.label,
    count: b.count,
    meanAnnualClaim: b.count ? Math.round(b.gross / b.count) : 0,
  }));

  const allConditionStats: ConditionStat[] = Array.from(condMap.entries()).map(
    ([condition, v]) => ({
      condition,
      count: v.count,
      meanAnnualClaim: Math.round(v.gross / v.count),
      totalAnnualClaim: Math.round(v.gross),
      outpatientMean: Math.round(v.op / v.count),
      pharmacyMean: Math.round(v.rx / v.count),
      inpatientMean: Math.round(v.ip / v.count),
    }),
  );

  const noneConditionStat = allConditionStats.find(
    (c) => c.condition === "None",
  ) || {
    condition: "None",
    count: 0,
    meanAnnualClaim: 0,
    totalAnnualClaim: 0,
    outpatientMean: 0,
    pharmacyMean: 0,
    inpatientMean: 0,
  };

  const topMedicalConditions = allConditionStats
    .filter((c) => c.condition !== "None")
    .sort((a, b) => b.count - a.count);

  const topConditionsByClaim = [...allConditionStats]
    .sort((a, b) => b.meanAnnualClaim - a.meanAnnualClaim)
    .slice(0, 10);

  const collegeBreakdown: CollegeStat[] = Array.from(collegeMap.entries())
    .map(([college, v]) => ({
      college,
      shortName: COLLEGE_SHORT_NAMES[college] || college,
      count: v.count,
      insurableCount: v.insurable,
      declinedCount: v.declined,
      totalAnnualClaim: Math.round(v.gross),
      meanAnnualClaim: Math.round(v.gross / v.count),
    }))
    .sort((a, b) => b.count - a.count);

  const mapToSortedCounts = (m: Map<string, number>) =>
    Array.from(m.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

  const toExposureRows = (
    m: Map<string, { count: number; gross: number }>,
  ): ExposureClaimRow[] =>
    Array.from(m.entries())
      .map(([label, v]) => ({
        label,
        count: v.count,
        meanAnnualClaim: Math.round(v.gross / v.count),
      }))
      .sort((a, b) => b.meanAnnualClaim - a.meanAnnualClaim);

  const opVisitKeys = ["0", "1", "2", "3", "4", "5", "6", "7", "8+"];
  const opVisitDistribution = opVisitKeys.map((bucket) => ({
    bucket,
    count: opVisitsMap.get(bucket) || 0,
  }));

  const hospKeys = ["0", "1", "2", "3+"];
  const hospEventDistribution = hospKeys.map((bucket) => ({
    bucket,
    count: hospEventsMap.get(bucket) || 0,
  }));

  // Student Pricing Results aggregations
  const ipState = pIdx("Initial_State_S0");
  const ipStateCode = pIdx("Initial_State_Code");
  const ipTier = pIdx("Selected_Plan_Tier");
  const ipAv = pIdx("AV_Factor");
  const ipCob = pIdx("COB_Discount");
  const ipRiders = pIdx("Active_Rider_Count");
  const ipRiderPure = pIdx("Rider_Pure_PHP");
  const ipExpNet = pIdx("Expected_Net_Claim_PHP");
  const ipPure = pIdx("Pure_Premium_PHP");
  const ipGross = pIdx("Gross_Premium_PHP");
  const ipMonthly = pIdx("Monthly_Gross_Premium_PHP");

  const tierAgg = new Map<
    string,
    {
      count: number;
      av: number;
      monthly: number;
      gross: number;
      netClaim: number;
      pure: number;
    }
  >();
  const tierStateAgg = new Map<
    string,
    {
      state: string;
      tier: string;
      count: number;
      monthly: number;
      gross: number;
      netClaim: number;
      pure: number;
    }
  >();
  const cobAgg = new Map<
    string,
    { discountPct: number; count: number; monthly: number; gross: number }
  >();
  const riderAgg = new Map<
    number,
    { count: number; monthly: number; riderPure: number }
  >();

  for (const row of pricingCsv.rows) {
    const state = row[ipState];
    const stateCode = Number(row[ipStateCode]);
    const tier = row[ipTier];
    const av = Number(row[ipAv]);
    const cob = Number(row[ipCob]);
    const riders = Number(row[ipRiders]);
    const riderPure = Number(row[ipRiderPure]);
    const netClaim = Number(row[ipExpNet]);
    const pure = Number(row[ipPure]);
    const gross = Number(row[ipGross]);
    const monthly = Number(row[ipMonthly]);

    // Tier
    const tCur = tierAgg.get(tier) || {
      count: 0,
      av,
      monthly: 0,
      gross: 0,
      netClaim: 0,
      pure: 0,
    };
    tCur.count += 1;
    tCur.monthly += monthly;
    tCur.gross += gross;
    tCur.netClaim += netClaim;
    tCur.pure += pure;
    tierAgg.set(tier, tCur);

    // Tier x State
    const tsKey = `${state}__${tier}`;
    const tsCur = tierStateAgg.get(tsKey) || {
      state,
      tier,
      count: 0,
      monthly: 0,
      gross: 0,
      netClaim: 0,
      pure: 0,
    };
    tsCur.count += 1;
    tsCur.monthly += monthly;
    tsCur.gross += gross;
    tsCur.netClaim += netClaim;
    tsCur.pure += pure;
    tierStateAgg.set(tsKey, tsCur);

    // COB
    const cobPct = Math.round(cob * 100);
    const cobLabel =
      cobPct === 0
        ? "No COB (0%)"
        : cobPct === 12
          ? "PhilHealth Only (12%)"
          : cobPct === 25
            ? "Parent HMO Only (25%)"
            : "Dual COB Capped (35%)";
    const cCur = cobAgg.get(cobLabel) || {
      discountPct: cobPct,
      count: 0,
      monthly: 0,
      gross: 0,
    };
    cCur.count += 1;
    cCur.monthly += monthly;
    cCur.gross += gross;
    cobAgg.set(cobLabel, cCur);

    // Riders
    const rCur = riderAgg.get(riders) || { count: 0, monthly: 0, riderPure: 0 };
    rCur.count += 1;
    rCur.monthly += monthly;
    rCur.riderPure += riderPure;
    riderAgg.set(riders, rCur);

  }

  const tierOrder = ["Basic", "Standard", "Plus"];
  const tierSummary: TierSummaryRow[] = tierOrder.map((tier) => {
    const t = tierAgg.get(tier)!;
    return {
      tier,
      count: t.count,
      avFactor: t.av,
      meanMonthlyPremium: Math.round((t.monthly / t.count) * 100) / 100,
      meanGrossPremium: Math.round((t.gross / t.count) * 100) / 100,
      meanExpectedNetClaim: Math.round((t.netClaim / t.count) * 100) / 100,
      impliedMlrPct: Math.round((t.pure / t.gross) * 10000) / 100,
    };
  });

  const insurableStates = ["Low (R1)", "Moderate (R2)", "High (R3)"];
  const tierByStateMatrix: TierStateRow[] = [];
  for (const state of insurableStates) {
    for (const tier of tierOrder) {
      const ts = tierStateAgg.get(`${state}__${tier}`);
      if (ts) {
        tierByStateMatrix.push({
          state,
          tier,
          count: ts.count,
          meanMonthlyPremium: Math.round((ts.monthly / ts.count) * 100) / 100,
          meanGrossPremium: Math.round((ts.gross / ts.count) * 100) / 100,
          meanExpectedNetClaim: Math.round((ts.netClaim / ts.count) * 100) / 100,
          impliedMlrPct: Math.round((ts.pure / ts.gross) * 10000) / 100,
        });
      }
    }
  }

  const cobBreakdown: CobBreakdownRow[] = Array.from(cobAgg.entries())
    .map(([label, v]) => ({
      label,
      discountPct: v.discountPct,
      count: v.count,
      meanMonthlyPremium: Math.round((v.monthly / v.count) * 100) / 100,
      meanGrossPremium: Math.round((v.gross / v.count) * 100) / 100,
    }))
    .sort((a, b) => a.discountPct - b.discountPct);

  const riderBreakdown = Array.from(riderAgg.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([riders, v]) => ({
      riders: riders === 0 ? "0 Riders" : riders === 1 ? "1 Rider" : `${riders} Riders`,
      count: v.count,
      meanMonthlyPremium: Math.round((v.monthly / v.count) * 100) / 100,
      meanRiderPure: Math.round((v.riderPure / v.count) * 100) / 100,
    }));

  // MLR Stage 3 Coefficients
  const featureMeta = [
    { col: "Age", label: "Age (yrs)" },
    { col: "Sex_Female", label: "Female Sex" },
    { col: "BMI", label: "BMI" },
    { col: "S_med", label: "S_med Risk Score" },
    { col: "Prior_1Yr_Outpatient_Consults", label: "Prior 1Y OP Consults" },
    { col: "Prior_2Yr_Hospitalizations", label: "Prior 2Y Hospitalizations" },
    { col: "MaintMed_Flag", label: "Maintenance Meds" },
    { col: "Tob_Code", label: "Tobacco Code" },
  ];

  const mlrCoefficients: MlrCoefRow[] = coefCsv.rows.map((row) => ({
    stateCode: Number(row[kIdx("State_Code")]),
    stateLabel: row[kIdx("State_Label")],
    nTrain: Number(row[kIdx("N_Train")]),
    intercept: Number(row[kIdx("Intercept")]),
    routineIntercept: Number(row[kIdx("Routine_Intercept")]),
    inpatientIntercept: Number(row[kIdx("Inpatient_Intercept")]),
    features: featureMeta.map((f) => ({
      feature: f.col,
      label: f.label,
      total: Number(row[kIdx(f.col)]),
      routine: Number(row[kIdx(`Routine_${f.col}`)]),
      inpatient: Number(row[kIdx(`Inpatient_${f.col}`)]),
    })),
  }));

  return {
    kpis: {
      totalCohort,
      compliantCohort,
      insurablePricingCount: portfolioMc.insurableStudents,
      declinedR4Count,
      biometricVerifyFlags,
      zeroClaimPct: Math.round((zeroClaimCount / totalCohort) * 1000) / 10,
      totalGrossPremium: portfolioMc.totalGrossPremium,
      expectedNetClaims: portfolioMc.expectedNetClaims,
      expectedMlrPct: portfolioMc.expectedMlrPct,
      p95MlrPct: portfolioMc.p95MlrPct,
      p99MlrPct: portfolioMc.p99MlrPct,
      tvar99MlrPct: portfolioMc.tvar99MlrPct,
    },
    cohortAndRisk: {
      riskStates,
      ageByRiskState,
      sexBreakdown,
      bmiDistribution,
      noneConditionStat,
      topMedicalConditions,
      collegeBreakdown,
      consentsAndAdmin: {
        dpaConsent: mapToSortedCounts(dpaCounts),
        guardianConsent: mapToSortedCounts(guardCounts),
        payerIdentity: mapToSortedCounts(payerCounts),
        planTiers: mapToSortedCounts(tierCounts),
        policyTerms: mapToSortedCounts(termCounts),
        cobFlags: [
          { label: "PhilHealth Konsulta", yes: philYes, no: philNo },
          { label: "Parent HMO Dependent", yes: hmoYes, no: hmoNo },
        ],
      },
    },
    claimsAnalysis: {
      claimsByCategoryAndState,
      claimSeverityBuckets: severityBuckets.map((b) => ({
        bucket: b.label,
        count: b.count,
      })),
      topConditionsByClaim,
      exposureFactors: {
        tobacco: toExposureRows(expMaps.tobacco),
        alcohol: toExposureRows(expMaps.alcohol),
        placement: toExposureRows(expMaps.placement),
        sport: toExposureRows(expMaps.sport),
        extremeHobby: toExposureRows(expMaps.extremeHobby),
      },
      opVisitDistribution,
      hospEventDistribution,
    },
    pricingAndActuarial: {
      tierSummary,
      tierByStateMatrix,
      cobBreakdown,
      riderBreakdown,
      mlrCoefficients,
    },
    cohortHighlights,
  };
}

function readRecentSubmissions(): RecentSubmission[] {
  try {
    const infoPath = path.join(process.cwd(), "src", "data", "info.json");
    if (!fs.existsSync(infoPath)) return [];
    const parsed = JSON.parse(fs.readFileSync(infoPath, "utf-8"));
    const profiles = Object.values(parsed?.profiles || {}) as any[];
    return profiles
      .slice(-6)
      .reverse()
      .map((p) => ({
        id: String(p.id || p.Policy_ID || Math.random()),
        policyId: String(p.Policy_ID || "Pending"),
        college:
          COLLEGE_SHORT_NAMES[p.collegeFaculty] ||
          p.collegeFaculty ||
          "UST Student",
        yearLevel: p.yearLevel || "—",
        age: String(p.age || "—"),
        planTier: p.selectedPlanTier || "Standard",
        status:
          p.dpaConsent === "Yes" &&
          (Number(p.age) >= 18 || p.under18GuardianConsent === "Yes")
            ? "Submitted"
            : "Pending Consent",
        createdAt: p.createdAt,
      }));
  } catch {
    return [];
  }
}

const globalForDashboard = globalThis as typeof globalThis & {
  __tigerCareDashboardStaticCache?: Omit<
    DashboardDatasetPayload,
    "recentSubmissions"
  >;
};

export function getDashboardDatasetPayload(): DashboardDatasetPayload {
  if (!globalForDashboard.__tigerCareDashboardStaticCache) {
    globalForDashboard.__tigerCareDashboardStaticCache =
      buildStaticDatasetAggregates();
  }
  return {
    ...globalForDashboard.__tigerCareDashboardStaticCache,
    recentSubmissions: readRecentSubmissions(),
  };
}
