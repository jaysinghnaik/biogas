import { Village, Household, Animal, AnimalObservation, DungProcurementRecord, BiogasPlantFeasibility } from '../types';

export interface BiogasSimulationInput {
  plantCapacityM3: number; // e.g. 50, 100, 200
  targetHouseholdsPipedGas: number; // e.g. 60, 100
  dungPricePerKg: number; // e.g. 2.0 INR
  gasMonthlyChargePerHousehold: number; // e.g. 350 INR (vs LPG cylinder ~950 INR)
  bioSlurryPricePerKg: number; // e.g. 2.0 INR per kg enriched organic manure
  collectionEfficiencyPercent: number; // e.g. 80%
  ambientThi: number; // current village THI
}

export function calculateVillageBiogasFeasibility(
  village: Village | undefined,
  households: Household[],
  animals: Animal[],
  observations: AnimalObservation[],
  procurementLogs: DungProcurementRecord[],
  inputs: BiogasSimulationInput
): BiogasPlantFeasibility {
  const villageAnimals = village && village.id !== 'ALL' 
    ? animals.filter(a => a.villageId === village.id)
    : animals;
  
  const villageHouseholds = village && village.id !== 'ALL'
    ? households.filter(h => h.villageId === village.id)
    : households;

  // 1. Estimate theoretical and recorded village dung potential
  // In Vidarbha: Adult Cattle ~18-24 kg dung/day, Buffalo ~25-32 kg dung/day, Young calves/heifers ~8-12 kg/day
  let theoreticalDailyDungKg = 0;
  villageAnimals.forEach(a => {
    if (a.species === 'Buffalo') {
      theoreticalDailyDungKg += a.ageYears >= 2 ? 28 : 12;
    } else {
      theoreticalDailyDungKg += a.ageYears >= 2 ? 20 : 9;
    }
  });

  if (theoreticalDailyDungKg === 0) {
    theoreticalDailyDungKg = 1200; // default baseline for simulation
  }

  // Actual recoverable dung considering collection efficiency
  const collectableDungKg = theoreticalDailyDungKg * (inputs.collectionEfficiencyPercent / 100);

  // Dung required for selected plant size: approx 25 kg fresh dung generates 1 m³ biogas
  const dungRequiredKgPerDay = inputs.plantCapacityM3 * 25;

  // Actual daily dung collected from procurement records if available, otherwise modeled
  const villageProcurement = village && village.id !== 'ALL'
    ? procurementLogs.filter(p => p.villageId === village.id)
    : procurementLogs;
  
  const actualProcuredSampleAvg = villageProcurement.length > 0
    ? villageProcurement.reduce((acc, curr) => acc + curr.quantityKg, 0) / Math.max(1, new Set(villageProcurement.map(p => p.date)).size)
    : collectableDungKg * 0.85;

  // Realized daily intake into digester
  const realizedDailyDungKg = Math.min(collectableDungKg, actualProcuredSampleAvg > 0 ? Math.max(collectableDungKg * 0.75, actualProcuredSampleAvg) : collectableDungKg);

  // Actual gas produced (1 kg dung = ~0.04 m³ gas)
  const gasOutputPerDayM3 = Math.min(inputs.plantCapacityM3, Math.round(realizedDailyDungKg * 0.04 * 10) / 10);

  // Gas required per household for 3 daily cooking meals is ~0.85 m³ per day
  const gasPerHouseholdPerDayM3 = 0.85;
  const maxSustainablePipedHouseholds = Math.floor(gasOutputPerDayM3 / gasPerHouseholdPerDayM3);

  // Gas supply stability score (ratio of gas output to target household gas need)
  const targetGasNeedM3 = inputs.targetHouseholdsPipedGas * gasPerHouseholdPerDayM3;
  const pipedGasStabilityScore = Math.min(100, Math.round((gasOutputPerDayM3 / Math.max(1, targetGasNeedM3)) * 100));

  // Bio-slurry output: Approx 80-85% of input mass is discharged as liquid digested bio-slurry (~8-10% dry matter)
  // Daily slurry kg = realizedDailyDungKg * 0.85. Monthly tons = (Daily kg * 30) / 1000
  const organicBioSlurryTonsPerMonth = Math.round(((realizedDailyDungKg * 0.85 * 30) / 1000) * 10) / 10;

  // LPG cylinder equivalence: 1 domestic 14.2 kg LPG cylinder = ~28 m³ biogas
  const lpgEquivalenceCylindersPerMonth = Math.round((gasOutputPerDayM3 * 30) / 28);

  // Financial Modeling (Monthly INR)
  const monthlyRevenueGasInr = Math.min(inputs.targetHouseholdsPipedGas, maxSustainablePipedHouseholds) * inputs.gasMonthlyChargePerHousehold;
  const monthlyRevenueSlurryInr = Math.round(organicBioSlurryTonsPerMonth * 1000 * inputs.bioSlurryPricePerKg * 0.6); // 60% sold to local cotton/citrus farmers
  const monthlyDungProcurementCostInr = Math.round(realizedDailyDungKg * inputs.dungPricePerKg * 30);
  
  // Opex: Operator salary (SHG), electricity for slurry pump, pipeline maintenance
  const monthlyOpexInr = Math.round(12000 + (inputs.plantCapacityM3 * 40));
  
  const monthlyNetSurplusInr = (monthlyRevenueGasInr + monthlyRevenueSlurryInr) - (monthlyDungProcurementCostInr + monthlyOpexInr);

  // Estimated Capex under Govt GOBARdhan / MNRE subsidy scheme (approx Rs. 15,000 to 20,000 per m³ installed)
  const totalCapexInr = inputs.plantCapacityM3 * 18000;
  const netGramPanchayatCapexInr = totalCapexInr * 0.30; // 70% Govt Subsidy
  const paybackPeriodMonths = monthlyNetSurplusInr > 0 ? Math.round(netGramPanchayatCapexInr / monthlyNetSurplusInr) : 999;

  // Summer Heat Stress THI Impact on Dung Output
  // If THI > 78 (Vidarbha summers 40°C+), feed intake drops by 12-25%
  let summerHeatStressDeficitRiskPercent = 8;
  if (inputs.ambientThi >= 84) {
    summerHeatStressDeficitRiskPercent = 26;
  } else if (inputs.ambientThi >= 79) {
    summerHeatStressDeficitRiskPercent = 18;
  } else if (inputs.ambientThi >= 72) {
    summerHeatStressDeficitRiskPercent = 12;
  }

  // Village Cow Health Impact Score based on feeding & consistency in observations
  let cowHealthScore = 82;
  if (observations.length > 0) {
    const normalAppetiteCount = observations.filter(o => o.health.appetite === 'Normal').length;
    const goodDungScoreCount = observations.filter(o => o.dung.consistencyScore >= 3 && o.dung.consistencyScore <= 4).length;
    cowHealthScore = Math.round(((normalAppetiteCount + goodDungScoreCount) / (observations.length * 2)) * 100);
  }

  // Calculate Overall Plant Survival Score (0-100)
  let survivalScore = 50;
  // Factor 1: Dung supply sufficiency (weight 40%)
  const supplyRatio = realizedDailyDungKg / dungRequiredKgPerDay;
  survivalScore += Math.min(40, supplyRatio * 35);
  // Factor 2: Financial viability (weight 25%)
  if (monthlyNetSurplusInr > 5000) survivalScore += 25;
  else if (monthlyNetSurplusInr > 0) survivalScore += 15;
  else survivalScore -= 10;
  // Factor 3: Heat stress resilience cushion (weight 15%)
  if (supplyRatio > 1.25) survivalScore += 15;
  else if (supplyRatio > 1.0) survivalScore += 8;
  // Factor 4: Herd health (weight 20%)
  survivalScore += Math.round((cowHealthScore / 100) * 20);

  survivalScore = Math.min(100, Math.max(10, Math.round(survivalScore)));

  let survivalStatus: 'THRIVING_HIGH_SURVIVAL' | 'MODERATE_VIABILITY' | 'CRITICAL_DEFICIT_RISK' = 'MODERATE_VIABILITY';
  if (survivalScore >= 75) {
    survivalStatus = 'THRIVING_HIGH_SURVIVAL';
  } else if (survivalScore < 50) {
    survivalStatus = 'CRITICAL_DEFICIT_RISK';
  }

  // Actionable Insights & Recommendations
  const insights: string[] = [];
  const recommendations: string[] = [];

  if (realizedDailyDungKg >= dungRequiredKgPerDay) {
    insights.push(`Village has sufficient livestock dung (${Math.round(realizedDailyDungKg)} kg/day) to fully sustain a ${inputs.plantCapacityM3} m³ community biogas plant.`);
    insights.push(`Can supply reliable piped cooking gas to ${maxSustainablePipedHouseholds} rural homes daily (target: ${inputs.targetHouseholdsPipedGas} homes).`);
  } else {
    const deficitKg = Math.round(dungRequiredKgPerDay - realizedDailyDungKg);
    insights.push(`Current dung collection (${Math.round(realizedDailyDungKg)} kg/day) faces a ${deficitKg} kg/day deficit for a full ${inputs.plantCapacityM3} m³ load.`);
    insights.push(`Recommend right-sizing plant capacity or expanding collection across neighboring SHG clusters.`);
  }

  insights.push(`Replaces equivalent of ${lpgEquivalenceCylindersPerMonth} LPG cylinders per month, saving village families ~₹${Math.round(lpgEquivalenceCylindersPerMonth * 600).toLocaleString('en-IN')}/month in fuel expenses.`);
  insights.push(`Produces ${organicBioSlurryTonsPerMonth} Tons/month of enriched bio-slurry, ideal for replacing chemical fertilizers in cotton and orange orchards.`);

  if (summerHeatStressDeficitRiskPercent > 15) {
    recommendations.push(`High Summer THI Alert: dung yield is projected to drop by ${summerHeatStressDeficitRiskPercent}% in summer. Maintain an emergency feed/water buffer and dung storage pit.`);
  }
  recommendations.push(`Fix a fair procurement rate of ₹${inputs.dungPricePerKg.toFixed(2)}/kg to incentivize 100% daily dung delivery by women SHG members.`);
  recommendations.push(`Gram Panchayat should market the organic bio-slurry to local farmers at ₹${inputs.bioSlurryPricePerKg.toFixed(2)}/kg to create an assured monthly revenue stream.`);

  return {
    plantCapacityM3: inputs.plantCapacityM3,
    dungRequiredKgPerDay,
    targetPipedHouseholds: inputs.targetHouseholdsPipedGas,
    actualDungCollectedKgPerDay: Math.round(realizedDailyDungKg),
    collectionEfficiencyPercent: inputs.collectionEfficiencyPercent,
    pipedGasStabilityScore,
    gasOutputPerDayM3,
    lpgEquivalenceCylindersPerMonth,
    organicBioSlurryTonsPerMonth,
    monthlyRevenueGasInr,
    monthlyRevenueSlurryInr,
    monthlyDungProcurementCostInr,
    monthlyOpexInr,
    monthlyNetSurplusInr,
    paybackPeriodMonths,
    survivalStatus,
    survivalScore,
    summerHeatStressDeficitRiskPercent,
    villageCowHealthImpactScore: cowHealthScore,
    insights,
    recommendations
  };
}
