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
  ArrowUpDown,
  Check,
  Receipt,
  Scale,
  Coins,
  IndianRupee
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

// 5-Block Scale Configuration for Dung
const DUNG_QUALITY_BLOCKS = [
  { 
    score: 1, 
    label: '1/5 Poor', 
    shortLabel: 'Poor',
    desc: 'Waterlogged / >8% sand & silt', 
    color: 'bg-red-500', 
    bgLight: 'bg-red-50',
    borderLight: 'border-red-200',
    textLight: 'text-red-700',
    ringColor: 'ring-red-400', 
    suggestedRate: 1.50, 
    moistureGrade: 'WATERLOGGED' as const 
  },
  { 
    score: 2, 
    label: '2/5 Low', 
    shortLabel: 'Low',
    desc: 'High dry straw / Incomplete slurry mix', 
    color: 'bg-orange-500', 
    bgLight: 'bg-orange-50',
    borderLight: 'border-orange-200',
    textLight: 'text-orange-700',
    ringColor: 'ring-orange-400', 
    suggestedRate: 1.75, 
    moistureGrade: 'DRY_MIXED' as const 
  },
  { 
    score: 3, 
    label: '3/5 Standard', 
    shortLabel: 'Standard',
    desc: 'Normal consistency (16-18% Total Solids)', 
    color: 'bg-amber-400', 
    bgLight: 'bg-amber-50',
    borderLight: 'border-amber-200',
    textLight: 'text-amber-800',
    ringColor: 'ring-amber-300', 
    suggestedRate: 2.00, 
    moistureGrade: 'OPTIMAL_MOIST' as const 
  },
  { 
    score: 4, 
    label: '4/5 Good', 
    shortLabel: 'Good',
    desc: 'Optimal moisture, clean straw-free dung', 
    color: 'bg-lime-500', 
    bgLight: 'bg-lime-50',
    borderLight: 'border-lime-200',
    textLight: 'text-lime-800',
    ringColor: 'ring-lime-400', 
    suggestedRate: 2.25, 
    moistureGrade: 'OPTIMAL_MOIST' as const 
  },
  { 
    score: 5, 
    label: '5/5 Optimal', 
    shortLabel: 'Optimal',
    desc: 'Pure fresh dung, zero sand, high methane yield', 
    color: 'bg-emerald-600', 
    bgLight: 'bg-emerald-50',
    borderLight: 'border-emerald-200',
    textLight: 'text-emerald-800',
    ringColor: 'ring-emerald-400', 
    suggestedRate: 2.50, 
    moistureGrade: 'OPTIMAL_MOIST' as const 
  }
];

// 5-Block Scale Configuration for Milk
const MILK_QUALITY_BLOCKS = [
  { 
    score: 1, 
    label: '1/5 Poor', 
    shortLabel: 'Sour/Rejected',
    desc: 'Fat <3.0% / High acidity / Clots', 
    color: 'bg-red-500', 
    bgLight: 'bg-red-50',
    borderLight: 'border-red-200',
    textLight: 'text-red-700',
    ringColor: 'ring-red-400', 
    suggestedRate: 28.0, 
    fat: 2.8, 
    snf: 7.6,
    qualityStatus: 'SOUR_REJECTED' as const 
  },
  { 
    score: 2, 
    label: '2/5 Low', 
    shortLabel: 'Low Fat',
    desc: 'Fat 3.2 - 3.5% / Low SNF <8.0%', 
    color: 'bg-orange-500', 
    bgLight: 'bg-orange-50',
    borderLight: 'border-orange-200',
    textLight: 'text-orange-700',
    ringColor: 'ring-orange-400', 
    suggestedRate: 32.0, 
    fat: 3.4, 
    snf: 8.0,
    qualityStatus: 'LOW_FAT_WARNING' as const 
  },
  { 
    score: 3, 
    label: '3/5 Standard', 
    shortLabel: 'Standard',
    desc: 'Fat 3.8 - 4.2% / SNF 8.5% (Grade A)', 
    color: 'bg-amber-400', 
    bgLight: 'bg-amber-50',
    borderLight: 'border-amber-200',
    textLight: 'text-amber-800',
    ringColor: 'ring-amber-300', 
    suggestedRate: 38.0, 
    fat: 4.0, 
    snf: 8.5,
    qualityStatus: 'STANDARD' as const 
  },
  { 
    score: 4, 
    label: '4/5 Good', 
    shortLabel: 'High Fat',
    desc: 'Fat 4.5 - 5.2% / SNF 8.8% (Rich)', 
    color: 'bg-lime-500', 
    bgLight: 'bg-lime-50',
    borderLight: 'border-lime-200',
    textLight: 'text-lime-800',
    ringColor: 'ring-lime-400', 
    suggestedRate: 44.0, 
    fat: 4.8, 
    snf: 8.8,
    qualityStatus: 'EXCELLENT' as const 
  },
  { 
    score: 5, 
    label: '5/5 Premium', 
    shortLabel: 'Premium',
    desc: 'Fat >6.0% / SNF >9.0% (Pure Murrah / A2)', 
    color: 'bg-emerald-600', 
    bgLight: 'bg-emerald-50',
    borderLight: 'border-emerald-200',
    textLight: 'text-emerald-800',
    ringColor: 'ring-emerald-400', 
    suggestedRate: 52.0, 
    fat: 6.2, 
    snf: 9.1,
    qualityStatus: 'EXCELLENT' as const 
  }
];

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
  
  // Quick Log Modals (Optional popup fallback)
  const [showDungModal, setShowDungModal] = useState<boolean>(false);
  const [showMilkModal, setShowMilkModal] = useState<boolean>(false);

  // Active Desk View Tab inside Readily Displayed Panel
  const [activeDeskView, setActiveDeskView] = useState<'ALL_SPLIT' | 'DUNG_ONLY' | 'MILK_ONLY'>('ALL_SPLIT');

  // Success Feedback Messages
  const [dungSuccessMsg, setDungSuccessMsg] = useState<string | null>(null);
  const [milkSuccessMsg, setMilkSuccessMsg] = useState<string | null>(null);

  // Search & Autocomplete State for Dung Desk
  const [dungSearchQuery, setDungSearchQuery] = useState<string>('');
  const [isDungSearchOpen, setIsDungSearchOpen] = useState<boolean>(false);
  const [selectedDungAnimalTag, setSelectedDungAnimalTag] = useState<string>('');

  // Search & Autocomplete State for Milk Desk
  const [milkSearchQuery, setMilkSearchQuery] = useState<string>('');
  const [isMilkSearchOpen, setIsMilkSearchOpen] = useState<boolean>(false);
  const [selectedMilkAnimalTag, setSelectedMilkAnimalTag] = useState<string>('');

  // Form State for Dung Entry
  const [dungForm, setDungForm] = useState({
    villageId: village?.id !== 'ALL' && village?.id ? village.id : (households[0]?.villageId || 'NGP-V01'),
    householdId: households[0]?.id || 'HH-00024',
    farmerName: households[0]?.headName || 'Rameshwar Bhaurao Patil',
    quantityKg: 30,
    ratePerKg: 2.0,
    qualityScore: 3, // 1 to 5 scale
    moistureGrade: 'OPTIMAL_MOIST' as 'OPTIMAL_MOIST' | 'DRY_MIXED' | 'WATERLOGGED',
    foreignMatterPercent: 3.0,
    collectorName: 'Pardi SHG Bio-Energy Team',
    notes: ''
  });

  // Form State for Milk Entry
  const [milkForm, setMilkForm] = useState({
    villageId: village?.id !== 'ALL' && village?.id ? village.id : (households[0]?.villageId || 'NGP-V01'),
    householdId: households[0]?.id || 'HH-00024',
    farmerName: households[0]?.headName || 'Rameshwar Bhaurao Patil',
    session: 'MORNING' as 'MORNING' | 'EVENING',
    animalSpecies: 'Cow' as 'Cow' | 'Buffalo' | 'Mixed',
    quantityLiters: 6.5,
    qualityScore: 3, // 1 to 5 scale
    fatPercent: 4.0,
    snfPercent: 8.5,
    ratePerLiter: 38.0,
    qualityStatus: 'STANDARD' as 'EXCELLENT' | 'STANDARD' | 'LOW_FAT_WARNING' | 'SOUR_REJECTED',
    dairyCenterName: 'Pardi Gramin Milk Center',
    receivedBy: 'Center Operator'
  });

  // Map of animals grouped by householdId
  const householdAnimalsMap = useMemo(() => {
    const map: Record<string, Animal[]> = {};
    animals.forEach(a => {
      if (!map[a.householdId]) map[a.householdId] = [];
      map[a.householdId].push(a);
    });
    return map;
  }, [animals]);

  // Selected Household Objects for fast preview
  const selectedDungHousehold = useMemo(() => {
    return households.find(h => h.id === dungForm.householdId) || households[0];
  }, [households, dungForm.householdId]);

  const selectedMilkHousehold = useMemo(() => {
    return households.find(h => h.id === milkForm.householdId) || households[0];
  }, [households, milkForm.householdId]);

  // Filtered Candidates for Dung Search (by Farmer Name, Cattle Ear Tag, HH ID, Phone, Village)
  const filteredDungCandidates = useMemo(() => {
    const q = dungSearchQuery.toLowerCase().trim();
    if (!q) {
      return households.slice(0, 6).map(h => ({
        household: h,
        animals: householdAnimalsMap[h.id] || [],
        matchedTag: null as string | null
      }));
    }

    const results: Array<{ household: Household; animals: Animal[]; matchedTag: string | null }> = [];
    for (const h of households) {
      const nameMatch = h.headName?.toLowerCase().includes(q);
      const idMatch = h.id?.toLowerCase().includes(q);
      const phoneMatch = h.contactNumber?.toLowerCase().includes(q);
      const villageMatch = h.address?.toLowerCase().includes(q);
      const aadhaarMatch = (h.headAadhaarLast4 || h.aadhaarLast4 || '').includes(q);
      const hhAnimals = householdAnimalsMap[h.id] || [];
      const matchedAnimal = hhAnimals.find(a => 
        (a.tagNumber && a.tagNumber.toLowerCase().includes(q)) || 
        (a.nickname && a.nickname.toLowerCase().includes(q)) ||
        (a.id && a.id.toLowerCase().includes(q)) ||
        (a.breed && a.breed.toLowerCase().includes(q))
      );

      if (nameMatch || idMatch || phoneMatch || villageMatch || aadhaarMatch || matchedAnimal) {
        results.push({
          household: h,
          animals: hhAnimals,
          matchedTag: matchedAnimal ? (matchedAnimal.tagNumber || matchedAnimal.id) : null
        });
      }
      if (results.length >= 8) break;
    }
    return results;
  }, [dungSearchQuery, households, householdAnimalsMap]);

  // Filtered Candidates for Milk Search
  const filteredMilkCandidates = useMemo(() => {
    const q = milkSearchQuery.toLowerCase().trim();
    if (!q) {
      return households.slice(0, 6).map(h => ({
        household: h,
        animals: householdAnimalsMap[h.id] || [],
        matchedTag: null as string | null,
        matchedSpecies: null as 'Cow' | 'Buffalo' | null
      }));
    }

    const results: Array<{ household: Household; animals: Animal[]; matchedTag: string | null; matchedSpecies: 'Cow' | 'Buffalo' | null }> = [];
    for (const h of households) {
      const nameMatch = h.headName?.toLowerCase().includes(q);
      const idMatch = h.id?.toLowerCase().includes(q);
      const phoneMatch = h.contactNumber?.toLowerCase().includes(q);
      const villageMatch = h.address?.toLowerCase().includes(q);
      const aadhaarMatch = (h.headAadhaarLast4 || h.aadhaarLast4 || '').includes(q);
      const hhAnimals = householdAnimalsMap[h.id] || [];
      const matchedAnimal = hhAnimals.find(a => 
        (a.tagNumber && a.tagNumber.toLowerCase().includes(q)) || 
        (a.nickname && a.nickname.toLowerCase().includes(q)) ||
        (a.id && a.id.toLowerCase().includes(q)) ||
        (a.breed && a.breed.toLowerCase().includes(q))
      );

      if (nameMatch || idMatch || phoneMatch || villageMatch || aadhaarMatch || matchedAnimal) {
        results.push({
          household: h,
          animals: hhAnimals,
          matchedTag: matchedAnimal ? (matchedAnimal.tagNumber || matchedAnimal.id) : null,
          matchedSpecies: matchedAnimal ? (matchedAnimal.species === 'Buffalo' ? 'Buffalo' : 'Cow') : null
        });
      }
      if (results.length >= 8) break;
    }
    return results;
  }, [milkSearchQuery, households, householdAnimalsMap]);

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
  const dailyTargetDung = 2500; // for 100m³ plant
  const estimatedDailyIntake = totalDungCollectedKg > 0 ? (totalDungCollectedKg / Math.max(1, new Set(filteredDungLogs.map(l => l.date)).size)) : 1450;
  const supplySufficiencyRatio = Math.min(1.2, estimatedDailyIntake / dailyTargetDung);
  
  const plantSurvivalScore = Math.min(98, Math.max(25, Math.round(
    (supplySufficiencyRatio * 50) + 
    (Number(avgFat) >= 4.0 ? 20 : 10) + 
    (weather.thi < 75 ? 20 : weather.thi < 82 ? 12 : 5) + 
    8
  )));

  // Quality Selection Handler for Dung
  const handleSelectDungQuality = (score: number) => {
    const config = DUNG_QUALITY_BLOCKS.find(b => b.score === score) || DUNG_QUALITY_BLOCKS[2];
    setDungForm(prev => ({
      ...prev,
      qualityScore: score,
      ratePerKg: config.suggestedRate,
      moistureGrade: config.moistureGrade
    }));
  };

  // Quality Selection Handler for Milk
  const handleSelectMilkQuality = (score: number) => {
    const config = MILK_QUALITY_BLOCKS.find(b => b.score === score) || MILK_QUALITY_BLOCKS[2];
    setMilkForm(prev => ({
      ...prev,
      qualityScore: score,
      ratePerLiter: config.suggestedRate,
      fatPercent: config.fat,
      snfPercent: config.snf,
      qualityStatus: config.qualityStatus
    }));
  };

  // Select Dung Household / Cow Tag from Autocomplete
  const handleSelectDungCandidate = (h: Household, tag?: string | null) => {
    setDungForm(prev => ({
      ...prev,
      householdId: h.id,
      farmerName: h.headName,
      villageId: h.villageId || prev.villageId
    }));
    if (tag) setSelectedDungAnimalTag(tag);
    else setSelectedDungAnimalTag('');
    setIsDungSearchOpen(false);
    setDungSearchQuery('');
  };

  // Select Milk Household / Cow Tag from Autocomplete
  const handleSelectMilkCandidate = (h: Household, tag?: string | null, species?: 'Cow' | 'Buffalo' | null) => {
    setMilkForm(prev => ({
      ...prev,
      householdId: h.id,
      farmerName: h.headName,
      villageId: h.villageId || prev.villageId,
      animalSpecies: species ? species : prev.animalSpecies
    }));
    if (tag) setSelectedMilkAnimalTag(tag);
    else setSelectedMilkAnimalTag('');
    setIsMilkSearchOpen(false);
    setMilkSearchQuery('');
  };

  // Submit Dung Record (Embedded Desk or Modal)
  const handleCreateDungRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: DungProcurementRecord = {
      id: `DUNG-REC-${Date.now().toString().slice(-6)}`,
      villageId: dungForm.villageId,
      householdId: dungForm.householdId,
      farmerName: dungForm.farmerName,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toTimeString().slice(0, 5),
      quantityKg: Number(dungForm.quantityKg),
      ratePerKg: Number(dungForm.ratePerKg),
      totalAmount: Math.round(Number(dungForm.quantityKg) * Number(dungForm.ratePerKg) * 10) / 10,
      qualityScore: dungForm.qualityScore,
      moistureGrade: dungForm.moistureGrade,
      foreignMatterPercent: Number(dungForm.foreignMatterPercent),
      acceptanceStatus: 'ACCEPTED',
      plantId: 'BIO-PLANT-PARDI-100M3',
      collectorName: dungForm.collectorName,
      notes: selectedDungAnimalTag ? `Tag: ${selectedDungAnimalTag}. ${dungForm.notes}` : dungForm.notes
    };
    onAddDungRecord(newRecord);
    setShowDungModal(false);
    setDungSuccessMsg(`Recorded ${newRecord.quantityKg} kg dung from ${newRecord.farmerName} (₹${newRecord.totalAmount})`);
    setTimeout(() => setDungSuccessMsg(null), 5000);
  };

  // Submit Milk Record (Embedded Desk or Modal)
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
      quantityLiters: Number(milkForm.quantityLiters),
      qualityScore: milkForm.qualityScore,
      fatPercent: Number(milkForm.fatPercent),
      snfPercent: Number(milkForm.snfPercent),
      ratePerLiter: Number(milkForm.ratePerLiter),
      totalAmount: Math.round(Number(milkForm.quantityLiters) * Number(milkForm.ratePerLiter) * 10) / 10,
      qualityStatus: milkForm.qualityStatus,
      dairyCenterName: milkForm.dairyCenterName,
      receivedBy: milkForm.receivedBy
    };
    onAddMilkRecord(newRecord);
    setShowMilkModal(false);
    setMilkSuccessMsg(`Recorded ${newRecord.quantityLiters} L milk from ${newRecord.farmerName} (₹${newRecord.totalAmount})`);
    setTimeout(() => setMilkSuccessMsg(null), 5000);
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

  const currentDungBlock = DUNG_QUALITY_BLOCKS.find(b => b.score === dungForm.qualityScore) || DUNG_QUALITY_BLOCKS[2];
  const currentMilkBlock = MILK_QUALITY_BLOCKS.find(b => b.score === milkForm.qualityScore) || MILK_QUALITY_BLOCKS[2];

  return (
    <div className="space-y-5 pb-16">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-sm border border-indigo-900/60 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="bg-indigo-600 text-white font-extrabold text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Biogas & Dairy Hub Operator
              </span>
              <span className="bg-slate-800 text-slate-300 text-[11px] px-2.5 py-0.5 rounded-full font-medium">
                📍 {village?.name || 'All Villages'}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Biogas Plant & Dairy Procurement Hub
            </h1>
            
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Fast intake grading with instant cow ear tag / farmer lookup, 5-block quality rating, and automated payments.
            </p>
          </div>

          {/* Plant Survival Badge & AI Button */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="bg-slate-900/90 px-4 py-2.5 rounded-xl border border-indigo-700/50 flex items-center space-x-3">
              <div className="text-left">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  10-Yr Survival Index
                </span>
                <span className={`text-2xl font-black ${
                  plantSurvivalScore >= 75 ? 'text-emerald-400' : plantSurvivalScore >= 50 ? 'text-amber-400' : 'text-red-400'
                }`}>
                  {plantSurvivalScore}%
                </span>
              </div>
              <span className="text-[10px] font-extrabold text-emerald-300 bg-emerald-500/20 px-2 py-1 rounded-lg border border-emerald-500/30">
                {plantSurvivalScore >= 75 ? '🟢 High Survival' : '🟡 Moderate'}
              </span>
            </div>

            <button
              onClick={handleGenerateAiSurvival}
              disabled={isLoadingAi}
              className="bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 font-bold text-xs px-3.5 py-2.5 rounded-xl border border-indigo-500/40 transition flex items-center space-x-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{isLoadingAi ? 'Analyzing...' : 'AI Advisor'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. TOP POSITION: MINIMAL LIVE INTAKE & 5-BLOCK QUALITY DESK WITH SEARCH  */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-4">
        
        {/* Minimal Section Header & Mode Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-sm font-extrabold text-slate-900 tracking-tight">
              Live Intake & Quality Grading Desk
            </h2>
            <span className="text-[11px] text-slate-400 font-normal hidden sm:inline">
              (Search Ear Tag / Owner • 5-Block Grade • Direct Receipt)
            </span>
          </div>

          {/* Quick Desk Mode Filter */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 shrink-0 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveDeskView('ALL_SPLIT')}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                activeDeskView === 'ALL_SPLIT' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Split View
            </button>
            <button
              type="button"
              onClick={() => setActiveDeskView('DUNG_ONLY')}
              className={`px-2.5 py-1 rounded-md transition flex items-center space-x-1 cursor-pointer ${
                activeDeskView === 'DUNG_ONLY' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Flame className="w-3 h-3" />
              <span>Cow Dung</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDeskView('MILK_ONLY')}
              className={`px-2.5 py-1 rounded-md transition flex items-center space-x-1 cursor-pointer ${
                activeDeskView === 'MILK_ONLY' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Milk className="w-3 h-3" />
              <span>Dairy Milk</span>
            </button>
          </div>
        </div>

        {/* 2 Interactive Minimal Intake Consoles Side-by-Side */}
        <div className={`grid grid-cols-1 ${
          activeDeskView === 'ALL_SPLIT' ? 'lg:grid-cols-2' : 'grid-cols-1 max-w-xl mx-auto'
        } gap-4`}>

          {/* CARD 1: Cow Dung Intake Console */}
          {(activeDeskView === 'ALL_SPLIT' || activeDeskView === 'DUNG_ONLY') && (
            <div className="bg-slate-50/70 rounded-xl border border-amber-200/90 p-4 space-y-3 relative flex flex-col justify-between">
              
              <div>
                {/* Card Title Bar */}
                <div className="flex items-center justify-between pb-2 border-b border-amber-100">
                  <div className="flex items-center space-x-2">
                    <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-2xs shrink-0">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-xs">
                        Cow Dung Intake (Biogas Digester)
                      </h3>
                      <span className="text-[10px] text-amber-800 font-semibold block">
                        Feedstock Procurement
                      </span>
                    </div>
                  </div>

                  <span className="text-[11px] font-extrabold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                    ₹{dungForm.ratePerKg.toFixed(2)} / kg
                  </span>
                </div>

                {/* Success Notification */}
                {dungSuccessMsg && (
                  <div className="mt-2.5 p-2 bg-emerald-50 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-800 flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{dungSuccessMsg}</span>
                  </div>
                )}

                <form onSubmit={handleCreateDungRecord} className="space-y-3 mt-3 text-xs">
                  
                  {/* MINIMAL SMART SEARCH AUTOCOMPLETE (Cow Ear Tag / Owner Name / HH-ID) */}
                  <div className="relative">
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-700 text-[11px] flex items-center space-x-1">
                        <Search className="w-3 h-3 text-amber-600" />
                        <span>Search Cow Tag / Owner / HH-ID:</span>
                      </label>
                      {selectedDungAnimalTag && (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                          Tag: {selectedDungAnimalTag}
                        </span>
                      )}
                    </div>

                    {/* Search Input Bar */}
                    <div className="relative">
                      <input
                        type="text"
                        value={dungSearchQuery}
                        onChange={(e) => {
                          setDungSearchQuery(e.target.value);
                          setIsDungSearchOpen(true);
                        }}
                        onFocus={() => setIsDungSearchOpen(true)}
                        placeholder="Type Tag # (e.g. MH-31-...), Owner Name, or ID..."
                        className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 placeholder:text-slate-400"
                      />
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                      {dungSearchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setDungSearchQuery('');
                            setIsDungSearchOpen(false);
                          }}
                          className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    {/* Autocomplete Dropdown List */}
                    {isDungSearchOpen && (
                      <div className="absolute z-30 left-0 right-0 mt-1 bg-white rounded-xl border border-slate-200 shadow-xl max-h-56 overflow-y-auto divide-y divide-slate-100">
                        {filteredDungCandidates.length === 0 ? (
                          <div className="p-3 text-center text-xs text-slate-500 font-medium">
                            No cattle tag or farmer matched "{dungSearchQuery}"
                          </div>
                        ) : (
                          filteredDungCandidates.map(({ household: h, animals: hhAnimals, matchedTag }) => (
                            <div
                              key={h.id}
                              onClick={() => handleSelectDungCandidate(h, matchedTag)}
                              className="p-2.5 hover:bg-amber-50/70 transition cursor-pointer text-left flex items-start justify-between gap-2"
                            >
                              <div>
                                <div className="font-bold text-slate-900 text-xs flex items-center space-x-1.5">
                                  <span>{h.headName}</span>
                                  <span className="text-[10px] text-slate-500 font-normal">({h.id})</span>
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5">
                                  📍 {h.address || h.villageId} • {hhAnimals.length} Cattle Registered
                                </div>
                                {hhAnimals.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {hhAnimals.slice(0, 3).map(a => (
                                      <span 
                                        key={a.id}
                                        className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                                          matchedTag === (a.tagNumber || a.id)
                                            ? 'bg-amber-500 text-white'
                                            : 'bg-slate-100 text-slate-700'
                                        }`}
                                      >
                                        🏷️ {a.tagNumber || a.id} ({a.breed})
                                      </span>
                                    ))}
                                    {hhAnimals.length > 3 && (
                                      <span className="text-[9px] text-slate-400">+{hhAnimals.length - 3} more</span>
                                    )}
                                  </div>
                                )}
                              </div>
                              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded shrink-0">
                                Select
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {/* Selected Identity Pill (Minimal) */}
                    <div className="mt-1.5 px-2.5 py-1.5 bg-amber-500/10 rounded-lg border border-amber-200/80 flex items-center justify-between text-[11px]">
                      <div className="flex items-center space-x-1.5 truncate">
                        <User className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span className="font-bold text-slate-900 truncate">
                          {selectedDungHousehold?.headName || dungForm.farmerName}
                        </span>
                        <span className="text-[10px] text-slate-500 shrink-0">({dungForm.householdId})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsDungSearchOpen(true)}
                        className="text-[10px] font-bold text-amber-800 hover:text-amber-900 underline shrink-0 cursor-pointer"
                      >
                        Change
                      </button>
                    </div>
                  </div>

                  {/* 5-BLOCK RED TO GREEN QUALITY SCALE (MINIMAL) */}
                  <div className="space-y-1.5 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between text-[11px]">
                      <label className="font-extrabold text-slate-900 flex items-center space-x-1">
                        <Scale className="w-3 h-3 text-amber-600" />
                        <span>5-Block Quality Grading:</span>
                      </label>
                      <span className="font-bold text-slate-600 text-[10px]">
                        Grade {currentDungBlock.label}
                      </span>
                    </div>

                    {/* 5 Blocks Scale Bar */}
                    <div className="grid grid-cols-5 gap-1 pt-0.5">
                      {DUNG_QUALITY_BLOCKS.map((block) => {
                        const isSelected = block.score === dungForm.qualityScore;
                        const isLowerOrEqual = block.score <= dungForm.qualityScore;
                        return (
                          <button
                            key={block.score}
                            type="button"
                            onClick={() => handleSelectDungQuality(block.score)}
                            className={`group relative flex flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-all cursor-pointer text-center ${
                              isSelected
                                ? `${block.color} text-white shadow-xs ring-2 ring-offset-1 ${block.ringColor} scale-102 z-10 font-black`
                                : isLowerOrEqual
                                ? `${block.color} opacity-75 text-white hover:opacity-100`
                                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                            }`}
                          >
                            <div className="text-[11px] font-black">
                              {block.score}
                            </div>
                            <span className="text-[8px] font-bold uppercase tracking-tight truncate max-w-full">
                              {block.shortLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[10px] text-slate-500 font-medium">
                      {currentDungBlock.desc} • Suggested: <strong>₹{currentDungBlock.suggestedRate.toFixed(2)}/kg</strong>
                    </p>
                  </div>

                  {/* Quantity & Rate */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <div className="flex justify-between items-center mb-0.5">
                        <label className="font-bold text-slate-700 text-[11px]">Delivered Weight:</label>
                        <span className="text-[9px] text-slate-400">kg</span>
                      </div>
                      <input
                        type="number"
                        step="0.5"
                        min="1"
                        value={dungForm.quantityKg}
                        onChange={(e) => setDungForm(prev => ({ ...prev, quantityKg: Number(e.target.value) }))}
                        className="w-full border border-slate-300 bg-white rounded-lg p-1.5 font-bold text-slate-900 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                        required
                      />
                      {/* Quick chips */}
                      <div className="flex space-x-1 mt-1">
                        {[15, 30, 50].map(amt => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setDungForm(prev => ({ ...prev, quantityKg: amt }))}
                            className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[9px] font-bold cursor-pointer"
                          >
                            +{amt}k
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-0.5">
                        <label className="font-bold text-slate-700 text-[11px]">Rate (₹/kg):</label>
                        <span className="text-[9px] text-emerald-700 font-bold">Auto</span>
                      </div>
                      <input
                        type="number"
                        step="0.25"
                        min="0.5"
                        value={dungForm.ratePerKg}
                        onChange={(e) => setDungForm(prev => ({ ...prev, ratePerKg: Number(e.target.value) }))}
                        className="w-full border border-slate-300 bg-white rounded-lg p-1.5 font-bold text-slate-900 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  {/* Summary & Payout Calculation (Minimal) */}
                  <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-200 flex justify-between items-center">
                    <div>
                      <span className="text-[9px] text-amber-900 font-bold uppercase tracking-wider block">
                        Net Payout
                      </span>
                      <span className="text-slate-600 text-[10px] font-medium">
                        {dungForm.quantityKg} kg × ₹{dungForm.ratePerKg.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-black text-amber-900">
                        ₹{(dungForm.quantityKg * dungForm.ratePerKg).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full bg-amber-600 hover:bg-amber-500 text-white font-extrabold py-2 px-3 rounded-lg shadow-xs transition flex items-center justify-center space-x-1.5 text-xs cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>Record Dung Intake & Issue Receipt</span>
                  </button>

                </form>
              </div>

            </div>
          )}

          {/* CARD 2: Dairy Milk Intake Console */}
          {(activeDeskView === 'ALL_SPLIT' || activeDeskView === 'MILK_ONLY') && (
            <div className="bg-slate-50/70 rounded-xl border border-blue-200/90 p-4 space-y-3 relative flex flex-col justify-between">
              
              <div>
                {/* Card Title Bar */}
                <div className="flex items-center justify-between pb-2 border-b border-blue-100">
                  <div className="flex items-center space-x-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-2xs shrink-0">
                      <Milk className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-xs">
                        Dairy Milk Intake & Chilling Desk
                      </h3>
                      <span className="text-[10px] text-blue-800 font-semibold block">
                        Collection & Fat Analysis
                      </span>
                    </div>
                  </div>

                  <span className="text-[11px] font-extrabold text-blue-900 bg-blue-100 px-2 py-0.5 rounded-full border border-blue-200">
                    ₹{milkForm.ratePerLiter.toFixed(2)} / L
                  </span>
                </div>

                {/* Success Notification */}
                {milkSuccessMsg && (
                  <div className="mt-2.5 p-2 bg-emerald-50 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-800 flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{milkSuccessMsg}</span>
                  </div>
                )}

                <form onSubmit={handleCreateMilkRecord} className="space-y-3 mt-3 text-xs">
                  
                  {/* MINIMAL SMART SEARCH AUTOCOMPLETE (Cow Ear Tag / Owner Name / HH-ID) */}
                  <div className="relative">
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-700 text-[11px] flex items-center space-x-1">
                        <Search className="w-3 h-3 text-blue-600" />
                        <span>Search Cow Tag / Farmer / HH-ID:</span>
                      </label>
                      {selectedMilkAnimalTag && (
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">
                          Tag: {selectedMilkAnimalTag}
                        </span>
                      )}
                    </div>

                    {/* Search Input Bar */}
                    <div className="relative">
                      <input
                        type="text"
                        value={milkSearchQuery}
                        onChange={(e) => {
                          setMilkSearchQuery(e.target.value);
                          setIsMilkSearchOpen(true);
                        }}
                        onFocus={() => setIsMilkSearchOpen(true)}
                        placeholder="Type Tag # (e.g. MH-31-...), Owner Name, or ID..."
                        className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder:text-slate-400"
                      />
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                      {milkSearchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setMilkSearchQuery('');
                            setIsMilkSearchOpen(false);
                          }}
                          className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    {/* Autocomplete Dropdown List */}
                    {isMilkSearchOpen && (
                      <div className="absolute z-30 left-0 right-0 mt-1 bg-white rounded-xl border border-slate-200 shadow-xl max-h-56 overflow-y-auto divide-y divide-slate-100">
                        {filteredMilkCandidates.length === 0 ? (
                          <div className="p-3 text-center text-xs text-slate-500 font-medium">
                            No cattle tag or farmer matched "{milkSearchQuery}"
                          </div>
                        ) : (
                          filteredMilkCandidates.map(({ household: h, animals: hhAnimals, matchedTag, matchedSpecies }) => (
                            <div
                              key={h.id}
                              onClick={() => handleSelectMilkCandidate(h, matchedTag, matchedSpecies)}
                              className="p-2.5 hover:bg-blue-50/70 transition cursor-pointer text-left flex items-start justify-between gap-2"
                            >
                              <div>
                                <div className="font-bold text-slate-900 text-xs flex items-center space-x-1.5">
                                  <span>{h.headName}</span>
                                  <span className="text-[10px] text-slate-500 font-normal">({h.id})</span>
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5">
                                  📍 {h.address || h.villageId} • {hhAnimals.length} Milking Cattle
                                </div>
                                {hhAnimals.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {hhAnimals.slice(0, 3).map(a => (
                                      <span 
                                        key={a.id}
                                        className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                                          matchedTag === (a.tagNumber || a.id)
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-slate-100 text-slate-700'
                                        }`}
                                      >
                                        🏷️ {a.tagNumber || a.id} ({a.species})
                                      </span>
                                    ))}
                                    {hhAnimals.length > 3 && (
                                      <span className="text-[9px] text-slate-400">+{hhAnimals.length - 3} more</span>
                                    )}
                                  </div>
                                )}
                              </div>
                              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded shrink-0">
                                Select
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {/* Selected Identity Pill (Minimal) */}
                    <div className="mt-1.5 px-2.5 py-1.5 bg-blue-500/10 rounded-lg border border-blue-200/80 flex items-center justify-between text-[11px]">
                      <div className="flex items-center space-x-1.5 truncate">
                        <User className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                        <span className="font-bold text-slate-900 truncate">
                          {selectedMilkHousehold?.headName || milkForm.farmerName}
                        </span>
                        <span className="text-[10px] text-slate-500 shrink-0">({milkForm.householdId})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsMilkSearchOpen(true)}
                        className="text-[10px] font-bold text-blue-800 hover:text-blue-900 underline shrink-0 cursor-pointer"
                      >
                        Change
                      </button>
                    </div>
                  </div>

                  {/* 5-BLOCK RED TO GREEN QUALITY SCALE (MINIMAL) */}
                  <div className="space-y-1.5 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between text-[11px]">
                      <label className="font-extrabold text-slate-900 flex items-center space-x-1">
                        <Droplets className="w-3 h-3 text-blue-600" />
                        <span>5-Block Quality Grading:</span>
                      </label>
                      <span className="font-bold text-slate-600 text-[10px]">
                        Grade {currentMilkBlock.label}
                      </span>
                    </div>

                    {/* 5 Blocks Scale Bar */}
                    <div className="grid grid-cols-5 gap-1 pt-0.5">
                      {MILK_QUALITY_BLOCKS.map((block) => {
                        const isSelected = block.score === milkForm.qualityScore;
                        const isLowerOrEqual = block.score <= milkForm.qualityScore;
                        return (
                          <button
                            key={block.score}
                            type="button"
                            onClick={() => handleSelectMilkQuality(block.score)}
                            className={`group relative flex flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-all cursor-pointer text-center ${
                              isSelected
                                ? `${block.color} text-white shadow-xs ring-2 ring-offset-1 ${block.ringColor} scale-102 z-10 font-black`
                                : isLowerOrEqual
                                ? `${block.color} opacity-75 text-white hover:opacity-100`
                                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                            }`}
                          >
                            <div className="text-[11px] font-black">
                              {block.score}
                            </div>
                            <span className="text-[8px] font-bold uppercase tracking-tight truncate max-w-full">
                              {block.shortLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[10px] text-slate-500 font-medium">
                      {currentMilkBlock.desc} • Suggested: <strong>₹{currentMilkBlock.suggestedRate.toFixed(2)}/L</strong>
                    </p>
                  </div>

                  {/* Quantity, Species & Session */}
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <div className="flex justify-between items-center mb-0.5">
                        <label className="font-bold text-slate-700 text-[11px]">Quantity (L):</label>
                      </div>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        value={milkForm.quantityLiters}
                        onChange={(e) => setMilkForm(prev => ({ ...prev, quantityLiters: Number(e.target.value) }))}
                        className="w-full border border-slate-300 bg-white rounded-lg p-1.5 font-bold text-slate-900 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 text-[11px] mb-0.5">Species:</label>
                      <select
                        value={milkForm.animalSpecies}
                        onChange={(e: any) => setMilkForm(prev => ({ ...prev, animalSpecies: e.target.value }))}
                        className="w-full border border-slate-300 bg-white rounded-lg p-1.5 font-bold text-slate-800 text-xs"
                      >
                        <option value="Cow">Cow</option>
                        <option value="Buffalo">Buffalo</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 text-[11px] mb-0.5">Session:</label>
                      <select
                        value={milkForm.session}
                        onChange={(e: any) => setMilkForm(prev => ({ ...prev, session: e.target.value }))}
                        className="w-full border border-slate-300 bg-white rounded-lg p-1.5 font-bold text-slate-800 text-xs"
                      >
                        <option value="MORNING">Morning</option>
                        <option value="EVENING">Evening</option>
                      </select>
                    </div>
                  </div>

                  {/* Summary & Payout Calculation (Minimal) */}
                  <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-200 flex justify-between items-center">
                    <div>
                      <span className="text-[9px] text-blue-900 font-bold uppercase tracking-wider block">
                        Net Payout
                      </span>
                      <span className="text-slate-600 text-[10px] font-medium">
                        {milkForm.quantityLiters} L × ₹{milkForm.ratePerLiter.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-black text-blue-900">
                        ₹{(milkForm.quantityLiters * milkForm.ratePerLiter).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold py-2 px-3 rounded-lg shadow-xs transition flex items-center justify-center space-x-1.5 text-xs cursor-pointer"
                  >
                    <Milk className="w-3.5 h-3.5" />
                    <span>Record Milk Intake & Issue Receipt</span>
                  </button>

                </form>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. KPI METRICS OVERVIEW                                                   */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Dung Procured</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900">
            {totalDungCollectedKg.toLocaleString('en-IN')} <span className="text-xs font-semibold text-slate-500">kg</span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-500">
            Disbursed: <strong>₹{totalDungPaidInr.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Milk Procured</span>
            <Milk className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900">
            {totalMilkCollectedL.toFixed(1)} <span className="text-xs font-semibold text-slate-500">L</span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-500">
            Disbursed: <strong>₹{totalMilkPaidInr.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Avg Milk Quality</span>
            <Droplets className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900">
            {avgFat}% <span className="text-[10px] font-semibold text-slate-500">Fat</span> / {avgSnf}% <span className="text-[10px] font-semibold text-slate-500">SNF</span>
          </div>
          <div className="mt-0.5 text-[10px] text-emerald-700 font-medium">
            Grade A
          </div>
        </div>

        <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Thermal Heat Index</span>
            <ThermometerSnowflake className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900">
            {weather.thi.toFixed(1)} <span className="text-xs font-semibold text-slate-500">THI</span>
          </div>
          <div className="mt-0.5 text-[10px] text-amber-700 font-medium truncate">
            {weather.heatStressCategory.replace(/_/g, ' ')}
          </div>
        </div>

      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 space-x-2 pt-2">
        <button
          onClick={() => setActiveTab('survival')}
          className={`pb-2.5 px-3 text-xs font-extrabold transition border-b-2 flex items-center space-x-1.5 cursor-pointer ${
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
          className={`pb-2.5 px-3 text-xs font-extrabold transition border-b-2 flex items-center space-x-1.5 cursor-pointer ${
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
          className={`pb-2.5 px-3 text-xs font-extrabold transition border-b-2 flex items-center space-x-1.5 cursor-pointer ${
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
          className={`pb-2.5 px-3 text-xs font-extrabold transition border-b-2 flex items-center space-x-1.5 cursor-pointer ${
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
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer"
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
                  <th className="p-3">5-Block Quality</th>
                  <th className="p-3">Rate (₹/kg)</th>
                  <th className="p-3">Amount Paid</th>
                  <th className="p-3">Collector</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredDungLogs.map(log => {
                  const score = log.qualityScore || 3;
                  const qBlock = DUNG_QUALITY_BLOCKS.find(b => b.score === score) || DUNG_QUALITY_BLOCKS[2];
                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-mono font-bold text-slate-900">{log.id}</td>
                      <td className="p-3 text-slate-600">{log.date} ({log.time})</td>
                      <td className="p-3">
                        <button 
                          onClick={() => onSelectHousehold && onSelectHousehold(log.householdId)}
                          className="font-bold text-emerald-700 hover:underline text-left cursor-pointer"
                        >
                          {log.farmerName}
                        </button>
                        <span className="text-[10px] text-slate-400 block">{log.householdId}</span>
                      </td>
                      <td className="p-3 font-bold text-slate-900">{log.quantityKg} kg</td>
                      <td className="p-3">
                        <div className="flex items-center space-x-1">
                          <div className="flex space-x-0.5">
                            {[1, 2, 3, 4, 5].map(s => (
                              <div
                                key={s}
                                className={`w-2 h-3.5 rounded-xs ${
                                  s <= score ? qBlock.color : 'bg-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                          <span className={`text-[10px] font-extrabold ml-1.5 px-1.5 py-0.2 rounded ${qBlock.bgLight} ${qBlock.textLight}`}>
                            {score}/5 ({qBlock.shortLabel})
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-slate-600">₹{log.ratePerKg.toFixed(2)}</td>
                      <td className="p-3 font-extrabold text-emerald-700">₹{log.totalAmount.toFixed(2)}</td>
                      <td className="p-3 text-slate-500">{log.collectorName}</td>
                    </tr>
                  );
                })}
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
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer"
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
                  <th className="p-3">5-Block Quality</th>
                  <th className="p-3">Fat %</th>
                  <th className="p-3">Rate (₹/L)</th>
                  <th className="p-3">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredMilkLogs.map(log => {
                  const score = log.qualityScore || 3;
                  const qBlock = MILK_QUALITY_BLOCKS.find(b => b.score === score) || MILK_QUALITY_BLOCKS[2];
                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-mono font-bold text-slate-900">{log.id}</td>
                      <td className="p-3 text-slate-600">{log.date} ({log.session})</td>
                      <td className="p-3">
                        <button 
                          onClick={() => onSelectHousehold && onSelectHousehold(log.householdId)}
                          className="font-bold text-blue-700 hover:underline text-left cursor-pointer"
                        >
                          {log.farmerName}
                        </button>
                        <span className="text-[10px] text-slate-400 block">{log.householdId}</span>
                      </td>
                      <td className="p-3 text-slate-700 font-semibold">{log.animalSpecies}</td>
                      <td className="p-3 font-bold text-slate-900">{log.quantityLiters} L</td>
                      <td className="p-3">
                        <div className="flex items-center space-x-1">
                          <div className="flex space-x-0.5">
                            {[1, 2, 3, 4, 5].map(s => (
                              <div
                                key={s}
                                className={`w-2 h-3.5 rounded-xs ${
                                  s <= score ? qBlock.color : 'bg-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                          <span className={`text-[10px] font-extrabold ml-1.5 px-1.5 py-0.2 rounded ${qBlock.bgLight} ${qBlock.textLight}`}>
                            {score}/5 ({qBlock.shortLabel})
                          </span>
                        </div>
                      </td>
                      <td className="p-3 font-bold text-emerald-700">{log.fatPercent}%</td>
                      <td className="p-3 text-slate-600">₹{log.ratePerLiter.toFixed(2)}</td>
                      <td className="p-3 font-extrabold text-blue-700">₹{log.totalAmount.toFixed(2)}</td>
                    </tr>
                  );
                })}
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

      {/* Optional Modal: Quick Log Dung (Fallback) */}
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

              {/* 5-Block Scale inside Modal */}
              <div className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <label className="block font-extrabold text-slate-800 text-[11px]">
                  Quality Grade (1-5 Red to Green):
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {DUNG_QUALITY_BLOCKS.map(block => (
                    <button
                      key={block.score}
                      type="button"
                      onClick={() => handleSelectDungQuality(block.score)}
                      className={`p-1.5 rounded-lg text-center font-bold text-[10px] ${
                        block.score === dungForm.qualityScore
                          ? `${block.color} text-white shadow-xs`
                          : block.score <= dungForm.qualityScore
                          ? `${block.color} opacity-75 text-white`
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {block.score}/5
                    </button>
                  ))}
                </div>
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

      {/* Optional Modal: Quick Log Milk (Fallback) */}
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

              {/* 5-Block Scale inside Modal */}
              <div className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <label className="block font-extrabold text-slate-800 text-[11px]">
                  Quality Grade (1-5 Red to Green):
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {MILK_QUALITY_BLOCKS.map(block => (
                    <button
                      key={block.score}
                      type="button"
                      onClick={() => handleSelectMilkQuality(block.score)}
                      className={`p-1.5 rounded-lg text-center font-bold text-[10px] ${
                        block.score === milkForm.qualityScore
                          ? `${block.color} text-white shadow-xs`
                          : block.score <= milkForm.qualityScore
                          ? `${block.color} opacity-75 text-white`
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {block.score}/5
                    </button>
                  ))}
                </div>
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
