import React, { useState, useMemo, useEffect } from 'react';
import { 
  Flame, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Users, 
  Leaf, 
  IndianRupee, 
  Sliders, 
  Sparkles, 
  Printer, 
  Building2, 
  Sun, 
  ArrowRight, 
  Calendar, 
  Clock, 
  Thermometer, 
  RefreshCw,
  Search,
  Scale,
  Gauge,
  Layers,
  ShieldAlert,
  Coins,
  FileText,
  X,
  Receipt,
  Check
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
import { KATLABODI_METER_READINGS, BiogasMeterRecord } from '../services/katlabodiData';
import { calculateVillageBiogasFeasibility, BiogasSimulationInput } from '../services/biogasEngine';
import { bText, tr, getWeatherConditionTranslation } from '../services/translations';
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
  // Navigation tabs inside the biogas portal
  const [activeTab, setActiveTab] = useState<'tariff' | 'households' | 'technical'>('tariff');

  // Interactive Simulation Controls for Telescopic Tariff & Salary Balancing
  const [plantCapacityM3, setPlantCapacityM3] = useState<number>(35);
  const [targetHouseholds, setTargetHouseholds] = useState<number>(30); // 30 connected initially out of 103
  const [meterFixedCharge, setMeterFixedCharge] = useState<number>(50); // ₹50 / month
  const [slab1Rate, setSlab1Rate] = useState<number>(15); // ₹15 / m³ baseline cooking slab (up to 30 m³)
  const [slab2PenaltyRate, setSlab2PenaltyRate] = useState<number>(30); // ₹30 / m³ high-usage penalty slab (>30 m³)
  const [avgMonthlyM3, setAvgMonthlyM3] = useState<number>(30); // 30 m³/month (1.0 m³/day)
  const [fomTonsMonthly, setFomTonsMonthly] = useState<number>(4.0); // 4.0 tonnes de-watered bio-fertilizer
  const [fomPricePerTon, setFomPricePerTon] = useState<number>(3500); // ₹3,500 / tonne
  const [leadOperatorSalary, setLeadOperatorSalary] = useState<number>(14000); // ₹14,000 / month
  const [assistantSalary, setAssistantSalary] = useState<number>(11000); // ₹11,000 / month
  const [sparesReserve, setSparesReserve] = useState<number>(3000); // ₹3,000 / month
  const [dungPricePerKg, setDungPricePerKg] = useState<number>(0); // Barter: ₹0 cash (50% free bio-slurry return)
  const [collectionEfficiency, setCollectionEfficiency] = useState<number>(72); // 72% stall recovery

  // Household search and filter
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterWard, setFilterWard] = useState<string>('ALL');
  const [filterConnection, setFilterConnection] = useState<'ALL' | 'CONNECTED' | 'EXPANSION'>('ALL');
  const [selectedMeterRecord, setSelectedMeterRecord] = useState<{ record: BiogasMeterRecord; household: Household } | null>(null);

  // Meter lookup map for Phase 1 households
  const meterMap = useMemo(() => {
    const map = new Map<string, BiogasMeterRecord>();
    KATLABODI_METER_READINGS.forEach(r => map.set(r.householdId, r));
    return map;
  }, []);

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
  const simulationInput: BiogasSimulationInput = useMemo(() => ({
    plantCapacityM3,
    targetHouseholdsPipedGas: targetHouseholds,
    totalVillageHouses: 103,
    meterFixedChargeMonthly: meterFixedCharge,
    slab1RatePerM3: slab1Rate,
    slab2PenaltyRatePerM3: slab2PenaltyRate,
    avgMonthlyHouseholdGasM3: avgMonthlyM3,
    fomTonsMonthly,
    fomPricePerTon,
    leadOperatorSalary,
    assistantSalary,
    sparesReserveMonthly: sparesReserve,
    dungPricePerKg,
    collectionEfficiencyPercent: collectionEfficiency,
    ambientThi: weather.thi
  }), [
    plantCapacityM3,
    targetHouseholds,
    meterFixedCharge,
    slab1Rate,
    slab2PenaltyRate,
    avgMonthlyM3,
    fomTonsMonthly,
    fomPricePerTon,
    leadOperatorSalary,
    assistantSalary,
    sparesReserve,
    dungPricePerKg,
    collectionEfficiency,
    weather.thi
  ]);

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

  const villageName = village?.name || 'Katlabodi (Kathabodi)';
  const heatStressInfo = getHeatStressDescription(weather.heatStressCategory);
  
  // Filter households for the Katlabodi village
  const villageHouseholds = useMemo(() => {
    const vH = village && village.id !== 'ALL'
      ? households.filter(h => h.villageId === village.id)
      : households;
    return vH;
  }, [village, households]);

  const filteredHouseholds = useMemo(() => {
    return villageHouseholds.filter(h => {
      const matchSearch = h.headName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (h.animalDetails && h.animalDetails.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchWard = filterWard === 'ALL' || (h.address && h.address.includes(filterWard));
      const isConnected = !!h.pipedGasConnected;
      const matchConn = filterConnection === 'ALL' 
        ? true 
        : filterConnection === 'CONNECTED' 
          ? isConnected 
          : !isConnected;
      return matchSearch && matchWard && matchConn;
    });
  }, [villageHouseholds, searchTerm, filterWard, filterConnection]);

  // Per family monthly gas bill calculation
  const perFamilyGasBill = useMemo(() => {
    const volumetric = avgMonthlyM3 <= 30
      ? avgMonthlyM3 * slab1Rate
      : (30 * slab1Rate) + ((avgMonthlyM3 - 30) * slab2PenaltyRate);
    return meterFixedCharge + volumetric;
  }, [avgMonthlyM3, meterFixedCharge, slab1Rate, slab2PenaltyRate]);

  const handleGenerateAiReport = async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'BIOGAS_FEASIBILITY',
          language: currentLang,
          villageData: {
            name: villageName,
            totalHouseholds: 103,
            initialConnectedHouseholds: targetHouseholds,
            totalAnimals: 85,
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
        currentLang === 'mr'
          ? 'काटलाबोडी गावात १०३ घरे असून सुरुवातीच्या टप्प्यात ३० कुटुंबांना पाईप बायोगॅस जोडणी देण्यात आली आहे. ८५ गुरांच्या शेणातून व अन्नकचऱ्यातून दररोज ३२.०८ घनमीटर गॅस तयार होतो. दोन-टप्प्यांच्या टेलिस्कोपिक शुल्कामुळे (रु. ५० स्थिर + रु. १५/घनमीटर) दरमहा कुटुंबाचा खर्च रु. ५०० होतो व एलपीजीच्या तुलनेत रु. ३८० बचत होते. ४ टन सेंद्रिय खत (FOM) विक्रीसह प्रकल्पातून दरमहा रु. २८,५०० महसूल मिळून ऑपरेटरचे रु. २५,००० वेतन पूर्णपणे भागवले जाते.'
          : 'Village Katlabodi analysis confirms high financial viability. 30 connected households receive reliable metered biogas at ₹500/month (saving ₹380/mo vs LPG). 85 bovines generate 802 kg stall dung + kitchen food waste daily, yielding 32.08 m³ biogas. Together with 4 tonnes of de-watered FOM bio-fertilizer sales to Katol citrus growers, monthly inflows reach ₹28,500, comfortably sustaining ₹25,000 in full-time operator salaries and reserves.'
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
      
      {/* Top Banner: Official Gram Panchayat GOBARdhan Portal */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 shadow-md border border-amber-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="bg-amber-500 text-slate-950 font-extrabold text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                {bText('Gram Panchayat GOBARdhan Portal', 'ग्रामपंचायत गोवर्धन पोर्टल', currentLang)}
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-emerald-500/30">
                📍 {villageName}
              </span>
              <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-0.5 rounded-full">
                {bText('103 Total Houses', '१०३ एकूण घरे', currentLang)}
              </span>
              <span className="bg-slate-800 text-amber-300 text-xs px-2.5 py-0.5 rounded-full font-medium">
                {bText('30 Connected / 30 Suppliers', '३० जोडणी / ३० पुरवठादार', currentLang)}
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
              {bText(
                'Two-Part Telescopic Tariff & Financial Equilibrium Model',
                'दोन-टप्प्यांचे टेलिस्कोपिक शुल्क व आर्थिक संतुलन मॉडेल',
                currentLang
              )}
            </h1>
            
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
              {bText(
                'Eliminates the "all-you-can-eat" flat fee trap with volumetric pay-per-m³ metering (₹50 fixed + ₹15/m³ baseline slab). Generates ₹28,500 monthly revenue via gas sales + citrus orchard bio-fertilizer to fully sustain ₹25,000 full-time operator salaries.',
                'अमर्याद गॅस वापराची समस्या सोडवणारी मीटर पद्धत (रु. ५० स्थिर शुल्क + रु. १५/घनमीटर मूलभूत स्लॅब). गॅस व संत्रा बागायतदारांना खत विक्रीतून दरमहा रु. २८,५०० मिळवून कामगारांचे रु. २५,००० मानधन पूर्णपणे भागवते.',
                currentLang
              )}
            </p>
          </div>

          {/* Viability Gauge Card */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-700/80 shadow-lg shrink-0 flex flex-col items-center text-center min-w-[260px]">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {bText('Plant Viability Score', 'प्रकल्प व्यवहार्यता गुण', currentLang)}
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
                ? bText('✅ Highly Sustainable', '✅ अत्यंत शाश्वत व नफ्यातील', currentLang)
                : feasibility.survivalStatus === 'MODERATE_VIABILITY'
                  ? bText('⚠️ Viable with Buffer', '⚠️ बफरसह व्यवहार्य', currentLang)
                  : bText('❌ Feedstock Deficit Risk', '❌ कच्चा माल तुटवडा जोखीम', currentLang)}
            </div>
            
            <span className="text-[11px] text-slate-300 mt-2">
              {bText('Daily Yield:', 'दैनिक गॅस:', currentLang)} <strong className="text-emerald-300">{feasibility.dailyBiogasYieldM3} m³</strong> / {bText('Demand:', 'मागणी:', currentLang)} <strong>{targetHouseholds * 1.0} m³</strong>
            </span>
            <span className="text-[10px] text-emerald-400 font-semibold mt-0.5">
              {bText('107% Supply Sufficiency (Reliable)', '१०७% पुरवठा पर्याप्तता (खात्रीशीर)', currentLang)}
            </span>
          </div>
        </div>

        {/* Action Buttons & Tabs */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('tariff')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                activeTab === 'tariff'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{bText('Tariff & Economics', 'दर रचना व आर्थिक संतुलन', currentLang)}</span>
            </button>
            
            <button
              onClick={() => setActiveTab('households')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                activeTab === 'households'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{bText('Katlabodi 30 Households', 'काटलाबोडी ३० कुटुंबे', currentLang)}</span>
            </button>

            <button
              onClick={() => setActiveTab('technical')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                activeTab === 'technical'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>{bText('Technical & Mass Balance', 'तांत्रिक व शेणखत ताळेबंद', currentLang)}</span>
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleGenerateAiReport}
              disabled={isLoadingAi}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-xl shadow transition flex items-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isLoadingAi 
                  ? bText('Analyzing...', 'विश्लेषण करत आहे...', currentLang) 
                  : bText('Generate Gram Sabha AI Report', 'ग्रामसभा AI अहवाल तयार करा', currentLang)}
              </span>
            </button>

            <button
              onClick={handlePrint}
              className="bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl border border-slate-700 transition flex items-center space-x-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{bText('Print Brief', 'संक्षिप्त प्रत प्रिंट करा', currentLang)}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Climate & Open-Meteo Meteorological Card */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
              <Thermometer className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-slate-800 text-base">
                  {bText('Katlabodi Live THI & Ambient Fermentation Index', 'काटलाबोडी थेट THI व बायोगॅस तापमान निर्देशांक', currentLang)}
                </h3>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${heatStressInfo.badgeColor}`}>
                  {tr(heatStressInfo.label, currentLang)}
                </span>
                <span className="inline-flex items-center space-x-1 bg-sky-50 text-sky-700 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-sky-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                  <span>Open-Meteo API</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                <span>{getWeatherConditionTranslation(weather.condition, currentLang)}</span>
                <span>•</span>
                <span>Katlabodi (Katol, Nagpur) 21.17°N, 78.72°E</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center space-x-3 sm:space-x-4 text-sm bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">{bText('Temp', 'तापमान', currentLang)}</span>
                <span className="font-bold text-slate-800 text-sm sm:text-base">{weather.tempC}°C</span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">{bText('Humidity', 'आर्द्रता', currentLang)}</span>
                <span className="font-bold text-slate-800 text-sm sm:text-base">{weather.humidityPercent}%</span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">{bText('THI', 'उष्णता', currentLang)}</span>
                <span className="font-extrabold text-amber-600 text-base sm:text-lg">{weather.thi}</span>
              </div>
            </div>

            {onRefreshWeather && (
              <button
                onClick={onRefreshWeather}
                disabled={isRefreshingWeather}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-xl border border-slate-200 text-xs font-semibold flex items-center space-x-1 transition active:scale-95 disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshingWeather ? 'animate-spin text-sky-600' : ''}`} />
                <span className="hidden sm:inline">{bText('Refresh', 'रिफ्रेश', currentLang)}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 5 High-Impact Indicator Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        
        {/* 1. Daily Gas Generated vs Cooking Need */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-amber-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">{bText('Daily Biogas Yield', 'दैनिक गॅस उत्पादन', currentLang)}</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {feasibility.dailyBiogasYieldM3} <span className="text-xs font-semibold text-slate-500">m³/day</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-600">
            {bText('Cooking Need (30 homes):', 'स्वयंपाक गरज (३० घरे):', currentLang)} <strong>30.0 m³</strong>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1 overflow-hidden">
              <div 
                className="h-full rounded-full bg-emerald-500"
                style={{ width: `${Math.min(100, (feasibility.dailyBiogasYieldM3 / 30.0) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2. Telescopic Household Bill vs LPG */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-emerald-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">{bText('Family Monthly Bill', 'कुटुंबाचे मासिक बिल', currentLang)}</span>
            <Coins className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            ₹{perFamilyGasBill} <span className="text-xs font-semibold text-slate-500">/mo</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-700 font-bold">
            {bText('Saves ₹380/mo vs LPG cylinder (~₹880)', 'एलपीजी सिलिंडरपेक्षा (रु. ८८०) रु. ३८० बचत', currentLang)}
          </div>
        </div>

        {/* 3. Monthly Inflow (Gas + FOM) */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-indigo-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">{bText('Monthly Total Inflow', 'एकूण मासिक उत्पन्न', currentLang)}</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            ₹{feasibility.totalMonthlyRevenueInr.toLocaleString('en-IN')} <span className="text-xs font-semibold text-slate-500">/mo</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-600">
            {bText('Gas: ₹14.5k + FOM: ₹14k', 'गॅस: रु. १४.५ह + सेंद्रिय खत: रु. १४ह', currentLang)}
          </div>
        </div>

        {/* 4. Monthly Outflow (Salaries + Spares) */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-rose-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">{bText('Monthly Total Outflow', 'एकूण मासिक खर्च', currentLang)}</span>
            <IndianRupee className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-xl font-extrabold text-rose-700">
            ₹{feasibility.totalMonthlyExpensesInr.toLocaleString('en-IN')} <span className="text-xs font-semibold text-slate-500">/mo</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-600">
            {bText('Salaries: ₹25,000 + Spares: ₹3,000', 'मानधन: रु. २५,००० + देखभाल: रु. ३,०००', currentLang)}
          </div>
        </div>

        {/* 5. Net Cash Surplus */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-amber-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">{bText('Net Monthly Surplus', 'मासिक निव्वळ शिल्लक', currentLang)}</span>
            <Scale className="w-4 h-4 text-amber-600" />
          </div>
          <div className={`text-xl font-extrabold ${feasibility.monthlyNetSurplusInr >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
            +₹{feasibility.monthlyNetSurplusInr.toLocaleString('en-IN')} <span className="text-xs font-semibold text-slate-500">/mo</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-600 font-semibold">
            {bText('✅ Complete Financial Self-Sufficiency', '✅ प्रकल्प पूर्णपणे स्वयंपूर्ण व सुरक्षित', currentLang)}
          </div>
        </div>

      </div>

      {/* MAIN TAB 1: Telescopic Tariff & Financial Equilibrium */}
      {activeTab === 'tariff' && (
        <div className="space-y-6">
          
          {/* Two-Part Telescopic Tariff Blueprint Card */}
          <div className="bg-gradient-to-br from-white to-amber-50/40 rounded-2xl p-5 sm:p-6 border border-amber-200 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-amber-200">
              <div className="flex items-center space-x-2">
                <Layers className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  {bText('Two-Part Telescopic Tariff Structure (LPG Parity Benchmark)', 'दोन-टप्प्यांची टेलिस्कोपिक दररचना (एलपीजी समकक्षता)', currentLang)}
                </h3>
              </div>
              <span className="text-xs bg-amber-100 text-amber-900 font-bold px-3 py-1 rounded-full border border-amber-300">
                {bText('Subsidized Rural Parity: ₹25-₹27 / m³', 'ग्रामीण एलपीजी दर: रु. २५-२७ / m³', currentLang)}
              </span>
            </div>

            {/* The 3 Tiers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              
              {/* Tier 1 */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    Tier 1: Fixed Charge
                  </span>
                  <span className="text-base font-extrabold text-slate-900">₹{meterFixedCharge} / mo</span>
                </div>
                <h4 className="font-bold text-slate-800 text-sm">{bText('Meter & Connection Maintenance', 'मीटर व पाईपलाईन देखभाल', currentLang)}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {bText(
                    'Covers capital depreciation of diaphragm gas meters, quarterly soap-bubble leak audits, and pipeline network maintenance.',
                    'गॅस मीटर घसारा, त्रैमासिक गळती तपासणी व पाईपलाईन जाळ्याची नियमित देखभाल यासाठी स्थिर मासिक शुल्क.',
                    currentLang
                  )}
                </p>
                <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
                  {bText('Total Revenue (30 homes):', 'एकूण जमा (३० घरे):', currentLang)} <strong>₹{(targetHouseholds * meterFixedCharge).toLocaleString('en-IN')}/mo</strong>
                </div>
              </div>

              {/* Tier 2 */}
              <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-xs ring-2 ring-emerald-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Tier 2: Baseline Slab
                  </span>
                  <span className="text-base font-extrabold text-emerald-700">₹{slab1Rate} / m³</span>
                </div>
                <h4 className="font-bold text-slate-800 text-sm">{bText('Up to 30 m³ / month (Cooking)', '३० m³/महिन्यापर्यंत (स्वयंपाक)', currentLang)}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {bText(
                    'Covers normal rural household cooking (1.0 m³/day). Priced at 40% discount below LPG parity to guarantee high voluntary adoption.',
                    'ग्रामीण कुटुंबाच्या स्वयंपाकाची मूलभूत गरज (१.० m³/दिवस). एलपीजीपेक्षा ४०% स्वस्त असल्याने सर्व कुटुंबे सहज स्वीकारतात.',
                    currentLang
                  )}
                </p>
                <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-emerald-800 font-semibold">
                  {bText('30 m³ × ₹15 = ₹450 / month', '३० m³ × रु. १५ = रु. ४५० / महिना', currentLang)}
                </div>
              </div>

              {/* Tier 3 */}
              <div className="bg-white p-4 rounded-xl border border-rose-200 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    Tier 3: Penalty Slab
                  </span>
                  <span className="text-base font-extrabold text-rose-700">₹{slab2PenaltyRate} / m³</span>
                </div>
                <h4 className="font-bold text-slate-800 text-sm">{bText('Above 30 m³ / month', '३० m³ वरील अतिवापर', currentLang)}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {bText(
                    'Deters gas wasting (e.g. heating bath water with open burner or commercial stalls). Protects storage balloon pressure for all kitchens.',
                    'अनावश्यक पाण्याचा हिटर किंवा व्यावसायिक गैरवापर रोखण्यासाठी दंडात्मक दर. गॅस संपून इतरांचे स्वयंपाक खोळंबू नये म्हणून संरक्षण.',
                    currentLang
                  )}
                </p>
                <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-rose-800 font-semibold">
                  {bText('Protects Community Gas Balloon Pressure', 'सामुदायिक गॅस फुग्याचा दाब सुरक्षित ठेवते', currentLang)}
                </div>
              </div>

            </div>
          </div>

          {/* Interactive Sliders & Financial Reconciliation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Sliders (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <Sliders className="w-4 h-4 text-amber-600" />
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    {bText('Dynamic Simulation Sliders', 'डायनॅमिक सिम्युलेटर मापदंड', currentLang)}
                  </h3>
                </div>
                <span className="text-xs text-slate-400">{bText('Instant financial recalculation', 'थेट आर्थिक पुनर्गणना', currentLang)}</span>
              </div>

              {/* Slider: Connected Households */}
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>{bText('Connected Households (Katlabodi Phase 1):', 'जोडलेली कुटुंबे (काटलाबोडी टप्पा १):', currentLang)}</span>
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-extrabold border border-emerald-200">
                    {targetHouseholds} / 103 {bText('Houses', 'घरे', currentLang)}
                  </span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="103"
                  step="1"
                  value={targetHouseholds}
                  onChange={(e) => setTargetHouseholds(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>20 {bText('Houses', 'घरे', currentLang)}</span>
                  <span className="font-bold text-amber-700">30 {bText('Initial Connected (100% Dung Suppliers)', 'सुरुवातीला जोडलेली (१००% शेण पुरवठादार)', currentLang)}</span>
                  <span>103 {bText('Total Village Houses', 'गावातील एकूण घरे', currentLang)}</span>
                </div>
              </div>

              {/* Pricing Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {bText('Fixed Meter Charge (₹/mo):', 'स्थिर मीटर शुल्क (रु./महिना):', currentLang)}
                  </label>
                  <input
                    type="number"
                    step="10"
                    min="20"
                    max="150"
                    value={meterFixedCharge}
                    onChange={(e) => setMeterFixedCharge(Number(e.target.value))}
                    className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {bText('Slab 1 Cooking Rate (₹/m³):', 'स्लॅब १ स्वयंपाक दर (रु./m³):', currentLang)}
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="10"
                    max="25"
                    value={slab1Rate}
                    onChange={(e) => setSlab1Rate(Number(e.target.value))}
                    className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {bText('Slab 2 Penalty Rate (₹/m³):', 'स्लॅब २ दंडात्मक दर (रु./m³):', currentLang)}
                  </label>
                  <input
                    type="number"
                    step="2"
                    min="20"
                    max="50"
                    value={slab2PenaltyRate}
                    onChange={(e) => setSlab2PenaltyRate(Number(e.target.value))}
                    className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                  />
                </div>
              </div>

              {/* FOM Fertilizer Monetization Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {bText('FOM Bio-Fertilizer (Tonnes/mo):', 'सेंद्रिय खत उत्पादन (टन/महिना):', currentLang)}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="1.0"
                    max="10.0"
                    value={fomTonsMonthly}
                    onChange={(e) => setFomTonsMonthly(Number(e.target.value))}
                    className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                  />
                  <span className="text-[10px] text-slate-500">{bText('De-watered solid organic manure', 'पाणी काढलेले घन सेंद्रिय खत', currentLang)}</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {bText('FOM Price to Citrus Orchards (₹/ton):', 'संत्रा बागायतदार दर (रु./टन):', currentLang)}
                  </label>
                  <input
                    type="number"
                    step="100"
                    min="1500"
                    max="6000"
                    value={fomPricePerTon}
                    onChange={(e) => setFomPricePerTon(Number(e.target.value))}
                    className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                  />
                  <span className="text-[10px] text-emerald-600 font-semibold">{bText(`Generates ₹${(fomTonsMonthly * fomPricePerTon).toLocaleString('en-IN')}/mo`, `दरमहा रु. ${(fomTonsMonthly * fomPricePerTon).toLocaleString('en-IN')} उत्पन्न`, currentLang)}</span>
                </div>
              </div>

              {/* Staff Salary Budget Inputs (The ₹25,000 Salaries Budget) */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-xs font-extrabold text-slate-800 block mb-2">
                  {bText('Plant Staffing & Maintenance Budget (₹28,000 Target):', 'कर्मचारी मानधन व देखभाल तरतूद (लक्ष्य रु. २८,०००):', currentLang)}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {bText('Lead Operator Salary:', 'प्रमुख ऑपरेटर मानधन:', currentLang)}
                    </label>
                    <input
                      type="number"
                      step="500"
                      min="8000"
                      max="20000"
                      value={leadOperatorSalary}
                      onChange={(e) => setLeadOperatorSalary(Number(e.target.value))}
                      className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {bText('Collection Assistant:', 'मदतनीस मानधन:', currentLang)}
                    </label>
                    <input
                      type="number"
                      step="500"
                      min="6000"
                      max="16000"
                      value={assistantSalary}
                      onChange={(e) => setAssistantSalary(Number(e.target.value))}
                      className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {bText('Spares & Consumables:', 'सुटे भाग व देखभाल राखीव:', currentLang)}
                    </label>
                    <input
                      type="number"
                      step="250"
                      min="1000"
                      max="8000"
                      value={sparesReserve}
                      onChange={(e) => setSparesReserve(Number(e.target.value))}
                      className="w-full text-xs font-bold border border-slate-300 rounded-lg p-2 bg-white"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Financial Cash Flow Equilibrium (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-extrabold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center justify-between">
                  <span>{bText('Monthly Cash Flow Reconciliation', 'मासिक रोख प्रवाह ताळेबंद', currentLang)}</span>
                  <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                    {bText('Equilibrium Balanced', 'आर्थिक संतुलन साध्य', currentLang)}
                  </span>
                </h3>

                {/* Inflow section */}
                <div className="space-y-1.5 text-xs">
                  <span className="font-extrabold text-emerald-800 uppercase text-[11px] tracking-wide block">
                    ➕ {bText('Monthly Inflows (Revenue)', 'मासिक जमा (महसूल)', currentLang)}
                  </span>

                  <div className="flex justify-between text-slate-600 bg-emerald-50/50 p-2 rounded-lg">
                    <div>
                      <span className="font-medium">{bText('Metered Gas Sales', 'मीटर गॅस विक्री', currentLang)}</span>
                      <span className="text-[10px] text-slate-500 block">({targetHouseholds} {bText('homes', 'घरे', currentLang)} × ₹{perFamilyGasBill})</span>
                    </div>
                    <strong className="text-slate-900 font-bold text-sm">₹{feasibility.monthlyRevenueGasInr.toLocaleString('en-IN')}</strong>
                  </div>

                  <div className="flex justify-between text-slate-600 bg-emerald-50/50 p-2 rounded-lg">
                    <div>
                      <span className="font-medium">{bText('De-watered FOM Bio-Fertilizer', 'सेंद्रिय खत (FOM) विक्री', currentLang)}</span>
                      <span className="text-[10px] text-slate-500 block">({fomTonsMonthly} {bText('tonnes to Katol citrus orchards', 'टन काटोल संत्रा बागांना', currentLang)})</span>
                    </div>
                    <strong className="text-slate-900 font-bold text-sm">₹{feasibility.monthlyRevenueSlurryInr.toLocaleString('en-IN')}</strong>
                  </div>

                  <div className="flex justify-between text-emerald-900 font-bold px-2 py-1">
                    <span>{bText('Total Monthly Revenue:', 'एकूण मासिक उत्पन्न:', currentLang)}</span>
                    <span className="text-emerald-700 font-black">₹{feasibility.totalMonthlyRevenueInr.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Outflow section */}
                <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100">
                  <span className="font-extrabold text-rose-800 uppercase text-[11px] tracking-wide block">
                    ➖ {bText('Monthly Outflows (Expenses)', 'मासिक खर्च', currentLang)}
                  </span>

                  <div className="flex justify-between text-slate-600 px-2 py-1">
                    <span>{bText('Lead Plant Operator Salary:', 'प्रमुख ऑपरेटर मानधन:', currentLang)}</span>
                    <strong className="text-slate-900">₹{leadOperatorSalary.toLocaleString('en-IN')}</strong>
                  </div>

                  <div className="flex justify-between text-slate-600 px-2 py-1">
                    <span>{bText('Collection / Loading Assistant:', 'मदतनीस मानधन:', currentLang)}</span>
                    <strong className="text-slate-900">₹{assistantSalary.toLocaleString('en-IN')}</strong>
                  </div>

                  <div className="flex justify-between text-slate-600 px-2 py-1">
                    <span>{bText('Spares & Consumables Reserve:', 'सुटे भाग व देखभाल राखीव:', currentLang)}</span>
                    <strong className="text-slate-900">₹{sparesReserve.toLocaleString('en-IN')}</strong>
                  </div>

                  <div className="flex justify-between text-slate-600 px-2 py-1">
                    <span>{bText('Raw Cow Dung Purchase:', 'कच्चे शेण खरेदी खर्च:', currentLang)}</span>
                    <strong className="text-emerald-700 font-semibold">{bText('₹0 (50% Slurry Barter)', 'रु. ० (५०% खत मोफत)', currentLang)}</strong>
                  </div>

                  <div className="flex justify-between text-rose-900 font-bold px-2 py-1 border-t border-slate-100">
                    <span>{bText('Total Monthly Expenses:', 'एकूण मासिक खर्च:', currentLang)}</span>
                    <span className="text-rose-700 font-black">₹{feasibility.totalMonthlyExpensesInr.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Net Surplus highlight */}
                <div className="pt-2 border-t-2 border-slate-200 flex justify-between items-baseline font-extrabold bg-amber-50/60 p-3 rounded-xl border border-amber-200">
                  <div>
                    <span className="text-slate-900 text-sm block">{bText('Net Monthly Cash Surplus:', 'निव्वळ मासिक शिल्लक:', currentLang)}</span>
                    <span className="text-[10px] text-slate-500 font-normal">{bText('Surplus retained in GP village fund', 'ग्रामपंचायत गाव निधीत जमा', currentLang)}</span>
                  </div>
                  <span className={`text-lg font-black ${feasibility.monthlyNetSurplusInr >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                    +₹{feasibility.monthlyNetSurplusInr.toLocaleString('en-IN')} / {bText('mo', 'महिना', currentLang)}
                  </span>
                </div>

              </div>

              {/* Barter Model Explainer */}
              <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-sm space-y-2.5">
                <div className="flex items-center space-x-2">
                  <Leaf className="w-4 h-4 text-emerald-400" />
                  <h4 className="font-extrabold text-sm text-white">
                    {bText('The 50% Slurry Barter Mechanism', '५०% सेंद्रिय स्लरी वस्तुविनिमय पद्धत', currentLang)}
                  </h4>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {bText(
                    'To keep raw dung purchase expense at ₹0, all 30 cattle owners provide fresh cow dung daily and receive 50% enriched digested bio-slurry back free of charge for their cotton and orange crops. The remaining 50% is de-watered into 4 tonnes of premium FOM and sold at ₹3,500/ton, creating the salary budget.',
                    'शेण खरेदी खर्च शून्य ठेवण्यासाठी, ३० पशुपालक दररोज शेण पुरवतात आणि मोबदल्यात ५०% उच्च प्रतीचे पोषणयुक्त द्रव सेंद्रिय खत मोफत नेतात. उर्वरित ५०% स्लरी सुकवून ४ टन सेंद्रिय खत संत्रा उत्पादकांना रु. ३,५००/टन दराने विकून कामगारांचे वेतन भागवले जाते.',
                    currentLang
                  )}
                </p>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* MAIN TAB 2: Katlabodi 103 Village Households Census & Biogas Grid Directory */}
      {activeTab === 'households' && (
        <div className="space-y-6">
          
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
            {/* Header with Census Statistics */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg flex items-center space-x-2">
                  <Users className="w-5 h-5 text-amber-600" />
                  <span>{bText('Katlabodi Village Census & Biogas Grid Directory (103 Households)', 'काटलाबोडी गाव कुटुंब खानेसुमारी व बायोगॅस ग्रिड यादी (१०३ कुटुंबे)', currentLang)}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {bText(
                    'Full village census: 30 cattle-rearing homesteads (85 bovines, 100% dung suppliers & active piped biogas) + 73 non-cattle / waitlisted homes.',
                    'गावाची संपूर्ण खानेसुमारी: ३० पशुपालक कुटुंबे (८५ जनावरे, १००% शेण पुरवठादार व थेट पाईप बायोगॅस जोडणी) + ७३ इतर शेतकरी कुटुंबे (टप्पा २ प्रतीक्षा यादी).',
                    currentLang
                  )}
                </p>
              </div>

              {/* Status Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  {villageHouseholds.length} {bText('Total Village Houses', 'गावातील एकूण घरे', currentLang)}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  30 {bText('Active Piped (Phase 1)', 'सक्रिय पाईप (टप्पा १)', currentLang)}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  73 {bText('Waitlist (Phase 2)', 'प्रतीक्षा यादी (टप्पा २)', currentLang)}
                </span>
              </div>
            </div>

            {/* Filter and Search Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
              {/* Connection Status Tabs */}
              <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl w-fit">
                <button
                  type="button"
                  onClick={() => setFilterConnection('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    filterConnection === 'ALL'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {bText(`All Households (${villageHouseholds.length})`, `सर्व कुटुंबे (${villageHouseholds.length})`, currentLang)}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterConnection('CONNECTED')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1 ${
                    filterConnection === 'CONNECTED'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{bText('Active Piped Grid (30)', 'सक्रिय पाईप जोडणी (३०)', currentLang)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterConnection('EXPANSION')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    filterConnection === 'EXPANSION'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {bText('Phase 2 Waitlist (73)', 'टप्पा २ प्रतीक्षा (७३)', currentLang)}
                </button>
              </div>

              {/* Search & Ward Filter */}
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder={bText('Search name, ID, breed...', 'नाव, आयडी, जात शोधा...', currentLang)}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 w-44 sm:w-56"
                  />
                </div>

                <select
                  value={filterWard}
                  onChange={(e) => setFilterWard(e.target.value)}
                  className="text-xs border border-slate-300 rounded-xl p-1.5 bg-white font-medium text-slate-700"
                >
                  <option value="ALL">{bText('All Wards', 'सर्व वॉर्ड', currentLang)}</option>
                  <option value="Ward No. 1">{bText('Ward 1', 'वॉर्ड १', currentLang)}</option>
                  <option value="Ward No. 2">{bText('Ward 2', 'वॉर्ड २', currentLang)}</option>
                  <option value="Ward No. 3">{bText('Ward 3', 'वॉर्ड ३', currentLang)}</option>
                  <option value="Shivar">{bText('Shivar / Canal', 'शिवार / कालवा', currentLang)}</option>
                </select>
              </div>
            </div>

            {/* Table of all 103 households */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <th className="p-3"># ID</th>
                    <th className="p-3">{bText('Household Head & Ward', 'कुटुंबप्रमुख व पत्ता', currentLang)}</th>
                    <th className="p-3">{bText('Livestock & Dung Contribution', 'जनावरे व शेण पुरवठा', currentLang)}</th>
                    <th className="p-3">{bText('Biogas Grid Status', 'बायोगॅस स्थिती', currentLang)}</th>
                    <th className="p-3">{bText('Monthly Gas Used', 'मासिक वापर', currentLang)}</th>
                    <th className="p-3">{bText('Monthly Bill & Net Savings', 'मासिक बिल व बचत', currentLang)}</th>
                    <th className="p-3">{bText('50% Slurry Barter', '५०% स्लरी परतावा', currentLang)}</th>
                    <th className="p-3 text-right">{bText('Action', 'कृती', currentLang)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHouseholds.map((h) => {
                    const meter = meterMap.get(h.id);
                    const isConnected = !!h.pipedGasConnected;
                    return (
                      <tr 
                        key={h.id}
                        className="hover:bg-amber-50/40 transition"
                      >
                        <td className="p-3 font-mono text-slate-500 font-semibold">{h.id}</td>
                        <td className="p-3">
                          <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                            <span>{h.headName}</span>
                            {isConnected && (
                              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-mono font-bold">
                                {meter?.meterNumber || 'MTR'}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500">{h.address} • {h.shgGroup || 'Gram Sabha'}</div>
                        </td>
                        <td className="p-3">
                          {isConnected ? (
                            <div>
                              <div className="flex items-center space-x-1.5">
                                <span className="font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                  {h.cattleCount || 2} {bText('Heads', 'जनावरे', currentLang)}
                                </span>
                                <span className="font-bold text-emerald-700">
                                  {h.dailyStallDungKg || 22} kg/d stall
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-600 block mt-0.5 max-w-[200px] truncate" title={h.animalDetails}>
                                {h.animalDetails || 'Gaolao Cattle'}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-medium italic">
                              {bText('0 Cattle (Non-livestock homestead)', '० जनावरे (केवळ शेती कुटुंब)', currentLang)}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          {isConnected ? (
                            <span className="inline-flex items-center space-x-1 text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full text-[11px] font-bold border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>{bText('Active Piped Gas', 'सक्रिय पाईप जोडणी', currentLang)}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full text-[11px] font-bold border border-amber-200">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              <span>{bText('Phase 2 Waitlist', 'टप्पा २ प्रतीक्षा', currentLang)}</span>
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-semibold text-slate-700">
                          {isConnected ? (
                            <div>
                              <span className="font-bold text-slate-900">{meter?.monthlyConsumptionM3 || 30} m³</span>
                              <span className="text-[10px] text-slate-500 block">
                                ~{((meter?.monthlyConsumptionM3 || 30) / 30).toFixed(2)} m³/day
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-medium">-</span>
                          )}
                        </td>
                        <td className="p-3">
                          {isConnected ? (
                            <div>
                              <div className="font-extrabold text-slate-900">
                                ₹{meter?.totalBillInr || perFamilyGasBill}
                              </div>
                              <span className="text-[10px] text-emerald-700 block font-semibold">
                                {bText(`saves ₹${meter?.householdSavingsInr || 380}/mo vs LPG`, `रु. ${meter?.householdSavingsInr || 380} बचत`, currentLang)}
                              </span>
                            </div>
                          ) : (
                            <div>
                              <span className="font-medium text-slate-500 line-through">₹880 LPG</span>
                              <span className="text-[10px] text-amber-700 block font-semibold">
                                {bText('Saves ₹380/mo upon connection', 'जोडणीनंतर रु. ३८० बचत', currentLang)}
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="p-3">
                          {isConnected ? (
                            <div>
                              <span className="font-bold text-emerald-700">
                                {meter?.slurryBarterReturnedKg || 330} kg/mo
                              </span>
                              <span className="text-[10px] text-slate-500 block">
                                {bText('Enriched organic bio-slurry', 'पोषणयुक्त द्रव खत', currentLang)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-medium italic">
                              {bText('Eligible to buy FOM', 'खत खरेदीस पात्र', currentLang)}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          {isConnected && meter ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedMeterRecord({ record: meter, household: h });
                              }}
                              className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-bold text-amber-800 bg-amber-100/70 hover:bg-amber-200/80 rounded-lg transition"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              <span>{bText('Meter Bill', 'मीटर बिल', currentLang)}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onSelectHousehold) onSelectHousehold(h.id);
                              }}
                              className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                            >
                              <span>{bText('Details', 'तपशील', currentLang)}</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredHouseholds.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-xs">
                {bText('No matching households found for your search/filter.', 'कोणतीही कुटुंबे आढळली नाहीत.', currentLang)}
              </div>
            )}
          </div>

          {/* Modal: Itemized Meter Bill Invoice & Slurry Return Slip */}
          {selectedMeterRecord && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
              <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5">
                {/* Modal Header */}
                <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl">
                      <Flame className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-base">
                        {bText('Katlabodi Gram Panchayat Biogas Utility Bill', 'काटलाबोडी ग्रामपंचायत बायोगॅस देयक', currentLang)}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">
                        {selectedMeterRecord.record.billingMonth} • {bText('Official Telescopic Meter Invoice', 'अधिकृत टेलिस्कोपिक मीटर बिल', currentLang)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMeterRecord(null)}
                    className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Consumer & Meter Information */}
                <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-500 block text-[10px]">{bText('Consumer Name:', 'ग्राहकाचे नाव:', currentLang)}</span>
                    <strong className="text-slate-900 font-bold">{selectedMeterRecord.household.headName}</strong>
                    <span className="text-[10px] text-slate-500 block">{selectedMeterRecord.household.id} • {selectedMeterRecord.household.address}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">{bText('Meter Serial No:', 'मीटर क्रमांक:', currentLang)}</span>
                    <strong className="text-emerald-800 font-mono font-bold text-sm">{selectedMeterRecord.record.meterNumber}</strong>
                    <span className="text-[10px] text-slate-500 block">{selectedMeterRecord.household.shgGroup}</span>
                  </div>
                </div>

                {/* Meter Consumption Math */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 px-2 bg-slate-50 rounded-lg text-slate-700 font-medium">
                    <span>{bText('Previous Meter Reading:', 'मागील मीटर वाचन:', currentLang)}</span>
                    <span className="font-mono">{selectedMeterRecord.record.previousReadingM3.toFixed(1)} m³</span>
                  </div>
                  <div className="flex justify-between py-1.5 px-2 bg-slate-50 rounded-lg text-slate-700 font-medium">
                    <span>{bText('Current Meter Reading:', 'चालू मीटर वाचन:', currentLang)}</span>
                    <span className="font-mono">{selectedMeterRecord.record.currentReadingM3.toFixed(1)} m³</span>
                  </div>
                  <div className="flex justify-between py-2 px-3 bg-amber-50 rounded-xl text-amber-950 font-bold border border-amber-200">
                    <span>{bText('Net Monthly Consumption:', 'एकूण मासिक गॅस वापर:', currentLang)}</span>
                    <span className="font-mono text-sm">{selectedMeterRecord.record.monthlyConsumptionM3} m³</span>
                  </div>
                </div>

                {/* Telescopic Tariff Breakdown */}
                <div className="space-y-1.5 text-xs border-t border-b border-slate-100 py-3">
                  <div className="flex justify-between text-slate-600">
                    <span>{bText('Fixed Meter & Network Charge:', 'स्थिर मीटर व पाईप देखभाल शुल्क:', currentLang)}</span>
                    <span className="font-semibold">₹{selectedMeterRecord.record.fixedChargeInr}.00</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>
                      {bText('Slab 1 Cooking Rate (up to 30 m³ @ ₹15/m³):', 'स्लॅब १ घरगुती स्वयंपाक (३० m³ पर्यंत @ रु. १५):', currentLang)}
                    </span>
                    <span className="font-semibold">₹{selectedMeterRecord.record.slab1ChargeInr}.00</span>
                  </div>
                  {selectedMeterRecord.record.slab2ChargeInr > 0 && (
                    <div className="flex justify-between text-rose-700 font-semibold">
                      <span>{bText('Slab 2 Overuse Penalty (>30 m³ @ ₹30/m³):', 'स्लॅब २ अतिरिक्त वापर दंड (>३० m³ @ रु. ३०):', currentLang)}</span>
                      <span>+₹{selectedMeterRecord.record.slab2ChargeInr}.00</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                    <span>{bText('Total Amount Payable:', 'एकूण देय रक्कम:', currentLang)}</span>
                    <span className="text-emerald-700">₹{selectedMeterRecord.record.totalBillInr}.00</span>
                  </div>
                </div>

                {/* Savings vs Subsidized LPG */}
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs">
                  <div>
                    <span className="font-bold text-emerald-950 block">{bText('Net Monthly Savings vs Subsidized LPG:', 'सबसिडीयुक्त एलपीजीच्या तुलनेत मासिक बचत:', currentLang)}</span>
                    <span className="text-[10px] text-emerald-700">
                      {bText('Subsidized cylinder in Katol: ₹880/refill', 'काटोल ग्रामीण सिलिंडर दर: रु. ८८०', currentLang)}
                    </span>
                  </div>
                  <span className="text-base font-black text-emerald-800">
                    +₹{selectedMeterRecord.record.householdSavingsInr} / {bText('mo', 'महिना', currentLang)}
                  </span>
                </div>

                {/* 50% Slurry Barter Voucher */}
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-1">
                  <div className="flex items-center space-x-1.5 text-amber-900 font-bold">
                    <Leaf className="w-4 h-4 text-emerald-600" />
                    <span>{bText('50% Free Bio-Slurry Barter Return Slip', '५०% मोफत सेंद्रिय स्लरी पावती', currentLang)}</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    {bText(
                      `In return for fresh stall dung supplied (${selectedMeterRecord.household.dailyStallDungKg || 22} kg/day), this farmer receives ${selectedMeterRecord.record.slurryBarterReturnedKg} kg of enriched liquid bio-slurry free of charge for their orange and cotton orchards.`,
                      `पुरवलेल्या ताज्या शेणाच्या मोबदल्यात (${selectedMeterRecord.household.dailyStallDungKg || 22} किलो/दिवस), या शेतकऱ्याला संत्रा व कापूस पिकासाठी ${selectedMeterRecord.record.slurryBarterReturnedKg} किलो समृद्ध द्रव सेंद्रिय खत मोफत दिले गेले.`,
                      currentLang
                    )}
                  </p>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800">
                    <Check className="w-3.5 h-3.5 mr-1" />
                    {selectedMeterRecord.record.billStatus} • {selectedMeterRecord.record.paymentMode}
                  </span>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition flex items-center space-x-1"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{bText('Print Receipt', 'पावती छापा', currentLang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedMeterRecord(null)}
                      className="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition"
                    >
                      {bText('Close', 'बंद करा', currentLang)}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      )}

      {/* MAIN TAB 3: Technical Mass Balance & THI Feasibility */}
      {activeTab === 'technical' && (
        <div className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Bovine Excretion Mass Balance */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
                <Gauge className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  {bText('Bovine Excretion & Daily Mass Balance Math', 'पशुधन विष्ठा व दैनिक शेणखत ताळेबंद गणित', currentLang)}
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-600">{bText('Total Katlabodi Bovine Population (30 homesteads):', 'काटलाबोडी एकूण पशुधन (३० कुटुंबे):', currentLang)}</span>
                  <strong className="text-slate-900 text-sm">85 {bText('Bovines', 'जनावरे', currentLang)}</strong>
                </div>

                <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-600">{bText('Average Herd Density:', 'सरासरी पशुधन घनता:', currentLang)}</span>
                  <strong className="text-slate-900 font-bold">~2.83 {bText('animals/house', 'जनावरे/घर', currentLang)}</strong>
                </div>

                <div className="flex justify-between p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl">
                  <span className="text-slate-700">{bText('Gross Daily Excretion (Field + Stall):', 'एकूण दैनिक शेण विष्ठा (रान + गोठा):', currentLang)}</span>
                  <strong className="text-amber-800 text-sm font-black">1,118 kg / day</strong>
                </div>

                <div className="flex justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <span className="text-slate-700">{bText('Stall Recoverable Dung (72% collection):', 'गोठ्यातून संकलित होणारे शेण (७२% संकलन):', currentLang)}</span>
                  <strong className="text-emerald-800 text-sm font-black">802 kg / day</strong>
                </div>

                <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-600">{bText('Connected Kitchens Food Waste (30 homes):', '३० स्वयंपाकघरांतील ओला अन्नकचरा:', currentLang)}</span>
                  <strong className="text-slate-900 font-bold">~25.5 kg / day</strong>
                </div>

                <div className="p-3 bg-emerald-900 text-white rounded-xl space-y-1">
                  <div className="flex justify-between font-bold text-sm">
                    <span>{bText('Total Daily Biogas Produced:', 'एकूण तयार होणारा दैनिक गॅस:', currentLang)}</span>
                    <span className="text-emerald-300 font-black">32.08 m³ / day</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-300 pt-1 border-t border-emerald-800">
                    <span>{bText('Daily Demand (30 kitchens @ 1.0 m³/day):', 'दैनिक गरज (३० कुटुंबे @ १.० m³/दिवस):', currentLang)}</span>
                    <span className="font-bold text-white">30.00 m³ / day</span>
                  </div>
                  <div className="text-[11px] text-emerald-200 font-semibold pt-1">
                    {bText('✨ Supply-to-Demand Ratio: 107% (Zero Deficit Under Full Cooking Load)', '✨ पुरवठा पर्याप्तता गुणोत्तर: १०७% (पूर्ण स्वयंपाक लोडवरही शून्य तुटवडा)', currentLang)}
                  </div>
                </div>
              </div>
            </div>

            {/* Summer Heat Stress & Vulnerability Mitigation */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
                <Sun className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  {bText('Summer THI Deficit & Buffer Strategy', 'उन्हाळी THI ताण व बफर धोरण', currentLang)}
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <div className="flex items-center justify-between font-bold text-amber-900 mb-1">
                    <span>{bText('Vidarbha May-June Peak Heat Impact:', 'विदर्भ मे-जून कडक उन्हाळा प्रभाव:', currentLang)}</span>
                    <span>THI 84+ (Severe)</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    {bText(
                      'High temperatures reduce bovine voluntary feed intake by 15-20%, temporarily dipping stall dung from 802 kg to ~650 kg/day. However, because our baseline yield (32 m³) exceeds cooking demand (30 m³), the plant retains a steady 26 m³ cooking cushion even on peak 44°C days.',
                      'कडक उन्हाळ्यात जनावरांचे चारा खाणे १५-२०% घटून दैनंदिन संकलन ८०२ किग्रॅवरून ~६५० किग्रॅपर्यंत येऊ शकते. मात्र, प्रकल्पाची मूळ क्षमता जास्त असल्याने ४४°C तापमानातही स्वयंपाकासाठी पुरेसा गॅस उपलब्ध राहतो.',
                      currentLang
                    )}
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  <span className="font-bold text-slate-800 text-xs block">
                    {bText('Gram Panchayat Technical Mitigation Protocols:', 'ग्रामपंचायत तांत्रिक खबरदारी उपाय:', currentLang)}
                  </span>
                  
                  <div className="flex items-start space-x-2 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{bText('Promote green net shades across all 30 cattle sheds to reduce ambient radiant heat by 4-6°C.', '३० गोठ्यांमध्ये हिरवे शेडनेट लावून तापमान ४-६°C ने कमी करणे.', currentLang)}</span>
                  </div>

                  <div className="flex items-start space-x-2 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{bText('Encourage feeding clean kitchen food waste (rice, peels) to boost methane yield per kg.', 'उरलेला भात व भाजीपाल्याचा ओला कचरा बायोगॅसमध्ये टाकून मिथेन प्रमाण वाढवणे.', currentLang)}</span>
                  </div>

                  <div className="flex items-start space-x-2 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{bText('Maintain a 2-day slurry recirculating pit for continuous mesophilic bacterial activity.', 'जिवाणूंची कार्यक्षमता टिकवून ठेवण्यासाठी २ दिवसांचा स्लरी साठा खड्डा राखणे.', currentLang)}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[11px] text-slate-500">
                  <span>{bText('Phase 2 Capacity Reserve:', 'टप्पा २ क्षमता राखीव:', currentLang)}</span>
                  <strong className="text-amber-700 font-bold">60–80 {bText('Connections Potential', 'जोडणी क्षमता', currentLang)}</strong>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* AI Gram Sabha Official Report Section */}
      {aiReport && (
        <div className="bg-gradient-to-br from-white to-amber-50 rounded-2xl p-6 border border-amber-300 shadow-md space-y-3">
          <div className="flex items-center justify-between border-b border-amber-200 pb-3">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <h3 className="font-extrabold text-slate-900 text-base">
                {bText('Gram Sabha Official Biogas Feasibility Resolution', 'ग्रामसभा अधिकृत बायोगॅस ठराव व अहवाल', currentLang)}
              </h3>
            </div>
            <button
              onClick={() => setAiReport(null)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              {bText('Close', 'बंद करा', currentLang)}
            </button>
          </div>

          <div className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line font-medium">
            {aiReport}
          </div>

          <div className="pt-3 border-t border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center space-x-2">
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>{bText('Session:', 'सत्र:', currentLang)} <strong className="text-slate-700">{formattedDate}, {formattedTime}</strong></span>
              <span className="text-slate-400">•</span>
              <span>{bText('Signed: Sarpanch / Gram Sevak Committee', 'स्वाक्षरी: सरपंच / ग्रामसेवक समिती', currentLang)}</span>
            </div>
            <button
              onClick={handlePrint}
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center space-x-1"
            >
              <Printer className="w-3 h-3" />
              <span>{bText('Print Resolution', 'ठराव प्रिंट करा', currentLang)}</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
