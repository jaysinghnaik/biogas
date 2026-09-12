export type UserRole = 'shg_worker' | 'panchayat_admin' | 'biogas_operator' | 'veterinarian' | 'admin';

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  designation: string;
  organization: string; // e.g. "Mahila Arthik Vikas Mahamandal (MAVIM) SHG", "Gram Panchayat Dorli", "Vidarbha Bio-Energy & Dairy Federation"
  villageId: string;
  phone: string;
  badgeColor: string;
}

export type Species = 'Cattle' | 'Buffalo' | 'Other';
export type AnimalSex = 'Female' | 'Male';

export type CattleBreed = 'Gaolao' | 'Gir' | 'Sahiwal' | 'Khillari' | 'Crossbred HF' | 'Crossbred Jersey' | 'Local / Non-descript' | 'Other';
export type BuffaloBreed = 'Nagpuri' | 'Murrah' | 'Pandharpuri' | 'Surti' | 'Local / Non-descript' | 'Other';

export type LactationStatus = 'Lactating' | 'Dry' | 'Heifer' | 'Pregnant & Lactating' | 'Pregnant Dry';
export type PregnancyStatus = 'Not Pregnant' | 'Confirmed Pregnant' | 'Suspected / Inseminated' | 'Unknown';
export type BreedingMethod = 'Artificial Insemination (AI)' | 'Natural Service' | 'Unknown';

export type HousingType = 'Kaccha' | 'Pucca' | 'Semi-Pucca' | 'Open Paddock';
export type FlooringType = 'Compacted Earth / Mud' | 'Brick / Stone' | 'Concrete' | 'Rubber Mats';
export type ShadeQuality = 'Full Natural / Thatched Shade' | 'Asbestos / Tin Roof' | 'Partial Shade' | 'No Shade';
export type VentilationQuality = 'Well Ventilated' | 'Moderate' | 'Poor / Enclosed';
export type CleanlinessLevel = 'Clean & Dry' | 'Moderate' | 'Dirty / Wet';
export type DrainageQuality = 'Good Drainage' | 'Slow Drainage' | 'Waterlogged / Stagnant';

export type AppetiteStatus = 'Normal' | 'Slightly Reduced' | 'Severely Reduced / Anorexic';
export type WaterIntakeStatus = 'Normal (adequate)' | 'Reduced' | 'Excessive (heat distress)';
export type ActivityLevel = 'Normal & Active' | 'Lethargic / Slow' | 'Depressed / Recumbent';
export type BreathingPattern = 'Normal' | 'Rapid / Panting' | 'Labored / Open Mouth';

export type DungAppearance = 'Normal Formation' | 'Loose / Watery' | 'Very Hard / Pelleted' | 'Mucus Coated' | 'Undigested Grains' | 'Dark / Tar-like';

export type HeatStressCategory = 'NORMAL' | 'MILD_STRESS' | 'MODERATE_STRESS' | 'SEVERE_STRESS' | 'EXTREME_DANGER';

export type RiskLevel = 'GREEN' | 'YELLOW' | 'RED';
export type ProductionStatus = 'ABOVE_EXPECTED' | 'NORMAL_RANGE' | 'BELOW_EXPECTED' | 'NOT_APPLICABLE';
export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export interface Village {
  id: string;
  name: string;
  taluka: string;
  district: string; // "Nagpur", "Wardha", "Bhandara", "Amravati", "Chandrapur", "Yavatmal", etc.
  assignedShgWorkerId: string;
  assignedShgWorkerName: string;
  assignedShgWorkerPhone: string;
  totalHouseholds?: number;
  totalAnimals?: number;
  connectedPipedHouseholds?: number; // e.g. 30 in initial phase
  dungSupplyingHouseholds?: number; // e.g. 30 in initial phase
  plantCapacityMaxHouseholds?: number; // e.g. 60 - 80 scalable capacity
  latitude: number;
  longitude: number;
}

export interface Household {
  id: string; // e.g. "HH-00024"
  villageId: string;
  headName: string;
  headAadhaarLast4?: string;
  aadhaarLast4?: string;
  contactNumber: string;
  address: string;
  householdSize: number;
  shgGroup?: string;
  notes?: string;
  cattleCount?: number;
  pipedGasConnected?: boolean;
  suppliesDung?: boolean;
  suppliesFoodWaste?: boolean;
  dailyGrossDungKg?: number;
  dailyStallDungKg?: number;
  animalDetails?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Animal {
  id: string; // Permanent ID: e.g. "COW-HH00024-01"
  householdId: string;
  villageId: string;
  tagNumber?: string;
  nickname?: string;
  species: Species;
  sex: AnimalSex;
  breed: string;
  ageYears: number;
  ageMonths: number;
  dateOfBirth?: string;
  weightKg?: number;
  bodyConditionScore?: number; // 1.0 to 5.0 scale

  // Male-specific attributes
  isCastrated?: boolean;
  isWorkingAnimal?: boolean;
  workType?: 'Draft / Plowing' | 'Transport / Cart' | 'Breeding Bull' | 'Idle';

  // Female-specific attributes
  lactationNumber?: number; // Parity
  lactationStatus?: LactationStatus;
  daysSinceCalving?: number;
  lastCalvingDate?: string;
  pregnancyStatus?: PregnancyStatus;
  expectedCalvingDate?: string;
  breedingMethod?: BreedingMethod;
  previousLactationYieldL?: number;
  currentBaselineYieldL?: number;

  // Management & Housing
  housingType: HousingType;
  flooringType: FlooringType;
  shadeQuality: ShadeQuality;
  ventilation: VentilationQuality;
  cleanliness: CleanlinessLevel;
  drainage: DrainageQuality;

  createdAt: string;
  updatedAt: string;
}

export interface WeatherData {
  tempC: number;
  humidityPercent: number;
  thi: number;
  heatStressCategory: HeatStressCategory;
  condition: string;
  windSpeedKmH: number;
  rainfallMm: number;
  apparentTemperatureC?: number;
  weatherCode?: number;
  windDirectionDeg?: number;
  surfacePressureHpa?: number;
  solarRadiation?: number;
  isSimulatedFallback?: boolean;
  source?: string;
  locationName?: string;
  latitude?: number;
  longitude?: number;
  fetchedAt: string;
}

export interface FeedingRecord {
  greenFodderKg: number; // e.g. Hybrid Napier, Maize, Jowar
  greenFodderType?: string;
  dryFodderKg: number; // e.g. Soybean straw, Paddy straw, Wheat straw, Kadbi
  cropResidueType?: string;
  concentrateKg: number; // e.g. Cattle feed, Cotton seed cake, Chana chuni
  mineralMixtureGrams: number;
  saltGrams?: number;
  drinkingWaterAvailabilityLiters: number;
  feedingEventsCount: number;
  feedQuality: 'Good' | 'Moderate' | 'Poor';
}

export interface MilkRecord {
  morningYieldL: number;
  eveningYieldL: number;
  totalYieldL: number;
  fatPercent?: number; // Optional
  snfPercent?: number; // Optional
  milkingFrequency: number;
  milkAppearance?: 'Normal White / Creamy' | 'Watery / Thin' | 'Flakes / Clots Present' | 'Discolored / Reddish';
  udderCondition?: 'Normal & Soft' | 'Warm / Swollen' | 'Hard / Lumpy' | 'Teat Lesions';
}

export interface DungRecord {
  estimatedDungKg: number;
  collectionFrequencyPerDay: number;
  collectionCompleteness: 'High (>90%)' | 'Moderate (60-90%)' | 'Low (<60%)';
  appearance: DungAppearance;
  consistencyScore: number; // 1 (liquid) to 5 (stiff)
  dryMatterPercent?: number | null; // Lab or "Not measured"
  totalSolidsPercent?: number | null; // Lab or "Not measured"
  volatileSolidsPercent?: number | null; // Lab or "Not measured"
  laboratoryNotes?: string;
}

export interface HealthObservation {
  appetite: AppetiteStatus;
  waterIntake: WaterIntakeStatus;
  activity: ActivityLevel;
  cough: boolean;
  nasalDischarge: boolean;
  breathingPattern: BreathingPattern;
  lameness: boolean;
  visibleInjury: boolean;
  eyeDischarge: boolean;
  feverSuspected: boolean;
  otherObservations?: string;
}

export interface ModelPrediction {
  expectedMilkMinL: number;
  expectedMilkMaxL: number;
  expectedMilkMeanL: number;
  milkDeviationPercent?: number;
  milkStatus: ProductionStatus;

  expectedDungMinKg: number;
  expectedDungMaxKg: number;
  expectedDungMeanKg: number;
  dungDeviationPercent: number;
  dungStatus: ProductionStatus;

  riskLevel: RiskLevel;
  riskTitle: string;
  riskFactors: string[];
  explanation: string;
  confidence: ConfidenceLevel;
  confidenceReason: string;
  veterinaryAssessmentRecommended: boolean;
  recommendedActions: string[];
  parametersApplied: {
    baseBreedPotentialL: number;
    lactationFactor: number;
    dmiEstimateKg: number;
    thiImpactReductionL: number;
    feedEnergyBalanceScore: number;
    dungPerDmiRatio: number;
  };
}

export interface AnimalObservation {
  id: string; // e.g. "OBS-20260814-001"
  animalId: string;
  householdId: string;
  villageId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  fieldWorkerId: string;
  fieldWorkerName: string;
  gpsLocation?: {
    latitude: number;
    longitude: number;
    accuracyMeters?: number;
  };
  weather: WeatherData;
  feeding: FeedingRecord;
  milk?: MilkRecord;
  dung: DungRecord;
  health: HealthObservation;
  prediction: ModelPrediction;
  aiSummary?: string;
  createdAt: string;
}

export interface VeterinaryFlag {
  id: string;
  animalId: string;
  householdId: string;
  villageId: string;
  observationId: string;
  status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'ESCALATED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  flaggedDate: string;
  flagReason: string;
  veterinarianNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  recommendedTreatmentCategory?: string;
}

export interface RecommendationTemplate {
  id: string;
  title: string;
  category: 'HEAT_STRESS' | 'NUTRITION' | 'HYGIENE' | 'LACTATION' | 'DUNG_ANOMALY' | 'GENERAL_VET';
  triggerCondition: string;
  adviceEn: string;
  adviceMr: string;
  adviceHi: string;
  warningSigns: string[];
  vetEscalationRule: string;
  reviewedBy: string;
  reviewDate: string;
}

export interface ModelParameter {
  id: string;
  category: 'THI' | 'MILK_PRODUCTION' | 'DUNG_ESTIMATION' | 'RISK_THRESHOLDS' | 'DMI_FACTORS' | 'THI_HEAT_STRESS' | 'BREED_BASELINE' | 'DUNG_WASTE' | 'RISK_THRESHOLD';
  name: string;
  key?: string;
  value: number;
  unit: string;
  description: string;
  sourceReference?: string;
  version: string | number;
  lastUpdated: string;
  updatedBy?: string;
  minAllowed?: number;
  maxAllowed?: number;
  fieldCalibrationNotes?: string;
}

export interface DungProcurementRecord {
  id: string; // e.g. "DUNG-REC-001"
  villageId: string;
  householdId: string;
  farmerName: string;
  date: string; // YYYY-MM-DD
  time: string;
  quantityKg: number;
  ratePerKg: number; // e.g. Rs 1.50 - 2.50 per kg
  totalAmount: number;
  moistureGrade: 'OPTIMAL_MOIST' | 'DRY_MIXED' | 'WATERLOGGED';
  qualityScore?: number; // 1 (Red/Poor) to 5 (Green/Optimal)
  foreignMatterPercent: number; // straw, stones, soil %
  acceptanceStatus: 'ACCEPTED' | 'ACCEPTED_WITH_DEDUCTION' | 'REJECTED';
  plantId: string;
  collectorName: string;
  notes?: string;
}

export interface MilkProcurementRecord {
  id: string; // e.g. "MILK-REC-001"
  villageId: string;
  householdId: string;
  farmerName: string;
  date: string;
  session: 'MORNING' | 'EVENING';
  animalSpecies: 'Cow' | 'Buffalo' | 'Mixed';
  quantityLiters: number;
  fatPercent: number;
  snfPercent: number;
  ratePerLiter: number;
  totalAmount: number;
  qualityStatus: 'EXCELLENT' | 'STANDARD' | 'LOW_FAT_WARNING' | 'SOUR_REJECTED';
  qualityScore?: number; // 1 (Red/Poor) to 5 (Green/Premium)
  dairyCenterName: string;
  receivedBy: string;
}

export interface BiogasPlantFeasibility {
  plantCapacityM3: number; // e.g. 50, 100 m³ / day
  dungRequiredKgPerDay: number; // e.g. ~25 kg dung per m³ gas
  targetPipedHouseholds: number; // e.g. 30 households in initial phase
  totalVillageHouses: number; // 103 houses
  initialConnectedHouses: number; // 30 houses
  plantDesignMaxHouses: number; // 60 - 80 scalable capacity
  grossDungYieldKgPerDay: number; // e.g. 1,118 kg/day
  stallRecoverableDungKgPerDay: number; // e.g. 802 kg/day
  foodWasteKgPerDay: number; // e.g. 25-30 kg/day
  dailyBiogasYieldM3: number; // e.g. 32.08 m³/day
  actualDungCollectedKgPerDay: number;
  collectionEfficiencyPercent: number; // e.g. 80%
  pipedGasStabilityScore: number; // 0 to 100%
  gasOutputPerDayM3: number;
  lpgEquivalenceCylindersPerMonth: number;
  organicBioSlurryTonsPerMonth: number;
  
  // Metered Volumetric Two-Part Telescopic Tariff Metrics
  meterFixedChargeMonthlyInr: number; // ₹50 / house
  meterVolumetricGasRevenueInr: number; // ₹13,500
  meterTotalGasRevenueInr: number; // ₹15,000
  monthlyRevenueGasInr: number;
  fomDeWateredTonsMonthly: number; // 4.0 Tonnes
  fomPricePerTonInr: number; // ₹3,500 / Tonne
  monthlyRevenueSlurryInr: number; // ₹14,000 from FOM sales to Citrus Orchards
  totalMonthlyRevenueInr: number; // ₹28,500
  
  // Full-time Staff Salaries & Outflows (Expenses)
  salaryLeadOperatorInr: number; // ₹14,000
  salaryAssistantInr: number; // ₹11,000
  maintenanceSparesInr: number; // ₹3,000
  monthlyDungProcurementCostInr: number; // ₹0 (barter for 50% free slurry)
  monthlyOpexInr: number; // Total Outflow ₹28,000
  totalMonthlyExpensesInr: number; // ₹28,000
  monthlyNetSurplusInr: number; // +₹500 / month
  familySavingsVsLpgInr: number; // ~₹350 - ₹400 / month saved per family vs LPG
  effectiveLpgParityDiscountPercent: number; // ~35-40% below LPG parity
  
  paybackPeriodMonths: number;
  survivalStatus: 'THRIVING_HIGH_SURVIVAL' | 'MODERATE_VIABILITY' | 'CRITICAL_DEFICIT_RISK';
  survivalScore: number; // 0-100
  summerHeatStressDeficitRiskPercent: number; // predicted % drop in dung during hot summer
  villageCowHealthImpactScore: number; // 1-100 based on herd health & dung consistency
  insights: string[];
  recommendations: string[];
}

export type SupportedLanguage = 'en' | 'mr' | 'hi';

