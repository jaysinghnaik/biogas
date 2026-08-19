import { 
  Animal, 
  FeedingRecord, 
  HealthObservation, 
  MilkRecord, 
  DungRecord, 
  WeatherData, 
  ModelPrediction, 
  RiskLevel, 
  ProductionStatus, 
  ConfidenceLevel, 
  AnimalObservation,
  ModelParameter
} from '../types';

/**
 * Baseline Milk Yield Range for Breeds commonly found in Nagpur / Vidarbha (in Liters/day)
 */
export const BREED_BASELINES: Record<string, { min: number; max: number; mean: number; peakDay: number; dryPeriodDays: number }> = {
  // Indigenous Cattle Breeds of Vidarbha / Maharashtra
  'Gaolao': { min: 4.0, max: 7.0, mean: 5.5, peakDay: 45, dryPeriodDays: 90 },
  'Gir': { min: 8.0, max: 13.0, mean: 10.5, peakDay: 55, dryPeriodDays: 60 },
  'Sahiwal': { min: 8.5, max: 14.0, mean: 11.0, peakDay: 50, dryPeriodDays: 60 },
  'Khillari': { min: 2.5, max: 4.5, mean: 3.5, peakDay: 40, dryPeriodDays: 120 },
  'Crossbred HF': { min: 12.0, max: 20.0, mean: 15.5, peakDay: 40, dryPeriodDays: 60 },
  'Crossbred Jersey': { min: 9.0, max: 15.0, mean: 12.0, peakDay: 45, dryPeriodDays: 60 },
  
  // Buffalo Breeds of Vidarbha
  'Nagpuri': { min: 6.0, max: 9.5, mean: 7.5, peakDay: 60, dryPeriodDays: 90 },
  'Murrah': { min: 9.0, max: 15.0, mean: 12.0, peakDay: 60, dryPeriodDays: 60 },
  'Pandharpuri': { min: 6.5, max: 10.0, mean: 8.0, peakDay: 50, dryPeriodDays: 75 },
  'Surti': { min: 5.5, max: 8.5, mean: 7.0, peakDay: 50, dryPeriodDays: 75 },

  // Default / Other
  'Local / Non-descript': { min: 2.0, max: 4.5, mean: 3.2, peakDay: 45, dryPeriodDays: 120 },
  'Other': { min: 4.0, max: 8.0, mean: 5.8, peakDay: 50, dryPeriodDays: 90 }
};

/**
 * Expected Dung Output Base (kg fresh dung / day) by species & body size
 */
export const BASE_DUNG_KG: Record<string, { min: number; max: number; mean: number }> = {
  'Cattle': { min: 12.0, max: 18.0, mean: 15.0 },
  'Buffalo': { min: 16.0, max: 24.0, mean: 20.0 },
  'Other': { min: 8.0, max: 14.0, mean: 11.0 }
};

/**
 * Calculate expected Dry Matter Intake (DMI) based on feeding practices
 * Typical Indian tropical forage dry matter:
 * Green fodder: ~20% DM
 * Dry fodder: ~90% DM
 * Concentrate: ~90% DM
 */
export function estimateDMI(feeding: FeedingRecord): number {
  const greenDM = feeding.greenFodderKg * 0.20;
  const dryDM = feeding.dryFodderKg * 0.90;
  const concentrateDM = feeding.concentrateKg * 0.90;
  const totalDMI = greenDM + dryDM + concentrateDM;
  return Math.round(totalDMI * 10) / 10;
}

/**
 * Lactation curve multiplier based on days since calving
 * Simplified Wood's curve / persistency function
 */
export function getLactationCurveFactor(daysInMilk: number | undefined): number {
  if (daysInMilk === undefined || daysInMilk <= 0) return 1.0;
  
  // Phase 1: Colostrum & Ascent (Day 1 - 45)
  if (daysInMilk <= 45) {
    return 0.75 + (0.35 * (daysInMilk / 45)); // Reaches ~1.10 at peak
  }
  // Phase 2: Peak Plateau (Day 45 - 90)
  if (daysInMilk <= 90) {
    return 1.10 - 0.05 * ((daysInMilk - 45) / 45); // ~1.05
  }
  // Phase 3: Decline / Mid-Late Lactation (Day 91 - 305)
  if (daysInMilk <= 305) {
    const declineDays = daysInMilk - 90;
    // ~7% decline per month (approx 0.0023 per day)
    return Math.max(0.35, 1.05 - (declineDays * 0.003));
  }
  // Late / Extended lactation (>305 days)
  return 0.35;
}

/**
 * Calculate expected thermal penalty on milk yield
 * For each point of THI above critical comfort (72 for cow, 70 for buffalo),
 * milk yield typically declines by 0.15 - 0.30 L/day
 */
export function calculateThermalMilkReduction(thi: number, species: string, meanPotential: number): number {
  const threshold = species === 'Buffalo' ? 70 : 72;
  if (thi <= threshold) return 0;

  const thiExcess = thi - threshold;
  // Non-linear thermal strain
  const reductionFraction = Math.min(0.35, (thiExcess * 0.015));
  return Math.round(meanPotential * reductionFraction * 10) / 10;
}

/**
 * Central Prediction Function (Observed vs Expected & Transparent Multi-Factor Attribution)
 */
export function runProductionPrediction(
  animal: Animal,
  feeding: FeedingRecord,
  health: HealthObservation,
  weather: WeatherData,
  observedMilk?: MilkRecord,
  observedDung?: DungRecord,
  historicalObservations: AnimalObservation[] = [],
  customParams?: Record<string, number>
): ModelPrediction {
  const isFemale = animal.sex === 'Female';
  const isLactating = isFemale && (animal.lactationStatus === 'Lactating' || animal.lactationStatus === 'Pregnant & Lactating');

  // 1. Get Breed Baseline
  const breedInfo = BREED_BASELINES[animal.breed] || BREED_BASELINES['Local / Non-descript'];
  let baseBreedMean = breedInfo.mean;
  let baseBreedMin = breedInfo.min;
  let baseBreedMax = breedInfo.max;

  // 2. Parity / Lactation Number Adjustment
  let parityMultiplier = 1.0;
  if (animal.lactationNumber === 1) parityMultiplier = 0.85; // Heifer 1st lactation ~85% of mature
  else if (animal.lactationNumber === 2) parityMultiplier = 0.95;
  else if (animal.lactationNumber && animal.lactationNumber >= 3 && animal.lactationNumber <= 6) parityMultiplier = 1.05; // Peak mature
  else if (animal.lactationNumber && animal.lactationNumber > 6) parityMultiplier = 0.90; // Old age decline

  // 3. Lactation Stage Adjustment
  const lactationFactor = getLactationCurveFactor(animal.daysSinceCalving);

  // 4. Feed & Nutrition Balance
  const dmi = estimateDMI(feeding);
  // Expected DMI for dairy cow/buffalo is roughly 2.5 - 3.2% of body weight (approx 9 - 13 kg DMI)
  const targetDMI = animal.species === 'Buffalo' ? 11.5 : (animal.weightKg ? (animal.weightKg * 0.028) : 10.0);
  const feedRatio = Math.max(0.5, Math.min(1.4, dmi / targetDMI));
  
  // Concentrate bonus/penalty: 1 kg balanced concentrate provides energy for ~1.8 - 2.0 L milk
  const concentrateScore = feeding.concentrateKg >= 2.5 ? 1.05 : (feeding.concentrateKg < 1.0 ? 0.85 : 0.95);
  const mineralMixtureBonus = feeding.mineralMixtureGrams >= 40 ? 1.02 : (feeding.mineralMixtureGrams === 0 ? 0.95 : 1.0);

  // 5. Heat Stress Thermal Penalty
  const thiReduction = calculateThermalMilkReduction(weather.thi, animal.species, baseBreedMean);

  // 6. Weighted Expected Milk Calculation
  // Combine Breed baseline + Individual History (if available)
  let expectedMilkMean = (baseBreedMean * parityMultiplier * lactationFactor * feedRatio * concentrateScore * mineralMixtureBonus) - thiReduction;
  expectedMilkMean = Math.max(0.5, expectedMilkMean);

  // Historical weighting:
  const validHistoricalMilk = historicalObservations
    .filter(o => o.milk?.totalYieldL !== undefined && o.milk.totalYieldL > 0)
    .map(o => o.milk!.totalYieldL);

  let individualBaselineMean: number | null = null;
  if (validHistoricalMilk.length > 0) {
    individualBaselineMean = validHistoricalMilk.reduce((a, b) => a + b, 0) / validHistoricalMilk.length;
    
    // If we have at least 3 historical records, give 65% weight to individual baseline, adjusted for today's feed and THI
    if (validHistoricalMilk.length >= 3) {
      const adjustedIndividual = individualBaselineMean * feedRatio * (1 - (thiReduction / Math.max(1, individualBaselineMean)));
      expectedMilkMean = (0.65 * adjustedIndividual) + (0.35 * expectedMilkMean);
    } else {
      expectedMilkMean = (0.30 * individualBaselineMean) + (0.70 * expectedMilkMean);
    }
  }

  // Set standard +/- 12% confidence tolerance band
  const expectedMilkMin = Math.round(Math.max(0.2, expectedMilkMean * 0.88) * 10) / 10;
  const expectedMilkMax = Math.round((expectedMilkMean * 1.12) * 10) / 10;
  expectedMilkMean = Math.round(expectedMilkMean * 10) / 10;

  // 7. Observed vs Expected Milk Calculation
  let milkDeviationPercent: number | undefined = undefined;
  let milkStatus: ProductionStatus = 'NOT_APPLICABLE';

  if (isLactating && observedMilk && observedMilk.totalYieldL > 0) {
    milkDeviationPercent = Math.round(((observedMilk.totalYieldL - expectedMilkMean) / expectedMilkMean) * 1000) / 10;
    if (milkDeviationPercent > 10) {
      milkStatus = 'ABOVE_EXPECTED';
    } else if (milkDeviationPercent < -10) {
      milkStatus = 'BELOW_EXPECTED';
    } else {
      milkStatus = 'NORMAL_RANGE';
    }
  }

  // 8. Expected Dung Production Calculation
  // Dung output is heavily governed by DMI, forage fiber (indigestible residue) and water intake
  const baseDung = BASE_DUNG_KG[animal.species] || BASE_DUNG_KG['Cattle'];
  // ~1.3 to 1.6 kg fresh dung per kg DMI
  const expectedDungMean = Math.round(Math.max(6, Math.min(32, (dmi * 1.45) + ((feeding.drinkingWaterAvailabilityLiters || 60) * 0.05))) * 10) / 10;
  const expectedDungMin = Math.round(expectedDungMean * 0.85 * 10) / 10;
  const expectedDungMax = Math.round(expectedDungMean * 1.15 * 10) / 10;

  let dungDeviationPercent = 0;
  let dungStatus: ProductionStatus = 'NORMAL_RANGE';
  if (observedDung && observedDung.estimatedDungKg > 0) {
    dungDeviationPercent = Math.round(((observedDung.estimatedDungKg - expectedDungMean) / expectedDungMean) * 1000) / 10;
    if (dungDeviationPercent > 15) dungStatus = 'ABOVE_EXPECTED';
    else if (dungDeviationPercent < -15) dungStatus = 'BELOW_EXPECTED';
    else dungStatus = 'NORMAL_RANGE';
  }

  // 9. Transparent Risk Classification Engine (GREEN / YELLOW / RED)
  const riskFactors: string[] = [];
  const recommendedActions: string[] = [];
  let riskLevel: RiskLevel = 'GREEN';
  let riskTitle = 'Normal Production & Health Status';
  let vetAssessmentRecommended = false;

  // Check Health Observations
  const hasAppetiteIssue = health.appetite === 'Severely Reduced / Anorexic';
  const hasAppetiteMild = health.appetite === 'Slightly Reduced';
  const hasWaterIssue = health.waterIntake === 'Reduced';
  const isLethargic = health.activity === 'Depressed / Recumbent';
  const isSlow = health.activity === 'Lethargic / Slow';
  const hasBreathingAbnormality = health.breathingPattern === 'Labored / Open Mouth';
  const hasCoughOrNasal = health.cough || health.nasalDischarge;
  const hasLamenessOrInjury = health.lameness || health.visibleInjury;
  const hasFever = health.feverSuspected;

  // Check Dung Anomalies
  const isAbnormalDungAppearance = observedDung && (
    observedDung.appearance === 'Loose / Watery' || 
    observedDung.appearance === 'Mucus Coated' || 
    observedDung.appearance === 'Dark / Tar-like' ||
    observedDung.appearance === 'Very Hard / Pelleted'
  );

  // Check Milk Anomalies
  const isAbnormalMilkUdder = observedMilk && (
    observedMilk.milkAppearance === 'Flakes / Clots Present' ||
    observedMilk.milkAppearance === 'Discolored / Reddish' ||
    observedMilk.udderCondition === 'Warm / Swollen' ||
    observedMilk.udderCondition === 'Hard / Lumpy'
  );

  // Check Historical Trend for Persistent Decline (3 consecutive drops)
  let persistentDecline = false;
  if (isLactating && validHistoricalMilk.length >= 2 && observedMilk) {
    const last2 = validHistoricalMilk.slice(-2);
    if (observedMilk.totalYieldL < last2[1] && last2[1] < last2[0] && (milkDeviationPercent ?? 0) <= -12) {
      persistentDecline = true;
    }
  }

  // Evaluate Risk Level Rules
  if (
    hasFever || 
    hasAppetiteIssue || 
    isLethargic || 
    hasBreathingAbnormality || 
    isAbnormalMilkUdder || 
    (milkDeviationPercent !== undefined && milkDeviationPercent <= -25) ||
    (persistentDecline && (milkDeviationPercent !== undefined && milkDeviationPercent <= -15)) ||
    (isAbnormalDungAppearance && (hasAppetiteMild || isSlow))
  ) {
    riskLevel = 'RED';
    riskTitle = 'Abnormal Pattern Detected — Veterinary Referral Recommended';
    vetAssessmentRecommended = true;

    if (isAbnormalMilkUdder) riskFactors.push('Udder inflammation signs or abnormal milk appearance (flakes/discoloration)');
    if (hasFever) riskFactors.push('Suspected elevated body temperature / fever');
    if (hasAppetiteIssue) riskFactors.push('Severe reduction in feed consumption / anorexia');
    if (isLethargic) riskFactors.push('Severe lethargy or prolonged recumbency');
    if (hasBreathingAbnormality) riskFactors.push('Labored or open-mouth breathing');
    if (milkDeviationPercent !== undefined && milkDeviationPercent <= -25) {
      riskFactors.push(`Sudden acute milk drop (${Math.abs(milkDeviationPercent)}% below expected baseline)`);
    }
    if (persistentDecline) riskFactors.push('Persistent multi-day downward production trend');
    if (isAbnormalDungAppearance) riskFactors.push(`Unusual dung presentation (${observedDung?.appearance})`);

    recommendedActions.push('Request field examination by Qualified Veterinary Officer (Pashu Chikitsak)');
    recommendedActions.push('Isolate animal in clean, dry, shaded paddock with easy access to cool water');
    recommendedActions.push('Do not administer non-prescribed antibiotics or injectables without veterinary guidance');
  } 
  else if (
    (milkDeviationPercent !== undefined && milkDeviationPercent < -10) ||
    (dungDeviationPercent < -20 || dungDeviationPercent > 25) ||
    weather.heatStressCategory === 'SEVERE_STRESS' ||
    weather.heatStressCategory === 'EXTREME_DANGER' ||
    hasAppetiteMild ||
    isSlow ||
    hasCoughOrNasal ||
    hasLamenessOrInjury ||
    isAbnormalDungAppearance ||
    feeding.drinkingWaterAvailabilityLiters < 25 ||
    feeding.greenFodderKg < 5
  ) {
    riskLevel = 'YELLOW';
    riskTitle = 'Moderate Deviation / Environmental Stress — Monitoring Recommended';

    if (weather.heatStressCategory === 'SEVERE_STRESS' || weather.heatStressCategory === 'EXTREME_DANGER') {
      riskFactors.push(`High Temperature-Humidity Index (THI ${weather.thi}) contributing to thermal strain`);
      recommendedActions.push('Provide ample cool drinking water, wet roof thatch / gunny bags, and feed during cooler hours');
    }
    if (milkDeviationPercent !== undefined && milkDeviationPercent < -10) {
      riskFactors.push(`Milk yield is ${Math.abs(milkDeviationPercent)}% below estimated expectation`);
      recommendedActions.push('Review energy density of ration: check concentrate quantity and mineral mixture intake');
    }
    if (feeding.greenFodderKg < 5) {
      riskFactors.push('Low green fodder availability in daily ration');
      recommendedActions.push('Incorporate chopped fresh green forage or silage to stimulate rumen microbial function');
    }
    if (hasLamenessOrInjury) {
      riskFactors.push('Locomotion issue or visible body lesion recorded');
      recommendedActions.push('Inspect hooves, cleanse minor scratches, ensure non-slippery dry bedding');
    }
    if (hasAppetiteMild || isSlow) {
      riskFactors.push('Mild reduction in appetite or activity level observed');
      recommendedActions.push('Offer palatable fresh fodder, monitor rumination rate (target 40-60 chews/bolus)');
    }
    if (isAbnormalDungAppearance) {
      riskFactors.push(`Dung consistency alteration (${observedDung?.appearance})`);
      recommendedActions.push('Monitor hydration, check for recent sudden changes in ration or moldy straw');
    }
  } 
  else {
    riskLevel = 'GREEN';
    riskTitle = 'Standard Livestock Monitoring — Production Within Expected Range';
    riskFactors.push('Parameters align with breed baseline, management, and lactation cycle');
    recommendedActions.push('Continue standard balanced feeding: green fodder, dry straw, concentrate, and 50g mineral mix');
    recommendedActions.push('Maintain clean, ventilated housing and clean ad-libitum water supply');
  }

  // 10. Data Confidence Estimation
  let confidence: ConfidenceLevel = 'LOW';
  let confidenceReason = 'New animal record with minimal longitudinal data; using breed baseline.';

  if (validHistoricalMilk.length >= 10 || historicalObservations.length >= 10) {
    confidence = 'HIGH';
    confidenceReason = `High reliability: ${historicalObservations.length} historical records recorded with complete feeding & environmental tracking.`;
  } else if (validHistoricalMilk.length >= 3 || historicalObservations.length >= 3) {
    confidence = 'MEDIUM';
    confidenceReason = `Moderate reliability: ${historicalObservations.length} recorded visits available to establish individual baseline.`;
  }

  // 11. Multi-factor Transparent Explanation
  const explanationLines: string[] = [];
  if (isLactating) {
    explanationLines.push(`Expected milk is ${expectedMilkMean} L/day (Range: ${expectedMilkMin} – ${expectedMilkMax} L) based on ${animal.breed} breed baseline.`);
    if (animal.daysSinceCalving) {
      explanationLines.push(`Lactation stage: Day ${animal.daysSinceCalving} (Curve multiplier: ${Math.round(lactationFactor * 100)}%).`);
    }
    if (thiReduction > 0.2) {
      explanationLines.push(`High environmental THI (${weather.thi}) estimated to depress milk by ~${thiReduction} L/day due to thermal energy dissipation.`);
    }
    if (feedRatio < 0.85) {
      explanationLines.push(`Estimated dry matter intake (${dmi} kg DM) is lower than recommended target (${targetDMI} kg DM).`);
    }
  } else {
    explanationLines.push(`Animal is non-lactating (${animal.sex === 'Male' ? 'Male' : animal.lactationStatus}). Expected dung output is ~${expectedDungMean} kg/day based on ${dmi} kg Dry Matter Intake.`);
  }

  return {
    expectedMilkMinL: expectedMilkMin,
    expectedMilkMaxL: expectedMilkMax,
    expectedMilkMeanL: expectedMilkMean,
    milkDeviationPercent,
    milkStatus,
    expectedDungMinKg: expectedDungMin,
    expectedDungMaxKg: expectedDungMax,
    expectedDungMeanKg: expectedDungMean,
    dungDeviationPercent,
    dungStatus,
    riskLevel,
    riskTitle,
    riskFactors,
    explanation: explanationLines.join(' '),
    confidence,
    confidenceReason,
    veterinaryAssessmentRecommended: vetAssessmentRecommended,
    recommendedActions,
    parametersApplied: {
      baseBreedPotentialL: baseBreedMean,
      lactationFactor: Math.round(lactationFactor * 100) / 100,
      dmiEstimateKg: dmi,
      thiImpactReductionL: thiReduction,
      feedEnergyBalanceScore: Math.round(feedRatio * 100) / 100,
      dungPerDmiRatio: 1.45
    }
  };
}
