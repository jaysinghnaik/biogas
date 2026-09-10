import React, { useState, useMemo } from 'react';
import { 
  Home, 
  PlusCircle, 
  AlertTriangle, 
  Droplet, 
  TrendingUp, 
  ShieldAlert, 
  CheckCircle, 
  Activity, 
  Users, 
  Calendar,
  Sparkles, 
  ArrowRight,
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  RotateCcw,
  Tag,
  CloudSun,
  RotateCw,
  Wind,
  Thermometer,
  Droplets,
  MapPin
} from 'lucide-react';
import { 
  Village, 
  Household, 
  Animal, 
  AnimalObservation, 
  VeterinaryFlag, 
  WeatherData, 
  SupportedLanguage 
} from '../types';
import { getTranslation, getWeatherConditionTranslation, getHeatStressCategoryTranslation, bText, tr, MARATHI_DICT } from '../services/translations';
import { SHGOpenHouseholdCattleRegistry } from './SHGOpenHouseholdCattleRegistry';
import { FirebaseSyncBanner } from './FirebaseSyncBanner';

interface VillageDashboardProps {
  village?: Village;
  allVillages: Village[];
  households: Household[];
  animals: Animal[];
  observations: AnimalObservation[];
  vetFlags: VeterinaryFlag[];
  weather: WeatherData;
  currentLang: SupportedLanguage;
  onSelectHousehold: (hhId: string) => void;
  onOpenNewHousehold: () => void;
  onOpenVetQueue: () => void;
  onSelectAnimal: (animalId: string) => void;
  onRefreshWeather?: () => void;
  isRefreshingWeather?: boolean;
  onSaveHouseholdWithAnimals?: (household: Household, animals: Animal[]) => void;
  onDataSeeded?: () => void;
}

export const VillageDashboard: React.FC<VillageDashboardProps> = ({
  village,
  allVillages,
  households,
  animals,
  observations,
  vetFlags,
  weather,
  currentLang,
  onSelectHousehold,
  onOpenNewHousehold,
  onOpenVetQueue,
  onSelectAnimal,
  onRefreshWeather,
  isRefreshingWeather,
  onSaveHouseholdWithAnimals,
  onDataSeeded
}) => {
  // Search & Filter Controls State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBreed, setSelectedBreed] = useState('ALL');
  const [animalCountFilter, setAnimalCountFilter] = useState('ALL');
  const [genderFilter, setGenderFilter] = useState('ALL');
  const [headLimit, setHeadLimit] = useState<number>(10); // Default to showing 10 houses (supports 5, 10, 20, 50, all)
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Filter by selected village or all
  const baseVillageHouseholds = useMemo(() => {
    return village ? households.filter(h => h.villageId === village.id) : households;
  }, [village, households]);

  const filteredHouseholdIds = useMemo(() => new Set(baseVillageHouseholds.map(h => h.id)), [baseVillageHouseholds]);
  const filteredAnimals = useMemo(() => animals.filter(a => filteredHouseholdIds.has(a.householdId)), [animals, filteredHouseholdIds]);
  const filteredAnimalIds = useMemo(() => new Set(filteredAnimals.map(a => a.id)), [filteredAnimals]);
  const filteredObservations = useMemo(() => observations.filter(o => filteredAnimalIds.has(o.animalId)), [observations, filteredAnimalIds]);
  const filteredFlags = useMemo(() => vetFlags.filter(f => filteredAnimalIds.has(f.animalId)), [vetFlags, filteredAnimalIds]);

  // Extract all distinct breeds present in current dataset
  const availableBreeds = useMemo(() => {
    const breedSet = new Set<string>();
    filteredAnimals.forEach(a => {
      if (a.breed) breedSet.add(a.breed);
    });
    return Array.from(breedSet).sort();
  }, [filteredAnimals]);

  // Apply user interactive filters (Search, Breed, Count, Gender)
  const filteredHouseholds = useMemo(() => {
    return baseVillageHouseholds.filter(hh => {
      const hhAnimals = animals.filter(a => a.householdId === hh.id);

      // Search Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesHead = hh.headName.toLowerCase().includes(q);
        const matchesId = hh.id.toLowerCase().includes(q);
        const matchesContact = hh.contactNumber.toLowerCase().includes(q);
        const matchesAadhaar = (hh.headAadhaarLast4 || hh.aadhaarLast4 || '').includes(q);
        const matchesAddress = hh.address.toLowerCase().includes(q);
        const matchesShg = (hh.shgGroup || '').toLowerCase().includes(q);
        const matchesAnimal = hhAnimals.some(a => 
          (a.tagNumber && a.tagNumber.toLowerCase().includes(q)) ||
          (a.nickname && a.nickname.toLowerCase().includes(q)) ||
          (a.breed && a.breed.toLowerCase().includes(q))
        );

        if (!matchesHead && !matchesId && !matchesContact && !matchesAadhaar && !matchesAddress && !matchesShg && !matchesAnimal) {
          return false;
        }
      }

      // Cow / Livestock Breed filter
      if (selectedBreed !== 'ALL') {
        const hasBreed = hhAnimals.some(a => a.breed.toLowerCase() === selectedBreed.toLowerCase());
        if (!hasBreed) return false;
      }

      // Number of cows / livestock filter
      if (animalCountFilter !== 'ALL') {
        const count = hhAnimals.length;
        if (animalCountFilter === '1' && count !== 1) return false;
        if (animalCountFilter === '2' && count !== 2) return false;
        if (animalCountFilter === '3' && count !== 3) return false;
        if (animalCountFilter === '4+' && count < 4) return false;
      }

      // Cow / Livestock Gender filter
      if (genderFilter !== 'ALL') {
        const hasFemale = hhAnimals.some(a => a.sex === 'Female');
        const hasMale = hhAnimals.some(a => a.sex === 'Male');

        if (genderFilter === 'FEMALE_ONLY' && (!hasFemale || hasMale)) return false;
        if (genderFilter === 'MALE_ONLY' && (!hasMale || hasFemale)) return false;
        if (genderFilter === 'MIXED' && !(hasFemale && hasMale)) return false;
      }

      return true;
    });
  }, [baseVillageHouseholds, animals, searchQuery, selectedBreed, animalCountFilter, genderFilter]);

  // Reset page to 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedBreed, animalCountFilter, genderFilter, headLimit, village]);

  // Pagination / Head Limit calculation
  const totalFilteredCount = filteredHouseholds.length;
  const effectivePageSize = headLimit > 0 ? headLimit : (totalFilteredCount || 1);
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / effectivePageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedHouseholds = useMemo(() => {
    if (headLimit === 0) return filteredHouseholds; // Show all
    const startIndex = (safeCurrentPage - 1) * headLimit;
    return filteredHouseholds.slice(startIndex, startIndex + headLimit);
  }, [filteredHouseholds, safeCurrentPage, headLimit]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedBreed !== 'ALL' || animalCountFilter !== 'ALL' || genderFilter !== 'ALL';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedBreed('ALL');
    setAnimalCountFilter('ALL');
    setGenderFilter('ALL');
    setHeadLimit(10);
    setCurrentPage(1);
  };

  // Compute key statistics (from overall village scope)
  const totalCattle = filteredAnimals.filter(a => a.species === 'Cattle').length;
  const totalBuffalo = filteredAnimals.filter(a => a.species === 'Buffalo').length;
  const totalFemale = filteredAnimals.filter(a => a.sex === 'Female').length;
  const totalLactating = filteredAnimals.filter(a => 
    a.sex === 'Female' && (a.lactationStatus === 'Lactating' || a.lactationStatus === 'Pregnant & Lactating')
  ).length;

  // Latest observation per animal
  const latestObsByAnimal: Record<string, AnimalObservation> = {};
  filteredObservations.forEach(obs => {
    if (!latestObsByAnimal[obs.animalId] || new Date(obs.date) > new Date(latestObsByAnimal[obs.animalId].date)) {
      latestObsByAnimal[obs.animalId] = obs;
    }
  });

  const latestObsList = Object.values(latestObsByAnimal);
  
  // Total milk & dung metrics
  let totalDailyMilk = 0;
  let milkCount = 0;
  let totalDailyDung = 0;
  let animalsBelowExpected = 0;
  let redRiskCount = 0;
  let yellowRiskCount = 0;
  let greenRiskCount = 0;

  latestObsList.forEach(obs => {
    if (obs.milk && obs.milk.totalYieldL > 0) {
      totalDailyMilk += obs.milk.totalYieldL;
      milkCount++;
    }
    if (obs.dung && obs.dung.estimatedDungKg > 0) {
      totalDailyDung += obs.dung.estimatedDungKg;
    }
    if (obs.prediction.milkStatus === 'BELOW_EXPECTED') {
      animalsBelowExpected++;
    }
    if (obs.prediction.riskLevel === 'RED') redRiskCount++;
    else if (obs.prediction.riskLevel === 'YELLOW') yellowRiskCount++;
    else greenRiskCount++;
  });

  // If no live observations yet, estimate from baseline
  if (totalDailyDung === 0 && filteredAnimals.length > 0) {
    totalDailyDung = filteredAnimals.reduce((acc, a) => acc + (a.species === 'Buffalo' ? 19 : 14), 0);
  }

  const avgMilk = milkCount > 0 ? (totalDailyMilk / milkCount).toFixed(1) : '6.4';

  return (
    <div className="space-y-6 pb-12">
      {/* Firebase Cloud Firestore Dataset & Sync Banner */}
      <FirebaseSyncBanner
        villages={allVillages}
        households={households}
        animals={animals}
        isFirestoreConnected={true}
        currentLang={currentLang}
        onDataSeeded={onDataSeeded}
      />

      {/* Live Open-Meteo Weather & Thermal Comfort (THI) Advisory Banner for Village Kathabodi */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 rounded-2xl p-4 sm:p-5 border border-teal-500/30 text-white shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Left Info: Location & Real-time Sensor Feed */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center space-x-1.5 text-xs font-extrabold uppercase tracking-wider bg-teal-950/80 text-teal-300 border border-teal-700/60 px-2.5 py-0.5 rounded-full">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                </span>
                <span>Open-Meteo API Live</span>
              </span>

              <span className="text-xs text-slate-400 flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-teal-400" />
                <span className="font-semibold text-slate-200">
                  {bText('Village Kathabodi', 'गाव कथाबोडी', currentLang)}
                </span>
                <span>(Katol, Nagpur • Lat 21.1667°N, Lon 78.7167°E)</span>
              </span>
            </div>

            <div className="flex items-baseline space-x-3 pt-1">
              <div className="flex items-center space-x-2">
                <CloudSun className="w-7 h-7 text-amber-400 shrink-0" />
                <span className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                  {weather.tempC}°C
                </span>
              </div>
              
              <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-200">
                  {getWeatherConditionTranslation(weather.condition, currentLang)}
                </span>
                <span className="text-xs text-slate-400">
                  {bText('Feels like:', 'भासमान तापमान:', currentLang)} {weather.apparentTemperatureC || weather.tempC}°C
                </span>
              </div>
            </div>
          </div>

          {/* Center/Right: Meteorological Telemetry Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-xs">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase font-semibold flex items-center space-x-1">
                <Droplets className="w-3 h-3 text-blue-400" />
                <span>{bText('Humidity', 'आर्द्रता', currentLang)}</span>
              </span>
              <p className="text-sm font-bold text-white">{weather.humidityPercent}% RH</p>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase font-semibold flex items-center space-x-1">
                <Wind className="w-3 h-3 text-teal-400" />
                <span>{bText('Wind', 'वारा', currentLang)}</span>
              </span>
              <p className="text-sm font-bold text-white">{weather.windSpeedKmH} km/h</p>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase font-semibold flex items-center space-x-1">
                <Thermometer className="w-3 h-3 text-amber-400" />
                <span>{bText('Pressure', 'हवेचा दाब', currentLang)}</span>
              </span>
              <p className="text-sm font-bold text-white">{weather.surfacePressureHpa || 958} hPa</p>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase font-semibold flex items-center space-x-1">
                <TrendingUp className="w-3 h-3 text-purple-400" />
                <span>{bText('THI Score', 'THI निर्देशांक', currentLang)}</span>
              </span>
              <p className="text-sm font-extrabold text-amber-400">{weather.thi}</p>
            </div>
          </div>

          {/* Right Action: THI Category Badge & Refresh Open-Meteo button */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-2.5">
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-400">
                {bText('Livestock Thermal State:', 'पशुधन उष्णता ताण:', currentLang)}
              </span>
              <span className={`text-xs px-2.5 py-1 rounded-lg font-bold border ${
                weather.heatStressCategory === 'NORMAL'
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : weather.heatStressCategory === 'MILD_STRESS'
                  ? 'bg-yellow-950 text-yellow-300 border-yellow-800'
                  : weather.heatStressCategory === 'MODERATE_STRESS'
                  ? 'bg-amber-950 text-amber-300 border-amber-800'
                  : 'bg-rose-950 text-rose-300 border-rose-800'
              }`}>
                {getHeatStressCategoryTranslation(weather.heatStressCategory, currentLang)}
              </span>
            </div>

            {onRefreshWeather && (
              <button
                onClick={onRefreshWeather}
                disabled={isRefreshingWeather}
                className="flex items-center space-x-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-teal-300 px-3 py-1.5 rounded-xl border border-slate-700 transition cursor-pointer disabled:opacity-50"
                title="Fetch latest meteorological telemetry for Village Kathabodi from Open-Meteo"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isRefreshingWeather ? 'animate-spin text-teal-400' : ''}`} />
                <span>{isRefreshingWeather ? bText('Updating...', 'अपडेट होत आहे...', currentLang) : bText('Refresh Open-Meteo', 'ओपन-मेटिओ अपडेट करा', currentLang)}</span>
              </button>
            )}
          </div>

        </div>
      </div>

      {/* 4 Major KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Card 1: Households & Total Animals */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {bText('Total Animals', 'एकूण जनावरे', currentLang)}
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {filteredAnimals.length}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {bText(`in ${filteredHouseholds.length} Households`, `${filteredHouseholds.length} कुटुंबांमध्ये`, currentLang)}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600 flex space-x-2">
            <span className="bg-slate-100 px-2 py-0.5 rounded font-medium">
              🐄 {totalCattle} {bText('Cattle', 'गाई', currentLang)}
            </span>
            <span className="bg-slate-100 px-2 py-0.5 rounded font-medium">
              🐃 {totalBuffalo} {bText('Buffalo', 'म्हशी', currentLang)}
            </span>
          </div>
        </div>

        {/* Card 2: Lactating & Avg Milk */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {bText('Lactating Herd', 'दुधाळ जनावरे', currentLang)}
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Droplet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {totalLactating}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {bText('Active Milking', 'सध्या दुधात', currentLang)}
            </span>
          </div>
          <div className="mt-2 text-xs text-emerald-700 font-medium">
            {bText('Avg Daily Yield:', 'सरासरी दैनिक दूध:', currentLang)}{' '}
            <span className="font-bold">{avgMilk} {bText('L/day', 'लिटर/दिवस', currentLang)}</span>
          </div>
        </div>

        {/* Card 3: Estimated Dung Production */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {bText('Est. Dung Yield', 'शेणखत उत्पादन अंदाज', currentLang)}
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-xs">
              KG
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {Math.round(totalDailyDung)}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {bText('kg fresh dung/day', 'कि.ग्रा. ओले शेण/दिवस', currentLang)}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {bText('Biogas & Composting potential', 'बायोगॅस व सेंद्रिय खत क्षमता', currentLang)}
          </div>
        </div>

        {/* Card 4: Monitoring Status & Flags */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {bText('Health & Yield Risk', 'आरोग्य व दूध जोखीम', currentLang)}
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-center space-x-2">
            <span className="text-xs px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800">
              {greenRiskCount} {bText('Normal', 'सामान्य', currentLang)}
            </span>
            <span className="text-xs px-2 py-0.5 rounded font-bold bg-yellow-100 text-yellow-800">
              {yellowRiskCount} {bText('Monitor', 'निरीक्षण', currentLang)}
            </span>
            <span className="text-xs px-2 py-0.5 rounded font-bold bg-red-100 text-red-800">
              {redRiskCount} {bText('Referral', 'रेफरल', currentLang)}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600">
            {animalsBelowExpected > 0 ? (
              <span className="text-amber-700 font-medium">⚠️ {animalsBelowExpected} {bText('animals below expected yield', 'जनावरे अपेक्षित दुधापेक्षा कमी', currentLang)}</span>
            ) : (
              <span className="text-emerald-700 font-medium">✅ {bText('All animals tracking near expected', 'सर्व जनावरे अपेक्षित मर्यादेत', currentLang)}</span>
            )}
          </div>
        </div>

      </div>

      {/* Always-Open SHG Field Enrollment: Household & Cattle Registry */}
      {onSaveHouseholdWithAnimals && (
        <SHGOpenHouseholdCattleRegistry
          villages={allVillages}
          selectedVillageId={village?.id || allVillages[0]?.id || 'VIL-01'}
          existingHouseholdsCount={households.length}
          totalAnimalsCount={animals.length}
          currentLang={currentLang}
          isEmbedded={true}
          onSave={(newHh, newAnimals) => {
            onSaveHouseholdWithAnimals(newHh, newAnimals);
          }}
        />
      )}

      {/* Household Directory Section with Search, Filters & Head Limit */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Directory Top Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-bold text-slate-800 text-lg">
                {bText('Household Directory', 'कुटुंब यादी व नोंदी', currentLang)}
              </h2>
              <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-0.5 rounded-full font-bold border border-emerald-200">
                {filteredHouseholds.length} / {baseVillageHouseholds.length} {bText('Houses', 'कुटुंबे', currentLang)}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {bText(
                'Select a household to view registered livestock, ear tags, or record observations',
                'नोंदणीकृत पशुधन, कान टॅग किंवा निरीक्षणे नोंदवण्यासाठी कुटुंब निवडा',
                currentLang
              )}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onOpenNewHousehold}
              className="flex items-center space-x-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs px-3.5 py-2 rounded-xl font-semibold transition active:scale-95 shadow-sm cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{bText('Add Household', 'नवीन कुटुंब जोडा', currentLang)}</span>
            </button>
          </div>
        </div>

        {/* Interactive Search & Filter Controls Toolbar */}
        <div className="p-4 bg-slate-50/40 border-b border-slate-200 space-y-3">
          
          {/* Row 1: Search Bar & Head Limit Quick Selector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
            
            {/* Search Input */}
            <div className="lg:col-span-7 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={bText('Search by Head Name, ID (e.g. HH-00010), Phone, Aadhaar, SHG, Tag No...', 'कुटुंब प्रमुख, ID (उदा. HH-00010), मोबाईल, आधार, बचत गट, टॅग क्र. शोधा...', currentLang)}
                className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Head Limit Quick Selector (5, 10, 20, 50, All) */}
            <div className="lg:col-span-5 flex items-center justify-between lg:justify-end space-x-2">
              <span className="text-xs font-semibold text-slate-500 shrink-0">
                {bText('Show Head:', 'संख्या:', currentLang)}
              </span>
              <div className="inline-flex bg-slate-200/80 p-0.5 rounded-xl border border-slate-300/60">
                {[5, 10, 20, 50, 0].map(limit => {
                  const isSelected = headLimit === limit;
                  const label = limit === 0 ? bText('All', 'सर्व', currentLang) : `${limit}`;
                  return (
                    <button
                      key={limit}
                      onClick={() => setHeadLimit(limit)}
                      className={`px-2.5 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                        isSelected 
                          ? 'bg-emerald-700 text-white shadow-xs' 
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Row 2: Granular Filters (Breed, Number of Cows, Gender) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 pt-1">
            
            {/* 1. Cow Breed Filter */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                {bText('🐄 Cow / Cattle Breed', '🐄 गाय / म्हशीची जात', currentLang)}
              </label>
              <select
                value={selectedBreed}
                onChange={(e) => setSelectedBreed(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium cursor-pointer"
              >
                <option value="ALL">{bText('All Breeds (Any)', 'सर्व जाती (कोणतीही)', currentLang)}</option>
                {availableBreeds.map(b => (
                  <option key={b} value={b}>{bText(b, MARATHI_DICT[b] || b, currentLang)}</option>
                ))}
              </select>
            </div>

            {/* 2. Number of Cows Filter */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                {bText('🔢 Herd Size (No. of Cows)', '🔢 कळपाचा आकार (जनावरांची संख्या)', currentLang)}
              </label>
              <select
                value={animalCountFilter}
                onChange={(e) => setAnimalCountFilter(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium cursor-pointer"
              >
                <option value="ALL">{bText('All Herd Sizes (Any)', 'सर्व आकार (कोणताही)', currentLang)}</option>
                <option value="1">{bText('1 Animal (Single Head)', '१ जनावर (एकटे)', currentLang)}</option>
                <option value="2">{bText('2 Animals (Small Herd)', '२ जनावरे (लहान कळप)', currentLang)}</option>
                <option value="3">{bText('3 Animals (Medium Herd)', '३ जनावरे (मध्यम कळप)', currentLang)}</option>
                <option value="4+">{bText('4+ Animals (Large Dairy/Draft)', '४+ जनावरे (मोठा कळप)', currentLang)}</option>
              </select>
            </div>

            {/* 3. Cow / Animal Gender Filter */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                {bText('⚧ Cow Gender / Herd Type', '⚧ लिंग / कळप प्रकार', currentLang)}
              </label>
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium cursor-pointer"
              >
                <option value="ALL">{bText('All Genders (Any)', 'सर्व लिंग (कोणतेही)', currentLang)}</option>
                <option value="FEMALE_ONLY">{bText('Female Only (Dairy Cows / Milking)', 'फक्त मादी (दुधाळ गाई/म्हशी)', currentLang)}</option>
                <option value="MALE_ONLY">{bText('Male Only (Draft Bullocks)', 'फक्त नर (कामाचे बैल)', currentLang)}</option>
                <option value="MIXED">{bText('Mixed (Both Male & Female)', 'मिश्र (नर व मादी दोन्ही)', currentLang)}</option>
              </select>
            </div>

            {/* 4. Reset Filters Button */}
            <div className="flex items-end">
              {hasActiveFilters ? (
                <button
                  onClick={handleResetFilters}
                  className="w-full flex items-center justify-center space-x-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl px-3 py-1.5 text-xs font-semibold transition active:scale-95 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{bText('Reset All Filters', 'सर्व फिल्टर्स पूर्ववत करा', currentLang)}</span>
                </button>
              ) : (
                <div className="text-[11px] text-slate-400 py-2 text-center w-full">
                  {bText('Showing', 'दाखवत आहे', currentLang)} {paginatedHouseholds.length} {bText('of', 'पैकी', currentLang)} {totalFilteredCount} {bText('houses', 'कुटुंबे', currentLang)}
                </div>
              )}
            </div>

          </div>

          {/* Active Filter Pills (if any) */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-semibold text-slate-400">
                {bText('Active Filters:', 'लागू केलेले फिल्टर्स:', currentLang)}
              </span>
              {searchQuery && (
                <span className="inline-flex items-center space-x-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] px-2 py-0.5 rounded-full font-medium">
                  <span>{bText('Search:', 'शोध:', currentLang)} "{searchQuery}"</span>
                  <button onClick={() => setSearchQuery('')} className="hover:text-emerald-950 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedBreed !== 'ALL' && (
                <span className="inline-flex items-center space-x-1 bg-amber-50 text-amber-800 border border-amber-200 text-[11px] px-2 py-0.5 rounded-full font-medium">
                  <span>{bText('Breed:', 'जात:', currentLang)} {bText(selectedBreed, MARATHI_DICT[selectedBreed] || selectedBreed, currentLang)}</span>
                  <button onClick={() => setSelectedBreed('ALL')} className="hover:text-amber-950 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {animalCountFilter !== 'ALL' && (
                <span className="inline-flex items-center space-x-1 bg-blue-50 text-blue-800 border border-blue-200 text-[11px] px-2 py-0.5 rounded-full font-medium">
                  <span>{bText('Herd Size:', 'कळप आकार:', currentLang)} {animalCountFilter} {bText('Animals', 'जनावरे', currentLang)}</span>
                  <button onClick={() => setAnimalCountFilter('ALL')} className="hover:text-blue-950 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {genderFilter !== 'ALL' && (
                <span className="inline-flex items-center space-x-1 bg-purple-50 text-purple-800 border border-purple-200 text-[11px] px-2 py-0.5 rounded-full font-medium">
                  <span>{bText('Gender:', 'लिंग:', currentLang)} {genderFilter === 'FEMALE_ONLY' ? bText('Female (Dairy)', 'मादी (दुधाळ)', currentLang) : (genderFilter === 'MALE_ONLY' ? bText('Male (Bullocks)', 'नर (बैल)', currentLang) : bText('Mixed', 'मिश्र', currentLang))}</span>
                  <button onClick={() => setGenderFilter('ALL')} className="hover:text-purple-950 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          )}

        </div>

        {/* Household List Content */}
        <div className="divide-y divide-slate-100">
          {paginatedHouseholds.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Home className="w-12 h-12 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-sm text-slate-700">
                {bText('No households matched your filter criteria.', 'आपल्या निकषांनुसार कोणतेही कुटुंब आढळले नाही.', currentLang)}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {bText('Try adjusting the search keyword, breed, or herd count filters.', 'कृपया शोध शब्द, जात किंवा कळप संख्या फिल्टर बदलून पहा.', currentLang)}
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-3.5 inline-flex items-center space-x-1.5 bg-emerald-700 text-white text-xs px-4 py-2 rounded-xl font-bold hover:bg-emerald-600 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{bText('Clear All Filters', 'सर्व फिल्टर्स काढा', currentLang)}</span>
              </button>
            </div>
          ) : (
            paginatedHouseholds.map(hh => {
              const hhAnimals = animals.filter(a => a.householdId === hh.id);
              const hhFlags = vetFlags.filter(f => hhAnimals.some(a => a.id === f.animalId && f.status === 'OPEN'));
              const lactatingCount = hhAnimals.filter(a => a.lactationStatus === 'Lactating' || a.lactationStatus === 'Pregnant & Lactating').length;
              const malesCount = hhAnimals.filter(a => a.sex === 'Male').length;
              const femalesCount = hhAnimals.filter(a => a.sex === 'Female').length;

              return (
                <div 
                  key={hh.id}
                  onClick={() => onSelectHousehold(hh.id)}
                  className="p-4 sm:p-5 hover:bg-emerald-50/40 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="flex items-start space-x-3.5">
                    <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-extrabold text-sm shrink-0 border border-emerald-200">
                      HH
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 group-hover:text-emerald-800 text-base transition">
                          {hh.headName}
                        </span>
                        <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold border border-slate-200">
                          {hh.id}
                        </span>
                        {hh.headAadhaarLast4 && (
                          <span className="text-[11px] text-slate-400 font-mono">
                            ({bText('Aadhaar', 'आधार', currentLang)}: •••• {hh.headAadhaarLast4})
                          </span>
                        )}
                        {hhFlags.length > 0 && (
                          <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full font-bold flex items-center space-x-1 border border-red-200">
                            <AlertTriangle className="w-3 h-3" />
                            <span>{hhFlags.length} {bText('Flagged', 'अलर्ट', currentLang)}</span>
                          </span>
                        )}
                      </div>
                      
                      <p className="text-xs text-slate-500 mt-1">
                        {hh.address} • {bText('Contact:', 'संपर्क:', currentLang)} <span className="font-medium text-slate-700">{hh.contactNumber}</span>
                        {hh.shgGroup && ` • ${bText('SHG:', 'बचत गट:', currentLang)} ${hh.shgGroup}`}
                      </p>

                      {/* Registered Animals Badges Preview */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        {hhAnimals.map(animal => (
                          <span 
                            key={animal.id}
                            className={`inline-flex items-center space-x-1 text-[11px] px-2 py-0.5 rounded-md font-medium border ${
                              animal.species === 'Buffalo' 
                                ? 'bg-slate-100 text-slate-700 border-slate-200' 
                                : (animal.sex === 'Male' ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200')
                            }`}
                          >
                            <span>{animal.species === 'Buffalo' ? '🐃' : (animal.sex === 'Male' ? '🐂' : '🐄')}</span>
                            <span className="font-semibold">{animal.nickname || bText(animal.breed, MARATHI_DICT[animal.breed] || animal.breed, currentLang)}</span>
                            <span className="text-[10px] text-slate-400">({animal.sex === 'Male' ? bText('M', 'नर', currentLang) : bText('F', 'मादी', currentLang)})</span>
                          </span>
                        ))}
                      </div>

                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end space-x-4 text-xs shrink-0">
                    <div className="text-right">
                      <div className="font-bold text-slate-800 text-sm">
                        {hhAnimals.length} {bText('Animals', 'जनावरे', currentLang)}
                      </div>
                      <div className="text-slate-500 text-[11px]">
                        {lactatingCount > 0 && <span className="text-emerald-700 font-medium">{lactatingCount} {bText('lactating', 'दुधाळ', currentLang)}</span>}
                        {malesCount > 0 && <span>{lactatingCount > 0 ? ', ' : ''}{malesCount} {bText('bullocks', 'बैल', currentLang)}</span>}
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center text-slate-400 transition">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Directory Pagination & Range Footer */}
        {totalFilteredCount > 0 && (
          <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="text-slate-500">
              {bText('Showing', 'दाखवत आहे', currentLang)} <span className="font-bold text-slate-800">{headLimit > 0 ? Math.min((safeCurrentPage - 1) * headLimit + 1, totalFilteredCount) : 1}</span> {bText('to', 'ते', currentLang)} <span className="font-bold text-slate-800">{headLimit > 0 ? Math.min(safeCurrentPage * headLimit, totalFilteredCount) : totalFilteredCount}</span> {bText('of', 'पैकी', currentLang)} <span className="font-bold text-slate-800">{totalFilteredCount}</span> {bText('households', 'कुटुंबे', currentLang)}
              {baseVillageHouseholds.length !== totalFilteredCount && (
                <span className="text-slate-400"> ({bText('filtered from', 'एकूण पैकी निवडलेले', currentLang)} {baseVillageHouseholds.length})</span>
              )}
            </div>

            {headLimit > 0 && totalPages > 1 && (
              <div className="flex items-center space-x-1.5 self-center sm:self-auto">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={safeCurrentPage === 1}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>{bText('Prev', 'मागे', currentLang)}</span>
                </button>

                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, idx) => {
                    const pageNum = idx + 1;
                    const isCurrent = pageNum === safeCurrentPage;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition cursor-pointer ${
                          isCurrent 
                            ? 'bg-emerald-700 text-white' 
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  {totalPages > 7 && <span className="text-slate-400 px-1">...</span>}
                </div>

                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={safeCurrentPage === totalPages}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
                >
                  <span>{bText('Next', 'पुढे', currentLang)}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
};
