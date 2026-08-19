import React, { useState, useMemo } from 'react';
import { 
  Factory, 
  Flame, 
  Milk, 
  Plus, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Calendar, 
  Filter, 
  Search, 
  Download, 
  Sparkles, 
  ShieldCheck, 
  HeartPulse, 
  Activity, 
  Droplets,
  Layers,
  ThermometerSnowflake,
  Clock,
  User,
  ArrowUpDown
} from 'lucide-react';
import { 
  Village, 
  Household, 
  Animal, 
  AnimalObservation, 
  DungProcurementRecord, 
  MilkProcurementRecord, 
  SupportedLanguage,
  WeatherData 
} from '../types';
import { getTranslation } from '../services/translations';

interface BiogasAndDairyPlantDashboardProps {
  village: Village | undefined;
  allVillages: Village[];
  households: Household[];
  animals: Animal[];
  observations: AnimalObservation[];
  dungProcurementLogs: DungProcurementRecord[];
  milkProcurementLogs: MilkProcurementRecord[];
  onAddDungRecord: (record: DungProcurementRecord) => void;
  onAddMilkRecord: (record: MilkProcurementRecord) => void;
  weather: WeatherData;
  currentLang: SupportedLanguage;
  onSelectHousehold?: (hhId: string) => void;
}

export const BiogasAndDairyPlantDashboard: React.FC<BiogasAndDairyPlantDashboardProps> = ({
  village,
  allVillages,
  households,
  animals,
  observations,
  dungProcurementLogs,
  milkProcurementLogs,
  onAddDungRecord,
  onAddMilkRecord,
  weather,
  currentLang,
  onSelectHousehold
}) => {
  const [activeTab, setActiveTab] = useState<'survival' | 'dung_procurement' | 'milk_procurement' | 'cow_health'>('survival');
  
  // Quick Log Modals
  const [showDungModal, setShowDungModal] = useState<boolean>(false);
  const [showMilkModal, setShowMilkModal] = useState<boolean>(false);

  // Form State for Dung Entry
  const [dungForm, setDungForm] = useState({
    villageId: village?.id !== 'ALL' && village?.id ? village.id : 'NGP-V01',
    householdId: 'HH-00024',
    farmerName: 'Rameshwar Bhaurao Patil',
    quantityKg: 30,
    ratePerKg: 2.0,
    moistureGrade: 'OPTIMAL_MOIST' as 'OPTIMAL_MOIST' | 'DRY_MIXED' | 'WATERLOGGED',
    foreignMatterPercent: 3.0,
    collectorName: 'Pardi SHG Energy Team',
    notes: ''
  });

  // Form State for Milk Entry
  const [milkForm, setMilkForm] = useState({
    villageId: village?.id !== 'ALL' && village?.id ? village.id : 'NGP-V01',
    householdId: 'HH-00024',
    farmerName: 'Rameshwar Bhaurao Patil',
    session: 'MORNING' as 'MORNING' | 'EVENING',
    animalSpecies: 'Cow' as 'Cow' | 'Buffalo' | 'Mixed',
    quantityLiters: 6.5,
    fatPercent: 4.2,
    snfPercent: 8.6,
    ratePerLiter: 38.0,
    qualityStatus: 'EXCELLENT' as 'EXCELLENT' | 'STANDARD' | 'LOW_FAT_WARNING' | 'SOUR_REJECTED',
    dairyCenterName: 'Pardi Gramin Milk Center',
    receivedBy: 'Center Operator'
  });

  // AI Plant Survival Advisor
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);

  // Filter logs by selected village
  const filteredDungLogs = useMemo(() => {
    if (!village || village.id === 'ALL') return dungProcurementLogs;
    return dungProcurementLogs.filter(d => d.villageId === village.id);
  }, [dungProcurementLogs, village]);

  const filteredMilkLogs = useMemo(() => {
    if (!village || village.id === 'ALL') return milkProcurementLogs;
    return milkProcurementLogs.filter(m => m.villageId === village.id);
  }, [milkProcurementLogs, village]);

  // Aggregate Stats
  const totalDungCollectedKg = filteredDungLogs.reduce((acc, curr) => acc + curr.quantityKg, 0);
  const totalDungPaidInr = filteredDungLogs.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalMilkCollectedL = filteredMilkLogs.reduce((acc, curr) => acc + curr.quantityLiters, 0);
  const totalMilkPaidInr = filteredMilkLogs.reduce((acc, curr) => acc + curr.totalAmount, 0);

  // Average Milk Quality
  const avgFat = filteredMilkLogs.length > 0
    ? (filteredMilkLogs.reduce((acc, curr) => acc + curr.fatPercent, 0) / filteredMilkLogs.length).toFixed(1)
    : '4.2';

  const avgSnf = filteredMilkLogs.length > 0
    ? (filteredMilkLogs.reduce((acc, curr) => acc + curr.snfPercent, 0) / filteredMilkLogs.length).toFixed(1)
    : '8.7';

  // Plant Survival & Sustainability Index Calculation
  // Survival factors: Supply reliability, quality consistency, farmer retention, heat stress cushion
  const dailyTargetDung = 2500; // for 100m³ plant
  const estimatedDailyIntake = totalDungCollectedKg > 0 ? (totalDungCollectedKg / Math.max(1, new Set(filteredDungLogs.map(l => l.date)).size)) : 1450;
  const supplySufficiencyRatio = Math.min(1.2, estimatedDailyIntake / dailyTargetDung);
  
  const plantSurvivalScore = Math.min(98, Math.max(25, Math.round(
    (supplySufficiencyRatio * 50) + 
    (Number(avgFat) >= 4.0 ? 20 : 10) + 
    (weather.thi < 75 ? 20 : weather.thi < 82 ? 12 : 5) + 
    8
  )));

  const handleCreateDungRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: DungProcurementRecord = {
      id: `DUNG-REC-${Date.now().toString().slice(-6)}`,
      villageId: dungForm.villageId,
      householdId: dungForm.householdId,
      farmerName: dungForm.farmerName,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toTimeString().slice(0, 5),
      quantityKg: dungForm.quantityKg,
      ratePerKg: dungForm.ratePerKg,
      totalAmount: Math.round(dungForm.quantityKg * dungForm.ratePerKg * 10) / 10,
      moistureGrade: dungForm.moistureGrade,
      foreignMatterPercent: dungForm.foreignMatterPercent,
      acceptanceStatus: 'ACCEPTED',
      plantId: 'BIO-PLANT-PARDI-100M3',
      collectorName: dungForm.collectorName,
      notes: dungForm.notes
    };
    onAddDungRecord(newRecord);
    setShowDungModal(false);
  };

  const handleCreateMilkRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: MilkProcurementRecord = {
      id: `MILK-REC-${Date.now().toString().slice(-6)}`,
      villageId: milkForm.villageId,
      householdId: milkForm.householdId,
      farmerName: milkForm.farmerName,
      date: new Date().toISOString().slice(0, 10),
      session: milkForm.session,
      animalSpecies: milkForm.animalSpecies,
      quantityLiters: milkForm.quantityLiters,
      fatPercent: milkForm.fatPercent,
      snfPercent: milkForm.snfPercent,
      ratePerLiter: milkForm.ratePerLiter,
      totalAmount: Math.round(milkForm.quantityLiters * milkForm.ratePerLiter * 10) / 10,
      qualityStatus: milkForm.qualityStatus,
      dairyCenterName: milkForm.dairyCenterName,
      receivedBy: milkForm.receivedBy
    };
    onAddMilkRecord(newRecord);
    setShowMilkModal(false);
  };

  const handleGenerateAiSurvival = async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'PLANT_SURVIVAL',
          language: 'en',
          plantData: {
            plantSurvivalScore,
            totalDungCollectedKg,
            estimatedDailyIntake,
            totalMilkCollectedL,
            avgFat,
            avgSnf,
            ambientThi: weather.thi
          },
          villageData: {
            name: village?.name || 'Vidarbha Cluster',
            animalsCount: animals.length,
            observationsCount: observations.length
          }
        })
      });
      const data = await res.json();
      setAiReport(data.text);
    } catch (err) {
      console.error('Failed AI call:', err);
      setAiReport(
        'Plant sustainability relies on consistent farmer pricing and summer thermal stress mitigation.'
      );
    } finally {
      setIsLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-md border border-indigo-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="bg-indigo-500 text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Biogas & Dairy Hub Operator
              </span>
              <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-0.5 rounded-full">
                📍 {village?.name || 'All Villages'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Procurement Records, Plant Survival Predictor & Herd Health
            </h1>
            
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
              Track daily dung & milk transactions from rural households, predict long-term biogas plant survival, and monitor overall village cattle health through yield quality trends.
            </p>
          </div>

          {/* Plant Survival Badge */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-indigo-700/60 shadow-lg shrink-0 flex flex-col items-center text-center min-w-[240px]">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Plant Survival Predictor
            </span>

            <div className="flex items-baseline space-x-1 my-1.5">
              <span className={`text-4xl font-black ${
                plantSurvivalScore >= 75 ? 'text-emerald-400' : plantSurvivalScore >= 50 ? 'text-amber-400' : 'text-red-400'
              }`}>
                {plantSurvivalScore}%
              </span>
              <span className="text-xs font-bold text-slate-400">10-Year Index</span>
            </div>

            <span className="text-xs font-extrabold text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
              {plantSurvivalScore >= 75 ? '🟢 High Long-term Survival' : '🟡 Moderate Survival (Watch Summer Drop)'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowDungModal(true)}
              className="bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl shadow transition flex items-center space-x-1.5"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>+ Log Dung Purchase</span>
            </button>

            <button
              onClick={() => setShowMilkModal(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl shadow transition flex items-center space-x-1.5"
            >
              <Milk className="w-3.5 h-3.5" />
              <span>+ Log Milk Collection</span>
            </button>
          </div>

          <button
            onClick={handleGenerateAiSurvival}
            disabled={isLoadingAi}
            className="bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs px-3.5 py-2 rounded-xl border border-indigo-500/30 transition flex items-center space-x-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{isLoadingAi ? 'Analyzing Patterns...' : 'AI Plant Survival & Health Advisory'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Dung Procured</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {totalDungCollectedKg.toLocaleString('en-IN')} <span className="text-xs font-semibold text-slate-500">kg</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Disbursed to SHG Farmers: <strong>₹{totalDungPaidInr.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Milk Procured</span>
            <Milk className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {totalMilkCollectedL.toFixed(1)} <span className="text-xs font-semibold text-slate-500">Liters</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Disbursed: <strong>₹{totalMilkPaidInr.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Avg Milk Quality</span>
            <Droplets className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {avgFat}% <span className="text-xs font-semibold text-slate-500">Fat</span> / {avgSnf}% <span className="text-xs font-semibold text-slate-500">SNF</span>
          </div>
          <div className="mt-1 text-[11px] text-emerald-700 font-medium">
            Standard Quality Grade A
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Thermal Heat Index</span>
            <ThermometerSnowflake className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">
            {weather.thi.toFixed(1)} <span className="text-xs font-semibold text-slate-500">THI</span>
          </div>
          <div className="mt-1 text-[11px] text-amber-700 font-medium">
            {weather.heatStressCategory.replace(/_/g, ' ')}
          </div>
        </div>

      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 space-x-2">
        <button
          onClick={() => setActiveTab('survival')}
          className={`pb-3 px-3 text-xs font-extrabold transition border-b-2 flex items-center space-x-1.5 ${
            activeTab === 'survival' 
              ? 'border-indigo-600 text-indigo-700' 
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Plant Survival & Break-Even</span>
        </button>

        <button
          onClick={() => setActiveTab('dung_procurement')}
          className={`pb-3 px-3 text-xs font-extrabold transition border-b-2 flex items-center space-x-1.5 ${
            activeTab === 'dung_procurement' 
              ? 'border-amber-600 text-amber-700' 
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Dung Procurement Logs ({filteredDungLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('milk_procurement')}
          className={`pb-3 px-3 text-xs font-extrabold transition border-b-2 flex items-center space-x-1.5 ${
            activeTab === 'milk_procurement' 
              ? 'border-blue-600 text-blue-700' 
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Milk className="w-4 h-4" />
          <span>Milk Procurement Logs ({filteredMilkLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('cow_health')}
          className={`pb-3 px-3 text-xs font-extrabold transition border-b-2 flex items-center space-x-1.5 ${
            activeTab === 'cow_health' 
              ? 'border-emerald-600 text-emerald-700' 
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <HeartPulse className="w-4 h-4" />
          <span>Village Herd Health Correlation</span>
        </button>
      </div>

      {/* Tab 1: Plant Survival & Predictor */}
      {activeTab === 'survival' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Survival Matrix Card (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>10-Year Biogas Plant Survival & Viability Factors</span>
                </span>
                <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  Score: {plantSurvivalScore}/100
                </span>
              </h3>

              <div className="space-y-3">
                
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>1. Feedstock Supply Security (Dung Volume Ratio):</span>
                    <span className="text-emerald-700 font-extrabold">Good (85% Capacity)</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Daily intake: <strong>{estimatedDailyIntake} kg/day</strong>. Sufficient for continuous anaerobic digester methanogenesis.
                  </p>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>2. Summer Thermal Stress Resilience:</span>
                    <span className="text-amber-700 font-extrabold">Moderate Risk (-15% Summer Deficit)</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Vidarbha summers (42-45°C) reduce cattle forage intake. Mitigation: Maintain a 15-day dry dung slurry buffer pit.
                  </p>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>3. Farmer Household Payment Consistency:</span>
                    <span className="text-emerald-700 font-extrabold">High Retention (₹2.00/kg Prompt Payment)</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Women SHG groups earn ₹1,500 - ₹2,500/month per household from dung sales, preventing churn to open defecation.
                  </p>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>4. Organic Bio-Slurry Commercial Demand:</span>
                    <span className="text-emerald-700 font-extrabold">High (Vidarbha Citrus & Cotton Belt)</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Local farmers replace expensive chemical fertilizers with nitrogen-rich bio-slurry @ ₹2/liter.
                  </p>
                </div>

              </div>
            </div>

            {/* Seasonal Survival Forecast (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center justify-between">
                <span>Seasonal Dung Supply Forecast</span>
                <Calendar className="w-4 h-4 text-indigo-600" />
              </h3>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <div className="flex justify-between font-bold text-emerald-900">
                    <span>Monsoon & Winter (July - Feb):</span>
                    <span>115% Output (Flush)</span>
                  </div>
                  <p className="text-[11px] text-emerald-800 mt-1">
                    Abundant green hybrid napier & crop residues. Dung total solids at optimal 16-18%.
                  </p>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <div className="flex justify-between font-bold text-amber-900">
                    <span>Peak Summer (March - June):</span>
                    <span>85% Output (Thermal Stress)</span>
                  </div>
                  <p className="text-[11px] text-amber-800 mt-1">
                    Dry forage dominance. Dung output drops ~15%. Provide mineral mixture and shaded housing.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Tab 2: Dung Procurement Table */}
      {activeTab === 'dung_procurement' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center space-x-2">
              <Flame className="w-4 h-4 text-amber-600" />
              <span>Daily Cow Dung Procurement Transactions</span>
            </h3>

            <button
              onClick={() => setShowDungModal(true)}
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record Dung Delivery</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 uppercase text-[10px] font-extrabold">
                <tr>
                  <th className="p-3">Receipt ID</th>
                  <th className="p-3">Date / Time</th>
                  <th className="p-3">Farmer & Household</th>
                  <th className="p-3">Weight (kg)</th>
                  <th className="p-3">Rate (₹/kg)</th>
                  <th className="p-3">Amount Paid</th>
                  <th className="p-3">Moisture Grade</th>
                  <th className="p-3">Collector</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredDungLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50 transition">
                    <td className="p-3 font-mono font-bold text-slate-900">{log.id}</td>
                    <td className="p-3 text-slate-600">{log.date} ({log.time})</td>
                    <td className="p-3">
                      <button 
                        onClick={() => onSelectHousehold && onSelectHousehold(log.householdId)}
                        className="font-bold text-emerald-700 hover:underline text-left"
                      >
                        {log.farmerName}
                      </button>
                      <span className="text-[10px] text-slate-400 block">{log.householdId}</span>
                    </td>
                    <td className="p-3 font-bold text-slate-900">{log.quantityKg} kg</td>
                    <td className="p-3 text-slate-600">₹{log.ratePerKg.toFixed(2)}</td>
                    <td className="p-3 font-extrabold text-emerald-700">₹{log.totalAmount.toFixed(2)}</td>
                    <td className="p-3">
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                        {log.moistureGrade}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">{log.collectorName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Milk Procurement Table */}
      {activeTab === 'milk_procurement' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center space-x-2">
              <Milk className="w-4 h-4 text-blue-600" />
              <span>Daily Dairy Milk Collection Transactions</span>
            </h3>

            <button
              onClick={() => setShowMilkModal(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record Milk Collection</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 uppercase text-[10px] font-extrabold">
                <tr>
                  <th className="p-3">Receipt ID</th>
                  <th className="p-3">Date / Session</th>
                  <th className="p-3">Farmer & Household</th>
                  <th className="p-3">Species</th>
                  <th className="p-3">Quantity (L)</th>
                  <th className="p-3">Fat %</th>
                  <th className="p-3">SNF %</th>
                  <th className="p-3">Rate (₹/L)</th>
                  <th className="p-3">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredMilkLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50 transition">
                    <td className="p-3 font-mono font-bold text-slate-900">{log.id}</td>
                    <td className="p-3 text-slate-600">{log.date} ({log.session})</td>
                    <td className="p-3">
                      <button 
                        onClick={() => onSelectHousehold && onSelectHousehold(log.householdId)}
                        className="font-bold text-blue-700 hover:underline text-left"
                      >
                        {log.farmerName}
                      </button>
                      <span className="text-[10px] text-slate-400 block">{log.householdId}</span>
                    </td>
                    <td className="p-3 text-slate-700 font-semibold">{log.animalSpecies}</td>
                    <td className="p-3 font-bold text-slate-900">{log.quantityLiters} L</td>
                    <td className="p-3 font-bold text-emerald-700">{log.fatPercent}%</td>
                    <td className="p-3 text-slate-700">{log.snfPercent}%</td>
                    <td className="p-3 text-slate-600">₹{log.ratePerLiter.toFixed(2)}</td>
                    <td className="p-3 font-extrabold text-blue-700">₹{log.totalAmount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Village Herd Health & Correlation */}
      {activeTab === 'cow_health' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center space-x-2 pb-3 border-b border-slate-100">
              <HeartPulse className="w-4 h-4 text-emerald-600" />
              <span>Village Cattle Health Correlation with Dung & Milk Output</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-xs font-bold text-slate-700 block mb-1">Dung Consistency vs Digester Health</span>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Optimal score 3-4 (Normal moisture). Watery dung due to acute heat stress reduces digester retention time by 18%.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-xs font-bold text-slate-700 block mb-1">Milk Fat % vs Rumen Fermentation</span>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Adequate dry straw (Kadbi/Soybean) maintains acetate production and &gt;4.0% fat in cows and &gt;6.8% in Murrah buffaloes.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-xs font-bold text-slate-700 block mb-1">THI Thermal Warning System</span>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  When THI &gt; 78, field workers advise feeding green fodder during cooler mornings (6-8 AM) and evenings to prevent output collapse.
                </p>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* AI Survival Brief */}
      {aiReport && (
        <div className="bg-gradient-to-br from-white to-indigo-50 rounded-2xl p-6 border border-indigo-300 shadow-md space-y-3">
          <div className="flex items-center justify-between border-b border-indigo-200 pb-3">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <h3 className="font-extrabold text-slate-900 text-base">
                Biogas & Dairy Hub Sustainability Advisory
              </h3>
            </div>
            <button onClick={() => setAiReport(null)} className="text-xs text-slate-500 hover:text-slate-800">
              Close
            </button>
          </div>
          <div className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line font-medium">
            {aiReport}
          </div>
        </div>
      )}

      {/* Modal: Quick Log Dung */}
      {showDungModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center space-x-2">
                <Flame className="w-4 h-4 text-amber-600" />
                <span>Log Daily Dung Purchase</span>
              </h3>
              <button onClick={() => setShowDungModal(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <form onSubmit={handleCreateDungRecord} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Farmer Household:</label>
                <select
                  value={dungForm.householdId}
                  onChange={(e) => {
                    const selHh = households.find(h => h.id === e.target.value);
                    setDungForm({
                      ...dungForm,
                      householdId: e.target.value,
                      farmerName: selHh?.headName || 'Farmer'
                    });
                  }}
                  className="w-full border border-slate-300 rounded-lg p-2 font-bold"
                >
                  {households.map(h => (
                    <option key={h.id} value={h.id}>
                      {h.headName} ({h.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Quantity (kg):</label>
                  <input
                    type="number"
                    step="0.5"
                    value={dungForm.quantityKg}
                    onChange={(e) => setDungForm({ ...dungForm, quantityKg: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Rate (₹/kg):</label>
                  <input
                    type="number"
                    step="0.25"
                    value={dungForm.ratePerKg}
                    onChange={(e) => setDungForm({ ...dungForm, ratePerKg: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 font-bold"
                    required
                  />
                </div>
              </div>

              <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200 flex justify-between items-center font-bold">
                <span className="text-amber-900">Total Payable:</span>
                <span className="text-amber-800 text-sm">₹{(dungForm.quantityKg * dungForm.ratePerKg).toFixed(2)}</span>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowDungModal(false)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-1.5 rounded-lg font-bold shadow-xs"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Quick Log Milk */}
      {showMilkModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center space-x-2">
                <Milk className="w-4 h-4 text-blue-600" />
                <span>Log Daily Milk Collection</span>
              </h3>
              <button onClick={() => setShowMilkModal(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <form onSubmit={handleCreateMilkRecord} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Farmer Household:</label>
                <select
                  value={milkForm.householdId}
                  onChange={(e) => {
                    const selHh = households.find(h => h.id === e.target.value);
                    setMilkForm({
                      ...milkForm,
                      householdId: e.target.value,
                      farmerName: selHh?.headName || 'Farmer'
                    });
                  }}
                  className="w-full border border-slate-300 rounded-lg p-2 font-bold"
                >
                  {households.map(h => (
                    <option key={h.id} value={h.id}>
                      {h.headName} ({h.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Quantity (Liters):</label>
                  <input
                    type="number"
                    step="0.1"
                    value={milkForm.quantityLiters}
                    onChange={(e) => setMilkForm({ ...milkForm, quantityLiters: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Species:</label>
                  <select
                    value={milkForm.animalSpecies}
                    onChange={(e: any) => setMilkForm({ ...milkForm, animalSpecies: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 font-bold"
                  >
                    <option value="Cow">Cow (गाय)</option>
                    <option value="Buffalo">Buffalo (म्हैस)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Fat %:</label>
                  <input
                    type="number"
                    step="0.1"
                    value={milkForm.fatPercent}
                    onChange={(e) => setMilkForm({ ...milkForm, fatPercent: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Rate (₹/Liter):</label>
                  <input
                    type="number"
                    step="0.5"
                    value={milkForm.ratePerLiter}
                    onChange={(e) => setMilkForm({ ...milkForm, ratePerLiter: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 font-bold"
                  />
                </div>
              </div>

              <div className="p-2.5 bg-blue-50 rounded-lg border border-blue-200 flex justify-between items-center font-bold">
                <span className="text-blue-900">Total Payable:</span>
                <span className="text-blue-800 text-sm">₹{(milkForm.quantityLiters * milkForm.ratePerLiter).toFixed(2)}</span>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowMilkModal(false)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg font-bold shadow-xs"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
