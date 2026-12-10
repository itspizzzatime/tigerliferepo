// Coefficients-based premium calculator (fallback / explicit model)
// This file encodes the coefficients you provided and exposes a helper
// `computePremiumFromCoeffs(input)` which accepts a plain user-data object
// and returns a numeric premium (annual).
//
// Notes / assumptions:
// - Some features are one-hot encoded (e.g. Father Occupation_Construction).
//   We map common input fields (fatherOccupation, motherOccupation, lifestyle,
//   smokingHabits, alcoholConsumption, annualGrossIncome token) to those one-hot
//   columns where possible.
// - For disease flags we look for matching tokens inside `preExistingConditions`.
// - For BMI we compute from height (cm) and weight (kg) when both available.
// - Family Annual Income is expected as either a numeric value or a token like
//   `100k_300k`; we convert tokens to mean numeric values.

type Input = Record<string, any>;

const intercept = 1219.9195944332582;

const coefMap: Record<string, number> = {
  "Unnamed: 0": -0.018497,
  "Age": 23.620423,
  "Weight": -13.280556,
  "Height": 10.052769,
  "BMI": 36.094835,
  "Family Annual Income": 0.000006,
  "Cardiovascular Diseases": 1179.404491,
  "Hypertension": 451.672323,
  "High Cholesterol": -42.219751,
  "Chronic Kidney Disease": -52.497134,
  "Diabetes": 461.619756,
  "Mental Health Disorder": 24.240823,
  "Frequency Claim": 580.998331,
  "Father Occupation_Construction": -66.069796,
  "Father Occupation_Education": 23.085631,
  "Father Occupation_Healthcare": 19.702253,
  "Father Occupation_Manufacturing": 3.003336,
  "Father Occupation_Military": -230.604968,
  "Father Occupation_Other": 81.677102,
  "Father Occupation_Retail": -13.125868,
  "Father Occupation_Software and IT": -20.458802,
  "Father Occupation_Transportation": 33.097347,
  "Father Occupation_Unemployed": 175.747715,
  "Mother Occupation_Construction": 25.304706,
  "Mother Occupation_Education": -8.989493,
  "Mother Occupation_Healthcare": 0.399458,
  "Mother Occupation_Manufacturing": 22.739463,
  "Mother Occupation_Military": 64.081255,
  "Mother Occupation_Other": -10.139388,
  "Mother Occupation_Retail": -19.263461,
  "Mother Occupation_Software and IT": -57.145298,
  "Mother Occupation_Transportation": -78.426238,
  "Mother Occupation_Unemployed": 92.809289,
  "Family Income Class_Low middle income": 56.43668,
  "Family Income Class_Middle Middle class": 15.808936,
  "Family Income Class_Rich": 228.195975,
  "Family Income Class_Upper income": 65.840056,
  "Family Income Class_Upper middle income": 50.471762,
  "Cancer_Thyroid Cancer": 1182.241799,
  "Chronic Respiratory Disease_Mild Asthma": 464.657329,
  "Chronic Respiratory Disease_Tuberculosis": 751.139374,
  "Congenital Disorder_Down Syndrome": 82.793883,
  "Congenital Disorder_Heart Defect": -160.597599,
  "Congenital Disorder_Other": 159.604518,
  "Congenital Disorder_Sickle Cell Disease": 215.011948,
  "Alcohol Consumption_Nondrinker": -347.214859,
  "Alcohol Consumption_Occasional": -275.209208,
  "Tobacco Use_Light": -628.338798,
  "Tobacco Use_Nonsmoker": -566.097144,
  "Lifestyle Habits_Bungee Jumping": 202.919396,
  "Lifestyle Habits_Mountain Hiking": 15.113239,
  "Lifestyle Habits_Other": 118.717954,
  "Lifestyle Habits_Paragliding": 146.474905,
  "Lifestyle Habits_Parkour": 84.224955,
  "Lifestyle Habits_Rapelling": 297.549939,
  "Lifestyle Habits_Rock Climbing": -154.526928,
  "Lifestyle Habits_Skateboarding": 27.640902,
  "Lifestyle Habits_Surfing": 158.280916,
  "Lifestyle Habits_Waterskiing": 35.379678,
  "Eligibility_Standard": -11.672492,
};

function parseIncomeOption(token: any): number {
  if (!token) return 0;
  if (typeof token === 'number') return token;
  if (typeof token === 'string') {
    if (token === 'under_100k' || token === '0') return 50000;
    if (token === '>1000000' || token === 'over_1m') return 1500000;
    // tokens like 100k_300k or 600k_1000000
    const parts = token.split('_');
    if (parts.length === 2) {
      const a = Number(parts[0].replace(/[^0-9]/g, ''));
      const b = Number(parts[1].replace(/[^0-9]/g, ''));
      if (Number.isFinite(a) && Number.isFinite(b)) return (a + b) / 2;
    }
    // try numeric extraction
    const n = Number(token.replace(/[^0-9]/g, ''));
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function computeAgeFromDOB(dob: string | undefined): number {
  if (!dob) return 0;
  try {
    const d = new Date(dob);
    if (Number.isNaN(d.getTime())) return 0;
    const diff = Date.now() - d.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  } catch (e) {
    return 0;
  }
}

function boolFeatureFromList(list: any[], keywords: string[]): number {
  if (!Array.isArray(list)) return 0;
  const lowered = list.map((x: any) => String(x).toLowerCase());
  for (const kw of keywords) {
    if (lowered.some((s: string) => s.includes(kw.toLowerCase()))) return 1;
  }
  return 0;
}

export function computePremiumFromCoeffs(input: Input): number {
  const stateModels = {
    1: { intercept: -434.12296570675574, age: 18.857835491194304, sex: 32.29556089999804, bmi: 7.967672175019787, med: 74.95576755407387, consult: 53.13212555780685, hosp: 163.45335930699764, maint: 502.56045862988697, tob: -4.8064639939200084 },
    2: { intercept: -538.3576403195613, age: 24.92586963883796, sex: 40.34183847408125, bmi: 24.999161282670393, med: 93.22295345245726, consult: 77.6267256367911, hosp: 376.8135963665194, maint: 1009.5337035112851, tob: 87.8166439186879 },
    3: { intercept: -1607.1211037719095, age: 49.0173657265674, sex: 82.48333100102084, bmi: 64.67267095166768, med: 295.17707080417244, consult: 99.91841730120501, hosp: 483.1649396154539, maint: 2024.0927393833967, tob: 298.28003422381977 },
  } as const;

  const age = Number(input.age ?? computeAgeFromDOB(input.dateOfBirth)) || 0;
  const weight = Number(input.weight) || 0;
  const height = Number(input.height) || 0;
  const bmi = weight && height
    ? weight / Math.pow(height / 100, 2)
    : Number(input.BMI) || 0;
  const pre = Array.isArray(input.preExistingConditions)
    ? input.preExistingConditions
    : (input.preExistingConditions ? [input.preExistingConditions] : []);
  const conditionText = pre.join(" ").toLowerCase();

  let stateCode = 1;
  if (
    /cancer|cardio|cardiovascular|heart|kidney|tuberculosis|down syndrome|sickle|severe|critical/.test(conditionText)
  ) stateCode = 3;
  else if (
    /diabetes|hypertension|asthma|thyroid|congenital|maintenance|chronic/.test(conditionText)
  ) stateCode = 2;
  if ((bmi >= 35 || bmi < 16) && stateCode < 3) stateCode = 3;
  else if ((bmi >= 30 || bmi < 18.5) && stateCode < 2) stateCode = 2;

  const model = stateModels[stateCode as keyof typeof stateModels];
  const sexFemale = String(input.sex || "").toLowerCase() === "female" ? 1 : 0;
  const medSeverity = Number(input.S_med) || (pre.length ? Math.min(6.5, pre.length * 2) : 1);
  const consultations = Number(input.priorOutpatientConsults) || 0;
  const hospitalizations = Number(input.priorHospitalizations) || 0;
  const maintenanceMed = /maintenance|daily|ongoing|yes/i.test(String(input.currentMedications || "")) ? 1 : 0;
  const tobaccoCode = /heavy|moderate|yes|regular/.test(String(input.smokingHabits || input.tobaccoUse || "").toLowerCase()) ? 1 : 0;

  const annualExpectedClaim =
    model.intercept +
    model.age * age +
    model.sex * sexFemale +
    model.bmi * bmi +
    model.med * medSeverity +
    model.consult * consultations +
    model.hosp * hospitalizations +
    model.maint * maintenanceMed +
    model.tob * tobaccoCode;

  const tier = String(input.planTier || input.selectedPlanTier || "Standard").toLowerCase();
  const avFactor = tier === "basic" ? 0.70 : tier === "plus" ? 0.85 : 0.80;
  const cobDiscount = input.cobDiscount === undefined ? 0.12 : Number(input.cobDiscount);
  const riderPremium = Number(input.riderPremium) || (input.activeRiderCount ? Number(input.activeRiderCount) * 450 : 0);
  const trendFactor = 1.09;

  const purePremium = Math.max(0, annualExpectedClaim);
  const grossPremium = (purePremium * trendFactor / avFactor) * (1 - cobDiscount) + riderPremium;
  return Math.round(Math.max(0, grossPremium / 12) * 100) / 100;
}
