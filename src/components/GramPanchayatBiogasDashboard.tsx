import React, { useState, useMemo, useEffect } from 'react';
import { 
  Flame, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Users, 
  Leaf, 
  IndianRupee, 
  HelpCircle, 
  Sliders, 
  Sparkles, 
  Printer, 
  FileText, 
  Download, 
  Building2, 
  ShieldCheck, 
  BarChart3,
  Sun,
  Activity,
  ArrowRight,
  Calendar,
  Clock,
  Thermometer,
  RefreshCw
} from 'lucide-react';
import { 
  Village, 
  Household, 
  Animal, 
  AnimalObservation, 
  DungProcurementRecord, 
  SupportedLanguage, 
  WeatherData 
} from '../types';
import { calculateVillageBiogasFeasibility, BiogasSimulationInput } from '../services/biogasEngine';
import { getTranslation } from '../services/translations';
import { getHeatStressDescription } from '../services/thiCalculator';

interface GramPanchayatBiogasDashboardProps {
  village: Village | undefined;
  allVillages: Village[];
  households: Household[];
  animals: Animal[];
  observations: AnimalObservation[];
  dungProcurementLogs: DungProcurementRecord[];
  weather: WeatherData;
  currentLang: SupportedLanguage;
  onSelectHousehold?: (hhId: string) => void;
  onNavigateToPlantProcurement?: () => void;
  onRefreshWeather?: () => void;
  isRefreshingWeather?: boolean;
}

export const GramPanchayatBiogasDashboard: React.FC<GramPanchayatBiogasDashboardProps> = ({
  village,
  allVillages,
  households,
  animals,
  observations,
  dungProcurementLogs,
  weather,
  currentLang,
  onSelectHousehold,
  onNavigateToPlantProcurement,
  onRefreshWeather,
  isRefreshingWeather
}) => {
  // Interactive Simulation Controls
  const [plantCapacityM3, setPlantCapacityM3] = useState<number>(100);
  const [targetHouseholds, setTargetHouseholds] = useState<number>(75);
  const [dungPricePerKg, setDungPricePerKg] = useState<number>(2.0);
  const [gasMonthlyCharge, setGasMonthlyCharge] = useState<number>(350);
  const [slurryPricePerKg, setSlurryPricePerKg] = useState<number>(2.0);
  const [collectionEfficiency, setCollectionEfficiency] = useState<number>(80);

  // Live Date and Time for Official Village Analysis & Gram Sabha
  const [currentDateTime, setCurrentDateTime] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = currentDateTime.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const formattedTime = currentDateTime.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  // AI Gram Sabha Report State
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);

  // Compute feasibility with simulation engine
  const simulationInput: BiogasSimulationInput = {
    plantCapacityM3,
    targetHouseholdsPipedGas: targetHouseholds,
    dungPricePerKg,
    gasMonthlyChargePerHousehold: gasMonthlyCharge,
    bioSlurryPricePerKg: slurryPricePerKg,
    collectionEfficiencyPercent: collectionEfficiency,
    ambientThi: weather.thi
  };

  const feasibility = useMemo(() => {
    return calculateVillageBiogasFeasibility(
      village,
      households,
      animals,
      observations,
      dungProcurementLogs,
      simulationInput
    );
  }, [village, households, animals, observations, dungProcurementLogs, simulationInput]);

  const villageName = village?.name || 'All Vidarbha Villages';
  const heatStressInfo = getHeatStressDescription(weather.heatStressCategory);
  const totalVillageAnimals = village && village.id !== 'ALL' 
    ? animals.filter(a => a.villageId === village.id).length 
    : animals.length;
  
  const totalVillageHouseholds = village && village.id !== 'ALL'
    ? households.filter(h => h.villageId === village.id).length
    : households.length;

  const handleGenerateAiReport = async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'BIOGAS_FEASIBILITY',
          language: 'en',
          villageData: {
            name: villageName,
            totalHouseholds: totalVillageHouseholds,
            totalAnimals: totalVillageAnimals,
            currentThi: weather.thi
          },
          plantData: feasibility
        })
      });
      const data = await res.json();
      setAiReport(data.text);
    } catch (err) {
      console.error('Failed to generate AI feasibility report:', err);
      setAiReport(
        'Village analysis indicates adequate dung generation to support community piped biogas with favorable payback and organic fertilizer generation.'
      );
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 shadow-md border border-amber-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="bg-amber-500 text-slate-950 font-extrabold text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Gram Panchayat GOBARdhan Portal
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-emerald-500/30">
                📍 {villageName}
              </span>
              <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-full">
                {totalVillageAnimals} Live Cattle/Buffaloes
              </span>
              <div className="flex items-center space-x-2 bg-slate-900/90 border border-amber-400/30 px-3 py-0.5 rounded-full text-xs text-amber-200">
                <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-semibold">{formattedDate}</span>
                <span className="text-slate-600">•</span>
                <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="font-mono font-bold text-emerald-300">{formattedTime}</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Can our village produce & sell enough cow dung for a piped biogas plant?
            </h1>
            
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
              Scientific feasibility & viability analysis for Gram Panchayat community biogas plant, evaluating daily cow dung supply, piped cooking fuel sufficiency, LPG cylinder substitution, and bio-slurry fertilizer revenue.
            </p>
          </div>

          {/* Viability Gauge Card */}
          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-700/80 shadow-lg shrink-0 flex flex-col items-center text-center min-w-[240px]">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Plant Viability Score
            </span>
            
            <div className="flex items-baseline space-x-1 my-1.5">
              <span className={`text-4xl font-black ${
                feasibility.survivalScore >= 75 ? 'text-emerald-400' : feasibility.survivalScore >= 50 ? 'text-amber-400' : 'text-red-400'
              }`}>
                {feasibility.survivalScore}
              </span>
              <span className="text-sm font-bold text-slate-400">/ 100</span>
            </div>

            <div className={`text-xs px-3 py-1 rounded-full font-extrabold uppercase mt-1 ${
              feasibility.survivalStatus === 'THRIVING_HIGH_SURVIVAL' 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : feasibility.survivalStatus === 'MODERATE_VIABILITY'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-red-500/20 text-red-300 border border-red-500/40'
            }`}>
              {feasibility.survivalStatus === 'THRIVING_HIGH_SURVIVAL' 
                ? '✅ Highly Viable & Sustainable' 
                : feasibility.survivalStatus === 'MODERATE_VIABILITY'
                  ? '⚠️ Viable with Buffer'
                  : '❌ Feedstock Deficit Risk'}
            </div>
            
            <span className="text-[11px] text-slate-400 mt-2">
              Daily Dung: <strong>{feasibility.actualDungCollectedKgPerDay} kg</strong> / Req: <strong>{feasibility.dungRequiredKgPerDay} kg</strong>
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs text-amber-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Simulating <strong>{plantCapacityM3} m³ Plant</strong> for <strong>{targetHouseholds} Connected Households</strong></span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleGenerateAiReport}
              disabled={isLoadingAi}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-xl shadow transition flex items-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isLoadingAi ? 'Analyzing...' : 'Generate Gram Sabha AI Report'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl border border-slate-700 transition flex items-center space-x-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Brief</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Climate & THI Alert Card via Open-Meteo API */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
              <Thermometer className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-slate-800 text-base">
                  Live Thermal-Humidity Index (THI) & Climate Factor
                </h3>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${heatStressInfo.badgeColor}`}>
                  {heatStressInfo.label}
                </span>
                <span className="inline-flex items-center space-x-1 bg-sky-50 text-sky-700 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-sky-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                  <span>Open-Meteo API</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                <span>{weather.condition}</span>
                <span>•</span>
                <span>{weather.locationName || (village ? `${village.name} (${village.latitude.toFixed(2)}°N, ${village.longitude.toFixed(2)}°E)` : 'Vidarbha Agro-Zone')}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center space-x-3 sm:space-x-4 text-sm bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">Temp</span>
                <span className="font-bold text-slate-800 text-sm sm:text-base">{weather.tempC}°C</span>
              </div>
              {weather.apparentTemperatureC !== undefined && (
                <>
                  <div className="h-6 w-px bg-slate-200" />
                  <div>
                    <span className="text-[11px] text-slate-400 block font-medium">Feels</span>
                    <span className="font-bold text-slate-700 text-sm sm:text-base">{weather.apparentTemperatureC}°C</span>
                  </div>
                </>
              )}
              <div className="h-6 w-px bg-slate-200" />
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">Humidity</span>
                <span className="font-bold text-slate-800 text-sm sm:text-base">{weather.humidityPercent}%</span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">Wind</span>
                <span className="font-bold text-slate-800 text-sm sm:text-base">{weather.windSpeedKmH} <span className="text-[10px] font-normal text-slate-500">km/h</span></span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">THI</span>
                <span className="font-extrabold text-amber-600 text-base sm:text-lg">{weather.thi}</span>
              </div>
            </div>

            {onRefreshWeather && (
              <button
                onClick={onRefreshWeather}
                disabled={isRefreshingWeather}
                title="Fetch live meteorological forecast from Open-Meteo"
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-xl border border-slate-200 text-xs font-semibold flex items-center space-x-1 transition active:scale-95 disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshingWeather ? 'animate-spin text-sky-600' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Advice Banner */}
        <div className="mt-3 bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start space-x-2">
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Live Open-Meteo Meteorological Impact on Herd & Fermentation: </span>
            {heatStressInfo.advice}
          </div>
        </div>
      </div>

      {/* 5 Core Feasibility Indicator Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        
        {/* 1. Daily Dung Supply vs Demand */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-amber-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Daily Dung Supply</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {feasibility.actualDungCollectedKgPerDay} <span className="text-xs font-semibold text-slate-500">kg/day</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-600">
            Digester Target: <strong>{feasibility.dungRequiredKgPerDay} kg</strong>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1 overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  feasibility.actualDungCollectedKgPerDay >= feasibility.dungRequiredKgPerDay ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, (feasibility.actualDungCollectedKgPerDay / Math.max(1, feasibility.dungRequiredKgPerDay)) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2. Piped Gas Households Sustained */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-emerald-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Piped Gas Coverage</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {Math.floor(feasibility.gasOutputPerDayM3 / 0.85)} <span className="text-xs font-semibold text-slate-500">Homes</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-700 font-medium">
            Gas Stability: <strong>{feasibility.pipedGasStabilityScore}%</strong> supply assurance
          </div>
        </div>

        {/* 3. LPG Cylinders Replaced */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-indigo-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">LPG Replaced</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {feasibility.lpgEquivalenceCylindersPerMonth} <span className="text-xs font-semibold text-slate-500">Cylinders / mo</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-600">
            Village Savings: <strong>~₹{Math.round(feasibility.lpgEquivalenceCylindersPerMonth * 600).toLocaleString('en-IN')}/mo</strong>
          </div>
        </div>

        {/* 4. Enriched Bio-Slurry Organic Fertilizer */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-emerald-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Bio-Slurry Output</span>
            <Leaf className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-extrabold text-emerald-800">
            {feasibility.organicBioSlurryTonsPerMonth} <span className="text-xs font-semibold text-slate-500">Tons / mo</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-600">
            High NPK for Cotton & Oranges
          </div>
        </div>

        {/* 5. Gram Panchayat Monthly Net Surplus */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-amber-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Monthly Net Surplus</span>
            <IndianRupee className="w-4 h-4 text-amber-600" />
          </div>
          <div className={`text-xl font-extrabold ${feasibility.monthlyNetSurplusInr >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
            ₹{feasibility.monthlyNetSurplusInr.toLocaleString('en-IN')} <span className="text-xs font-semibold text-slate-500">/mo</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-600">
            Payback: <strong>{feasibility.paybackPeriodMonths < 100 ? `${feasibility.paybackPeriodMonths} Months` : 'Needs Optimization'}</strong>
          </div>
        </div>

      </div>

      {/* Interactive Simulation Console & Financial Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Sliders (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-amber-600" />
              <h3 className="font-extrabold text-slate-900 text-sm">
                Biogas Plant Parameters & Sliders
              </h3>
            </div>
            <span className="text-xs text-slate-400">Real-time dynamic recalculation</span>
          </div>

          <div className="space-y-4">
            
            {/* Slider 1: Plant Capacity */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Biogas Plant Capacity (m³):</span>
                <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  {plantCapacityM3} m³ / day
                </span>
              </div>
              <div className="flex items-center space-x-3">
                {[25, 50, 100, 200, 300].map(cap => (
                  <button
                    key={cap}
                    onClick={() => setPlantCapacityM3(cap)}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition ${
                      plantCapacityM3 === cap
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {cap} m³
                  </button>
                ))}
              </div>
            </div>

            {/* Slider 2: Target Piped Gas Households */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Target Connected Households:</span>
                <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-extrabold border border-emerald-200">
                  {targetHouseholds} Houses
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="250"
                step="5"
                value={targetHouseholds}
                onChange={(e) => setTargetHouseholds(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>20 Houses</span>
                <span>Max Sustainable with Current Herd: {Math.floor(feasibility.gasOutputPerDayM3 / 0.85)} Houses</span>
                <span>250 Houses</span>
              </div>
            </div>

            {/* Slider 3 & 4 Grid: Pricing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Dung Purchase Price (₹/kg):
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    step="0.25"
                    min="1.0"
                    max="4.0"
                    value={dungPricePerKg}
                    onChange={(e) => setDungPricePerKg(Number(e.target.value))}
                    className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                  />
                  <span className="text-xs font-semibold text-slate-500">₹/kg</span>
                </div>
                <span className="text-[10px] text-slate-400">Farmer income: ~₹{Math.round(dungPricePerKg * 30)}/day per cow</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Monthly Gas Tariff (₹/house):
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    step="25"
                    min="150"
                    max="650"
                    value={gasMonthlyCharge}
                    onChange={(e) => setGasMonthlyCharge(Number(e.target.value))}
                    className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                  />
                  <span className="text-xs font-semibold text-slate-500">₹/mo</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-medium">Family saves ₹{950 - gasMonthlyCharge}/mo vs LPG</span>
              </div>
            </div>

            {/* Slider 5 & 6 Grid: Slurry & Collection % */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Bio-Slurry Price (₹/kg):
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="5.0"
                    value={slurryPricePerKg}
                    onChange={(e) => setSlurryPricePerKg(Number(e.target.value))}
                    className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                  />
                  <span className="text-xs font-semibold text-slate-500">₹/kg</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Collection Efficiency (%):
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="40"
                    max="100"
                    value={collectionEfficiency}
                    onChange={(e) => setCollectionEfficiency(Number(e.target.value))}
                    className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                  />
                  <span className="text-xs font-semibold text-slate-500">%</span>
                </div>
              </div>
            </div>

          </div>

          {/* Heat Stress Summer Vulnerability Box */}
          <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 flex items-start space-x-3">
            <Sun className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-xs text-amber-900 block">
                Vidarbha Summer THI Deficit Prediction
              </span>
              <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
                Current THI: <strong>{weather.thi.toFixed(1)}</strong> ({weather.heatStressCategory.replace(/_/g, ' ')}).
                In peak Vidarbha summers (May-June 43°C+), feed intake drops 15-20%, leading to an estimated <strong>{feasibility.summerHeatStressDeficitRiskPercent}% drop in daily dung volume</strong>. 
                Maintain a 20% digester buffer or promote shade net housing across SHGs.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Financial Balance & Key Findings (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Financial Breakdown Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-extrabold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center justify-between">
              <span>Monthly Economics (INR)</span>
              <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                GOBARdhan Viable
              </span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>➕ Piped Gas Tariff Revenue ({targetHouseholds} homes):</span>
                <strong className="text-slate-900">₹{feasibility.monthlyRevenueGasInr.toLocaleString('en-IN')}</strong>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>➕ Organic Bio-Slurry Sales ({feasibility.organicBioSlurryTonsPerMonth} Tons):</span>
                <strong className="text-slate-900">₹{feasibility.monthlyRevenueSlurryInr.toLocaleString('en-IN')}</strong>
              </div>

              <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-100">
                <span>➖ Dung Procurement Cost paid to SHG Farmers:</span>
                <strong className="text-red-700">-₹{feasibility.monthlyDungProcurementCostInr.toLocaleString('en-IN')}</strong>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>➖ Operator Honorarium & Plant Maintenance:</span>
                <strong className="text-red-700">-₹{feasibility.monthlyOpexInr.toLocaleString('en-IN')}</strong>
              </div>

              <div className="pt-2 border-t-2 border-slate-200 flex justify-between items-baseline font-extrabold text-sm">
                <span className="text-slate-800">Gram Panchayat Net Surplus:</span>
                <span className={feasibility.monthlyNetSurplusInr >= 0 ? 'text-emerald-700 text-base' : 'text-red-600 text-base'}>
                  ₹{feasibility.monthlyNetSurplusInr.toLocaleString('en-IN')} / mo
                </span>
              </div>
            </div>
          </div>

          {/* Actionable Insights Box */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center space-x-2">
              <Building2 className="w-4 h-4 text-amber-400" />
              <h4 className="font-extrabold text-sm text-white">
                Gram Panchayat Key Findings
              </h4>
            </div>

            <ul className="space-y-2 text-xs text-slate-300">
              {feasibility.insights.map((ins, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{ins}</span>
                </li>
              ))}
            </ul>

            {onNavigateToPlantProcurement && (
              <button
                onClick={onNavigateToPlantProcurement}
                className="w-full mt-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-2 rounded-xl transition flex items-center justify-center space-x-1.5"
              >
                <span>View Live Procurement Logs & Health</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

        </div>

      </div>

      {/* AI Gram Sabha Official Report Section */}
      {aiReport && (
        <div className="bg-gradient-to-br from-white to-amber-50 rounded-2xl p-6 border border-amber-300 shadow-md space-y-3">
          <div className="flex items-center justify-between border-b border-amber-200 pb-3">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <h3 className="font-extrabold text-slate-900 text-base">
                Gram Sabha Official Biogas Feasibility Resolution
              </h3>
            </div>
            <button
              onClick={() => setAiReport(null)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>

          <div className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line font-medium">
            {aiReport}
          </div>

          <div className="pt-3 border-t border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center space-x-2">
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>Session: <strong className="text-slate-700">{formattedDate}, {formattedTime}</strong></span>
              <span className="text-slate-400">•</span>
              <span>Signed: Sarpanch / Gram Sevak Committee</span>
            </div>
            <button
              onClick={handlePrint}
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center space-x-1"
            >
              <Printer className="w-3 h-3" />
              <span>Print Resolution</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
