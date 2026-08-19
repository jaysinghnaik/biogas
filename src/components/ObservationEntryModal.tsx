import React, { useState, useEffect } from 'react';
import { 
  X, 
  Check, 
  MapPin, 
  Thermometer, 
  Droplet, 
  AlertTriangle, 
  ShieldCheck, 
  Sparkles, 
  Save, 
  Info,
  Calendar,
  Clock,
  Activity
} from 'lucide-react';
import { 
  Animal, 
  Household, 
  AnimalObservation, 
  WeatherData, 
  FeedingRecord, 
  MilkRecord, 
  DungRecord, 
  HealthObservation,
  SupportedLanguage,
  DungAppearance
} from '../types';
import { getTranslation } from '../services/translations';
import { fetchLiveWeather } from '../services/weatherService';
import { runProductionPrediction } from '../services/predictionEngine';
import { getHeatStressDescription } from '../services/thiCalculator';

interface ObservationEntryModalProps {
  animal: Animal;
  household: Household;
  fieldWorkerName: string;
  fieldWorkerId: string;
  initialWeather: WeatherData;
  historicalObservations: AnimalObservation[];
  currentLang: SupportedLanguage;
  onClose: () => void;
  onSaveObservation: (observation: AnimalObservation) => void;
}

export const ObservationEntryModal: React.FC<ObservationEntryModalProps> = ({
  animal,
  household,
  fieldWorkerName,
  fieldWorkerId,
  initialWeather,
  historicalObservations,
  currentLang,
  onClose,
  onSaveObservation
}) => {
  const isFemale = animal.sex === 'Female';
  const isLactating = isFemale && (animal.lactationStatus === 'Lactating' || animal.lactationStatus === 'Pregnant & Lactating');

  // Date & Time
  const [obsDate, setObsDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [obsTime, setObsTime] = useState<string>(
    new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  );

  // Weather & GPS
  const [weather, setWeather] = useState<WeatherData>(initialWeather);
  const [isFetchingWeather, setIsFetchingWeather] = useState(false);
  const [gpsLocation, setGpsLocation] = useState<{ latitude: number; longitude: number; accuracyMeters?: number } | undefined>(undefined);

  // Milk Recording
  const [morningMilk, setMorningMilk] = useState<number>(isLactating ? 3.2 : 0);
  const [eveningMilk, setEveningMilk] = useState<number>(isLactating ? 2.6 : 0);
  const [fatPercent, setFatPercent] = useState<string>('4.2');
  const [snfPercent, setSnfPercent] = useState<string>('8.5');
  const [milkingFrequency, setMilkingFrequency] = useState<number>(2);
  const [milkAppearance, setMilkAppearance] = useState<'Normal White / Creamy' | 'Watery / Thin' | 'Flakes / Clots Present' | 'Discolored / Reddish'>('Normal White / Creamy');
  const [udderCondition, setUdderCondition] = useState<'Normal & Soft' | 'Warm / Swollen' | 'Hard / Lumpy' | 'Teat Lesions'>('Normal & Soft');

  // Dung Recording
  const [estimatedDungKg, setEstimatedDungKg] = useState<number>(animal.species === 'Buffalo' ? 18.0 : 15.0);
  const [dungFrequency, setDungFrequency] = useState<number>(3);
  const [dungCompleteness, setDungCompleteness] = useState<'High (>90%)' | 'Moderate (60-90%)' | 'Low (<60%)'>('High (>90%)');
  const [dungAppearance, setDungAppearance] = useState<DungAppearance>('Normal Formation');
  const [dungConsistency, setDungConsistency] = useState<number>(3); // 1 to 5 scale
  const [isLabTested, setIsLabTested] = useState<boolean>(false);
  const [labDryMatter, setLabDryMatter] = useState<string>('');
  const [labTotalSolids, setLabTotalSolids] = useState<string>('');

  // Feeding & Ration
  const [greenFodderKg, setGreenFodderKg] = useState<number>(14);
  const [greenFodderType, setGreenFodderType] = useState<string>('Hybrid Napier');
  const [dryFodderKg, setDryFodderKg] = useState<number>(6);
  const [cropResidueType, setCropResidueType] = useState<string>('Soybean Straw');
  const [concentrateKg, setConcentrateKg] = useState<number>(isLactating ? 2.5 : 1.0);
  const [mineralMixtureGrams, setMineralMixtureGrams] = useState<number>(50);
  const [waterLiters, setWaterLiters] = useState<number>(65);
  const [feedingEventsCount, setFeedingEventsCount] = useState<number>(2);
  const [feedQuality, setFeedQuality] = useState<'Good' | 'Moderate' | 'Poor'>('Good');

  // Health Signs Checklist
  const [appetite, setAppetite] = useState<HealthObservation['appetite']>('Normal');
  const [waterIntake, setWaterIntake] = useState<HealthObservation['waterIntake']>('Normal (adequate)');
  const [activity, setActivity] = useState<HealthObservation['activity']>('Normal & Active');
  const [cough, setCough] = useState<boolean>(false);
  const [nasalDischarge, setNasalDischarge] = useState<boolean>(false);
  const [breathingPattern, setBreathingPattern] = useState<HealthObservation['breathingPattern']>('Normal');
  const [lameness, setLameness] = useState<boolean>(false);
  const [visibleInjury, setVisibleInjury] = useState<boolean>(false);
  const [feverSuspected, setFeverSuspected] = useState<boolean>(false);
  const [otherObservations, setOtherObservations] = useState<string>('');

  // Auto-calculated milk total
  const totalDailyMilk = Math.round((Number(morningMilk) + Number(eveningMilk)) * 10) / 10;

  // Auto-detect GPS coordinates on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracyMeters: Math.round(pos.coords.accuracy)
          });
        },
        (err) => console.log('Geolocation permission skipped or unavailable')
      );
    }
  }, []);

  // Compute live prediction & risk preview
  const feedingObj: FeedingRecord = {
    greenFodderKg: Number(greenFodderKg) || 0,
    greenFodderType,
    dryFodderKg: Number(dryFodderKg) || 0,
    cropResidueType,
    concentrateKg: Number(concentrateKg) || 0,
    mineralMixtureGrams: Number(mineralMixtureGrams) || 0,
    drinkingWaterAvailabilityLiters: Number(waterLiters) || 0,
    feedingEventsCount: Number(feedingEventsCount) || 2,
    feedQuality
  };

  const healthObj: HealthObservation = {
    appetite,
    waterIntake,
    activity,
    cough,
    nasalDischarge,
    breathingPattern,
    lameness,
    visibleInjury,
    eyeDischarge: false,
    feverSuspected,
    otherObservations: otherObservations.trim() || undefined
  };

  const milkObj: MilkRecord | undefined = isLactating ? {
    morningYieldL: Number(morningMilk),
    eveningYieldL: Number(eveningMilk),
    totalYieldL: totalDailyMilk,
    fatPercent: fatPercent ? parseFloat(fatPercent) : undefined,
    snfPercent: snfPercent ? parseFloat(snfPercent) : undefined,
    milkingFrequency: Number(milkingFrequency),
    milkAppearance,
    udderCondition
  } : undefined;

  const dungObj: DungRecord = {
    estimatedDungKg: Number(estimatedDungKg),
    collectionFrequencyPerDay: Number(dungFrequency),
    collectionCompleteness: dungCompleteness,
    appearance: dungAppearance,
    consistencyScore: Number(dungConsistency),
    dryMatterPercent: isLabTested && labDryMatter ? parseFloat(labDryMatter) : null,
    totalSolidsPercent: isLabTested && labTotalSolids ? parseFloat(labTotalSolids) : null,
    volatileSolidsPercent: null
  };

  // Run live transparent prediction
  const livePrediction = runProductionPrediction(
    animal,
    feedingObj,
    healthObj,
    weather,
    milkObj,
    dungObj,
    historicalObservations
  );

  const heatStressInfo = getHeatStressDescription(weather.heatStressCategory);

  const handleRefreshWeather = async () => {
    setIsFetchingWeather(true);
    const lat = gpsLocation?.latitude || 21.1458;
    const lon = gpsLocation?.longitude || 79.0882;
    const fresh = await fetchLiveWeather(lat, lon, animal.species);
    setWeather(fresh);
    setIsFetchingWeather(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newObservation: AnimalObservation = {
      id: `OBS-${obsDate.replace(/-/g, '')}-${Date.now().toString().slice(-4)}`,
      animalId: animal.id,
      householdId: household.id,
      villageId: household.villageId,
      date: obsDate,
      time: obsTime,
      fieldWorkerId,
      fieldWorkerName,
      gpsLocation,
      weather,
      feeding: feedingObj,
      milk: milkObj,
      dung: dungObj,
      health: healthObj,
      prediction: livePrediction,
      createdAt: new Date().toISOString()
    };

    onSaveObservation(newObservation);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">
        
        {/* Modal Header */}
        <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-amber-500 text-emerald-950 font-bold px-2 py-0.5 rounded uppercase">
                Field Observation Form
              </span>
              <span className="text-xs text-emerald-200">
                {animal.nickname || animal.breed} ({animal.id})
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold mt-1 text-white">
              {household.headName} • <span className="text-amber-300 font-mono text-sm">{animal.id}</span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-emerald-300 hover:text-white p-1 rounded-lg hover:bg-emerald-800 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-6">
          
          {/* Header Info & Climate Card */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase">Visit Date:</label>
                <input
                  type="date"
                  value={obsDate}
                  onChange={(e) => setObsDate(e.target.value)}
                  className="text-xs font-semibold bg-white rounded border border-slate-300 p-1.5 w-full"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase">Time:</label>
                <input
                  type="time"
                  value={obsTime}
                  onChange={(e) => setObsTime(e.target.value)}
                  className="text-xs font-semibold bg-white rounded border border-slate-300 p-1.5 w-full"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] font-bold text-slate-500 uppercase">Field Worker:</label>
                <span className="text-xs font-bold text-slate-800 block truncate mt-1">
                  {fieldWorkerName}
                </span>
              </div>
            </div>

            {/* Weather & THI Widget via Open-Meteo */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between space-x-3">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <Thermometer className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs font-extrabold text-slate-900">{weather.tempC}°C</span>
                    <span className="text-[11px] text-slate-500">({weather.humidityPercent}% RH)</span>
                    <span className="text-[10px] bg-sky-50 text-sky-700 font-semibold px-1.5 py-0.2 rounded border border-sky-200">Open-Meteo</span>
                  </div>
                  <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold border ${heatStressInfo.badgeColor}`}>
                    THI {weather.thi} • {heatStressInfo.label}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRefreshWeather}
                disabled={isFetchingWeather}
                className="text-[11px] text-sky-700 hover:text-sky-900 font-bold underline"
              >
                {isFetchingWeather ? 'Fetching...' : 'Refresh'}
              </button>
            </div>
          </div>

          {/* Section 1: Milk Recording (If lactating female) */}
          {isLactating && (
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center space-x-1.5">
                  <Droplet className="w-4 h-4 text-blue-600" />
                  <span>1. Daily Milk Yield & Quality</span>
                </h3>
                <span className="text-xs bg-blue-100 text-blue-900 px-2.5 py-0.5 rounded-full font-bold">
                  Total: {totalDailyMilk} L / Day
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Morning Milk (सकाळचे दूध - L):
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="35"
                    value={morningMilk}
                    onChange={(e) => setMorningMilk(Number(e.target.value))}
                    className="w-full text-sm font-bold rounded-lg border border-slate-300 p-2 bg-white focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Evening Milk (संध्याकाळचे दूध - L):
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="35"
                    value={eveningMilk}
                    onChange={(e) => setEveningMilk(Number(e.target.value))}
                    className="w-full text-sm font-bold rounded-lg border border-slate-300 p-2 bg-white focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Milk Fat % (फॅट % - ऐच्छिक):
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 4.2"
                    value={fatPercent}
                    onChange={(e) => setFatPercent(e.target.value)}
                    className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    SNF % (एस.एन.एफ. - ऐच्छिक):
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 8.5"
                    value={snfPercent}
                    onChange={(e) => setSnfPercent(e.target.value)}
                    className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white"
                  />
                </div>
              </div>

              {/* Milk appearance & Udder Inspection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Milk Appearance (दुधाचा रंग / स्वरूप):
                  </label>
                  <select
                    value={milkAppearance}
                    onChange={(e) => setMilkAppearance(e.target.value as any)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                  >
                    <option value="Normal White / Creamy">Normal White / Creamy (सामान्य पांढरे/घट्ट)</option>
                    <option value="Watery / Thin">Watery / Thin (पातळ पाणीदार)</option>
                    <option value="Flakes / Clots Present">Flakes / Clots Present (दुधात गुठळ्या/साय फुटणे ⚠️)</option>
                    <option value="Discolored / Reddish">Discolored / Reddish (लालसर/रक्तमिश्रित ⚠️)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Udder Condition (कासेची स्थिती):
                  </label>
                  <select
                    value={udderCondition}
                    onChange={(e) => setUdderCondition(e.target.value as any)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                  >
                    <option value="Normal & Soft">Normal & Soft (कास मऊ व सामान्य)</option>
                    <option value="Warm / Swollen">Warm / Swollen (कास गरम व सुजलेली ⚠️)</option>
                    <option value="Hard / Lumpy">Hard / Lumpy (कास कडक व गाठी ⚠️)</option>
                    <option value="Teat Lesions">Teat Lesions / Wounds (सडांना जखमा)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Section 2: Dung & Waste Production */}
          <div className="bg-amber-50/40 p-4 rounded-xl border border-amber-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                2. Dung Output & Waste Assessment
              </h3>
              <span className="text-xs text-amber-900 font-bold">
                Est: {estimatedDungKg} kg / day
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Est. Fresh Dung (शेण - kg/day):
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="2"
                  max="60"
                  value={estimatedDungKg}
                  onChange={(e) => setEstimatedDungKg(Number(e.target.value))}
                  className="w-full text-sm font-bold rounded-lg border border-slate-300 p-2 bg-white focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Dung Appearance (शेणाचे स्वरूप):
                </label>
                <select
                  value={dungAppearance}
                  onChange={(e) => setDungAppearance(e.target.value as DungAppearance)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Normal Formation">Normal Formation (सामान्य गोळे)</option>
                  <option value="Loose / Watery">Loose / Watery (पातळ हगवण ⚠️)</option>
                  <option value="Very Hard / Pelleted">Very Hard / Pelleted (कडक/खडे)</option>
                  <option value="Mucus Coated">Mucus Coated (शेणावर चिकटा/आंव ⚠️)</option>
                  <option value="Undigested Grains">Undigested Grains (न पचलेले दाणे)</option>
                  <option value="Dark / Tar-like">Dark / Tar-like (काळे डांबरासारखे ⚠️)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Consistency Score (1-5):
                </label>
                <select
                  value={dungConsistency}
                  onChange={(e) => setDungConsistency(Number(e.target.value))}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="1">1 (Liquid / Soupy)</option>
                  <option value="2">2 (Runny pancake)</option>
                  <option value="3">3 (Optimal crater 2-3cm)</option>
                  <option value="4">4 (Thick / Firm)</option>
                  <option value="5">5 (Stiff dry balls)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Collection Completeness:
                </label>
                <select
                  value={dungCompleteness}
                  onChange={(e) => setDungCompleteness(e.target.value as any)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="High (>90%)">High (&gt;90% Collected)</option>
                  <option value="Moderate (60-90%)">Moderate (60-90%)</option>
                  <option value="Low (<60%)">Low (&lt;60% Grazing drop)</option>
                </select>
              </div>
            </div>

            {/* Optional Lab testing toggle */}
            <div className="pt-1">
              <label className="flex items-center space-x-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isLabTested}
                  onChange={(e) => setIsLabTested(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>Include Laboratory Analysis (TS / VS / Dry Matter)</span>
              </label>

              {isLabTested ? (
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600">Lab Dry Matter % (DM):</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g. 18.5"
                      value={labDryMatter}
                      onChange={(e) => setLabDryMatter(e.target.value)}
                      className="w-full text-xs rounded border border-slate-300 p-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600">Lab Total Solids % (TS):</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g. 16.0"
                      value={labTotalSolids}
                      onChange={(e) => setLabTotalSolids(e.target.value)}
                      className="w-full text-xs rounded border border-slate-300 p-1.5"
                    />
                  </div>
                </div>
              ) : (
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  Lab measurements (TS/VS/BMP): <span className="italic font-medium">Not measured in field</span>
                </span>
              )}
            </div>
          </div>

          {/* Section 3: Feeding & Ration */}
          <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-200 space-y-3">
            <h3 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
              3. Feeding & Nutritional Intake
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Green Fodder (हिरवा चारा - kg):
                </label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={greenFodderKg}
                  onChange={(e) => setGreenFodderKg(Number(e.target.value))}
                  className="w-full text-sm font-bold rounded-lg border border-slate-300 p-2 bg-white"
                />
                <span className="text-[10px] text-slate-500">e.g. Hybrid Napier/Maize</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Dry Fodder (सुका चारा - kg):
                </label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={dryFodderKg}
                  onChange={(e) => setDryFodderKg(Number(e.target.value))}
                  className="w-full text-sm font-bold rounded-lg border border-slate-300 p-2 bg-white"
                />
                <span className="text-[10px] text-slate-500">e.g. Soybean/Wheat straw</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Concentrate (पशुखाद्य/पेंड - kg):
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="15"
                  value={concentrateKg}
                  onChange={(e) => setConcentrateKg(Number(e.target.value))}
                  className="w-full text-sm font-bold rounded-lg border border-slate-300 p-2 bg-white"
                />
                <span className="text-[10px] text-slate-500">Cattle feed / Cotton cake</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mineral Mixture (खनिज मिश्रण - g):
                </label>
                <input
                  type="number"
                  min="0"
                  max="200"
                  value={mineralMixtureGrams}
                  onChange={(e) => setMineralMixtureGrams(Number(e.target.value))}
                  className="w-full text-sm font-bold rounded-lg border border-slate-300 p-2 bg-white"
                />
                <span className="text-[10px] text-slate-500">Target: 40-50g / day</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Drinking Water Access (पाणी उपलब्धता - Liters/day):
                </label>
                <input
                  type="number"
                  min="5"
                  max="150"
                  value={waterLiters}
                  onChange={(e) => setWaterLiters(Number(e.target.value))}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white"
                />
                <span className="text-[10px] text-slate-500">Adult cattle need 60-90L in Vidarbha climate</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Overall Feed Quality:
                </label>
                <select
                  value={feedQuality}
                  onChange={(e) => setFeedQuality(e.target.value as any)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Good">Good (Fresh green fodder, clean mold-free straw)</option>
                  <option value="Moderate">Moderate (Limited greens, standard dry straw)</option>
                  <option value="Poor">Poor (Only dry straw, no concentrate/mineral mix)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 4: General Health Sign Observations */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              4. Physical Health Observations (No Medical Diagnoses)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Appetite (चारा खाण्याचे प्रमाण):
                </label>
                <select
                  value={appetite}
                  onChange={(e) => setAppetite(e.target.value as any)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Normal">Normal (चांगले खातो)</option>
                  <option value="Slightly Reduced">Slightly Reduced (कमी खातो)</option>
                  <option value="Severely Reduced / Anorexic">Severely Reduced (खाणे पूर्ण बंद ⚠️)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Water Intake (पाणी पिणे):
                </label>
                <select
                  value={waterIntake}
                  onChange={(e) => setWaterIntake(e.target.value as any)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Normal (adequate)">Normal (योग्य प्रमाणात)</option>
                  <option value="Reduced">Reduced (पाणी कमी पितो ⚠️)</option>
                  <option value="Excessive (heat distress)">Excessive / Panting (उष्णतेमुळे जास्त पाणी)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Activity & Posture (हालचाल):
                </label>
                <select
                  value={activity}
                  onChange={(e) => setActivity(e.target.value as any)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Normal & Active">Normal & Active (सक्रिय व ताजेतवाने)</option>
                  <option value="Lethargic / Slow">Lethargic / Slow (सुस्त / मंद हालचाल)</option>
                  <option value="Depressed / Recumbent">Depressed / Recumbent (खाली बसून राहणे ⚠️)</option>
                </select>
              </div>
            </div>

            {/* Checklist items */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
              <label className="flex items-center space-x-2 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cough}
                  onChange={(e) => setCough(e.target.checked)}
                  className="rounded text-amber-600"
                />
                <span>Coughing (खोकला)</span>
              </label>

              <label className="flex items-center space-x-2 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={nasalDischarge}
                  onChange={(e) => setNasalDischarge(e.target.checked)}
                  className="rounded text-amber-600"
                />
                <span>Nasal Discharge (नाक वाहणे)</span>
              </label>

              <label className="flex items-center space-x-2 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lameness}
                  onChange={(e) => setLameness(e.target.checked)}
                  className="rounded text-amber-600"
                />
                <span>Lameness (लंगडणे)</span>
              </label>

              <label className="flex items-center space-x-2 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={feverSuspected}
                  onChange={(e) => setFeverSuspected(e.target.checked)}
                  className="rounded text-red-600"
                />
                <span className="text-red-700 font-bold">Fever Suspected (ताप ⚠️)</span>
              </label>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Other Notes / Field Observations:
              </label>
              <input
                type="text"
                placeholder="e.g. Rumination chewing normal, grazing in open ground..."
                value={otherObservations}
                onChange={(e) => setOtherObservations(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
              />
            </div>
          </div>

          {/* Section 5: LIVE TRANSPARENT PREDICTION & RISK ASSESSMENT PREVIEW */}
          <div className={`p-4 rounded-xl border ${
            livePrediction.riskLevel === 'RED'
              ? 'bg-red-50/90 border-red-300'
              : livePrediction.riskLevel === 'YELLOW'
              ? 'bg-yellow-50/90 border-yellow-300'
              : 'bg-emerald-50/90 border-emerald-300'
          }`}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center space-x-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                  livePrediction.riskLevel === 'RED'
                    ? 'bg-red-600 text-white border-red-700'
                    : livePrediction.riskLevel === 'YELLOW'
                    ? 'bg-amber-500 text-slate-900 border-amber-600'
                    : 'bg-emerald-600 text-white border-emerald-700'
                }`}>
                  {livePrediction.riskLevel === 'RED' ? '🔴 RED — Veterinary Referral' : livePrediction.riskLevel === 'YELLOW' ? '🟡 YELLOW — Monitor & Nutrition' : '🟢 GREEN — Normal'}
                </span>
                <span className="text-xs text-slate-600 font-medium">
                  {livePrediction.confidenceReason}
                </span>
              </div>
            </div>

            <h4 className="font-bold text-slate-900 text-sm mt-2">
              {livePrediction.riskTitle}
            </h4>
            <p className="text-xs text-slate-700 mt-1">
              {livePrediction.explanation}
            </p>

            {/* Risk factors list */}
            {livePrediction.riskFactors.length > 0 && (
              <div className="mt-2 text-xs space-y-1">
                <span className="font-bold text-slate-800">Identified Contributing Factors:</span>
                <ul className="list-disc list-inside text-slate-700 space-y-0.5">
                  {livePrediction.riskFactors.map((rf, idx) => (
                    <li key={idx}>{rf}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
            >
              {getTranslation(currentLang, 'cancel')}
            </button>

            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow transition flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{getTranslation(currentLang, 'submitRecord')}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
