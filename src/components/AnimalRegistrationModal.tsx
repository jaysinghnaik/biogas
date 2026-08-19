import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Sparkles, 
  HelpCircle, 
  ShieldCheck, 
  AlertCircle 
} from 'lucide-react';
import { 
  Animal, 
  Species, 
  AnimalSex, 
  CattleBreed, 
  BuffaloBreed, 
  LactationStatus, 
  PregnancyStatus, 
  BreedingMethod, 
  HousingType, 
  FlooringType, 
  ShadeQuality, 
  VentilationQuality, 
  CleanlinessLevel, 
  DrainageQuality,
  Household,
  SupportedLanguage 
} from '../types';
import { getTranslation } from '../services/translations';
import { BREED_BASELINES } from '../services/predictionEngine';

interface AnimalRegistrationModalProps {
  household: Household;
  existingAnimalsCount: number;
  currentLang: SupportedLanguage;
  onClose: () => void;
  onSave: (animal: Animal) => void;
}

export const AnimalRegistrationModal: React.FC<AnimalRegistrationModalProps> = ({
  household,
  existingAnimalsCount,
  currentLang,
  onClose,
  onSave
}) => {
  const [species, setSpecies] = useState<Species>('Cattle');
  const [sex, setSex] = useState<AnimalSex>('Female');
  const [nickname, setNickname] = useState('');
  const [tagNumber, setTagNumber] = useState('');
  
  // Breed options conditioned on species
  const [breed, setBreed] = useState<string>('Gaolao');
  const [ageYears, setAgeYears] = useState<number>(4);
  const [ageMonths, setAgeMonths] = useState<number>(0);
  const [weightKg, setWeightKg] = useState<number>(380);
  const [bcs, setBcs] = useState<number>(3.0);

  // Male-specific state
  const [isCastrated, setIsCastrated] = useState<boolean>(true);
  const [isWorkingAnimal, setIsWorkingAnimal] = useState<boolean>(true);
  const [workType, setWorkType] = useState<'Draft / Plowing' | 'Transport / Cart' | 'Breeding Bull' | 'Idle'>('Draft / Plowing');

  // Female-specific state
  const [lactationNumber, setLactationNumber] = useState<number>(2);
  const [lactationStatus, setLactationStatus] = useState<LactationStatus>('Lactating');
  const [daysSinceCalving, setDaysSinceCalving] = useState<number>(60);
  const [lastCalvingDate, setLastCalvingDate] = useState<string>('');
  const [pregnancyStatus, setPregnancyStatus] = useState<PregnancyStatus>('Not Pregnant');
  const [expectedCalvingDate, setExpectedCalvingDate] = useState<string>('');
  const [breedingMethod, setBreedingMethod] = useState<BreedingMethod>('Artificial Insemination (AI)');
  const [previousLactationYieldL, setPreviousLactationYieldL] = useState<number>(6.0);
  const [currentBaselineYieldL, setCurrentBaselineYieldL] = useState<number>(5.5);

  // Housing & Environment
  const [housingType, setHousingType] = useState<HousingType>('Semi-Pucca');
  const [flooringType, setFlooringType] = useState<FlooringType>('Brick / Stone');
  const [shadeQuality, setShadeQuality] = useState<ShadeQuality>('Full Natural / Thatched Shade');
  const [ventilation, setVentilation] = useState<VentilationQuality>('Well Ventilated');
  const [cleanliness, setCleanliness] = useState<CleanlinessLevel>('Clean & Dry');
  const [drainage, setDrainage] = useState<DrainageQuality>('Good Drainage');

  // Auto-generate permanent ID
  const prefix = sex === 'Male' ? (species === 'Buffalo' ? 'BUF-M' : 'BULL') : (species === 'Buffalo' ? 'BUF' : 'COW');
  const generatedId = `${prefix}-${household.id}-${String(existingAnimalsCount + 1).padStart(2, '0')}`;

  const handleSpeciesChange = (newSpecies: Species) => {
    setSpecies(newSpecies);
    if (newSpecies === 'Buffalo') {
      setBreed('Nagpuri');
      setWeightKg(480);
      setPreviousLactationYieldL(7.5);
      setCurrentBaselineYieldL(7.0);
    } else {
      setBreed('Gaolao');
      setWeightKg(360);
      setPreviousLactationYieldL(5.8);
      setCurrentBaselineYieldL(5.5);
    }
  };

  const handleBreedChange = (newBreed: string) => {
    setBreed(newBreed);
    const baseline = BREED_BASELINES[newBreed];
    if (baseline) {
      setCurrentBaselineYieldL(baseline.mean);
      setPreviousLactationYieldL(baseline.mean);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newAnimal: Animal = {
      id: generatedId,
      householdId: household.id,
      villageId: household.villageId,
      tagNumber: tagNumber.trim() || undefined,
      nickname: nickname.trim() || undefined,
      species,
      sex,
      breed,
      ageYears: Number(ageYears),
      ageMonths: Number(ageMonths),
      weightKg: Number(weightKg) || undefined,
      bodyConditionScore: Number(bcs),

      // Male attributes
      ...(sex === 'Male' ? {
        isCastrated,
        isWorkingAnimal,
        workType
      } : {
        // Female attributes
        lactationNumber: Number(lactationNumber),
        lactationStatus,
        daysSinceCalving: lactationStatus === 'Lactating' || lactationStatus === 'Pregnant & Lactating' ? Number(daysSinceCalving) : undefined,
        lastCalvingDate: lastCalvingDate || undefined,
        pregnancyStatus,
        expectedCalvingDate: expectedCalvingDate || undefined,
        breedingMethod,
        previousLactationYieldL: Number(previousLactationYieldL) || undefined,
        currentBaselineYieldL: Number(currentBaselineYieldL) || undefined,
      }),

      // Management & housing
      housingType,
      flooringType,
      shadeQuality,
      ventilation,
      cleanliness,
      drainage,

      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(newAnimal);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-amber-500 text-emerald-950 font-bold px-2 py-0.5 rounded uppercase">
                New Animal Registration
              </span>
              <span className="text-xs text-emerald-200">
                Household: {household.headName} ({household.id})
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold mt-1 text-white">
              Permanent Animal ID: <span className="font-mono text-amber-300">{generatedId}</span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-emerald-300 hover:text-white p-1 rounded-lg hover:bg-emerald-800 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-6">
          
          {/* Step 1: Species & Sex Selection (Conditional Architecture) */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Step 1: Biological Classification
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Species */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Species (प्रजाती):
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Cattle', 'Buffalo', 'Other'] as Species[]).map((sp) => (
                    <button
                      type="button"
                      key={sp}
                      onClick={() => handleSpeciesChange(sp)}
                      className={`py-2 px-3 text-xs rounded-xl font-bold border transition ${
                        species === sp
                          ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {sp === 'Cattle' ? '🐄 Cattle (गाय)' : sp === 'Buffalo' ? '🐃 Buffalo (म्हैस)' : '🐐 Other'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sex */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Sex (लिंग):
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Female', 'Male'] as AnimalSex[]).map((sx) => (
                    <button
                      type="button"
                      key={sx}
                      onClick={() => setSex(sx)}
                      className={`py-2 px-3 text-xs rounded-xl font-bold border transition ${
                        sex === sx
                          ? 'bg-amber-500 text-emerald-950 border-amber-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {sx === 'Female' ? '♀ Female (मादी)' : '♂ Male (नर)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Basic Info: Nickname & Tag */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Local Name / Nickname (नाव - ऐच्छिक):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Gauri, Kapila, Raja..."
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  INAPH Tag / Ear Tag Number (टॅग नंबर):
                </label>
                <input
                  type="text"
                  placeholder="e.g. IN-MH-NGP-10491"
                  value={tagNumber}
                  onChange={(e) => setTagNumber(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Breed, Age & Physical Metrics */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Step 2: Breed & Physical Parameters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Breed */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Breed (जात/नस्ल):
                </label>
                <select
                  value={breed}
                  onChange={(e) => handleBreedChange(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white"
                >
                  {species === 'Cattle' ? (
                    <>
                      <option value="Gaolao">Gaolao (गावळाऊ - Local Vidarbha)</option>
                      <option value="Gir">Gir (गीर)</option>
                      <option value="Sahiwal">Sahiwal (साहिवाल)</option>
                      <option value="Khillari">Khillari (खिल्लारी)</option>
                      <option value="Crossbred HF">Crossbred HF (होल्स्टीन संकरित)</option>
                      <option value="Crossbred Jersey">Crossbred Jersey (जर्सी संकरित)</option>
                      <option value="Local / Non-descript">Local / Non-descript (गावठी)</option>
                      <option value="Other">Other</option>
                    </>
                  ) : species === 'Buffalo' ? (
                    <>
                      <option value="Nagpuri">Nagpuri (नागपुरी / एलिचपुरी)</option>
                      <option value="Murrah">Murrah (मुऱ्हा)</option>
                      <option value="Pandharpuri">Pandharpuri (पंढरपुरी)</option>
                      <option value="Surti">Surti (सुरती)</option>
                      <option value="Local / Non-descript">Local / Non-descript</option>
                      <option value="Other">Other</option>
                    </>
                  ) : (
                    <option value="Other">Standard Breed Baseline</option>
                  )}
                </select>
              </div>

              {/* Age */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Age (वय):
                </label>
                <div className="flex space-x-2">
                  <div className="flex-1">
                    <input
                      type="number"
                      min="0"
                      max="25"
                      value={ageYears}
                      onChange={(e) => setAgeYears(Number(e.target.value))}
                      className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-emerald-600"
                    />
                    <span className="text-[11px] text-slate-500">Years</span>
                  </div>
                  <div className="flex-1">
                    <input
                      type="number"
                      min="0"
                      max="11"
                      value={ageMonths}
                      onChange={(e) => setAgeMonths(Number(e.target.value))}
                      className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-emerald-600"
                    />
                    <span className="text-[11px] text-slate-500">Months</span>
                  </div>
                </div>
              </div>

              {/* Weight & BCS */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Approx Weight & Body Score:
                </label>
                <div className="flex space-x-2">
                  <div className="flex-1">
                    <input
                      type="number"
                      min="80"
                      max="900"
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value))}
                      className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-emerald-600"
                    />
                    <span className="text-[11px] text-slate-500">kg Weight</span>
                  </div>
                  <div className="flex-1">
                    <select
                      value={bcs}
                      onChange={(e) => setBcs(Number(e.target.value))}
                      className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white"
                    >
                      <option value="2.0">2.0 (Thin / Lean)</option>
                      <option value="2.5">2.5 (Moderate Lean)</option>
                      <option value="3.0">3.0 (Ideal / Optimal)</option>
                      <option value="3.5">3.5 (Good Flesh)</option>
                      <option value="4.0">4.0 (Overconditioned)</option>
                    </select>
                    <span className="text-[11px] text-slate-500">BCS (1-5)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: DYNAMIC CONDITIONAL SECTION BASED ON SEX */}
          {sex === 'Female' ? (
            /* FEMALE CATTLE / BUFFALO FORM */
            <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                  Step 3: Female Reproductive & Lactation Parameters
                </h3>
                <span className="text-[11px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-semibold border border-amber-300">
                  Female-Only Questions
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Lactation Status (दुग्ध स्थिती):
                  </label>
                  <select
                    value={lactationStatus}
                    onChange={(e) => setLactationStatus(e.target.value as LactationStatus)}
                    className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white"
                  >
                    <option value="Lactating">Lactating (दुधाळ)</option>
                    <option value="Pregnant & Lactating">Pregnant & Lactating (गाभण व दुधाळ)</option>
                    <option value="Dry">Dry (आटलेली / भाकड)</option>
                    <option value="Pregnant Dry">Pregnant Dry (गाभण आटलेली)</option>
                    <option value="Heifer">Heifer (कालवड / प्रथम गाभण)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Lactation Number / Parity (वेताची संख्या):
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={lactationNumber}
                    onChange={(e) => setLactationNumber(Number(e.target.value))}
                    className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-emerald-600"
                  />
                  <span className="text-[11px] text-slate-500">1 = First Calver, 2 = 2nd Veth...</span>
                </div>

                {(lactationStatus === 'Lactating' || lactationStatus === 'Pregnant & Lactating') && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Days Since Calving / DIM (विण्यापासूनचे दिवस):
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="600"
                      value={daysSinceCalving}
                      onChange={(e) => setDaysSinceCalving(Number(e.target.value))}
                      className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-emerald-600"
                    />
                    <span className="text-[11px] text-slate-500">Used for lactation curve estimation</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pregnancy Status (गाभण तपासणी):
                  </label>
                  <select
                    value={pregnancyStatus}
                    onChange={(e) => setPregnancyStatus(e.target.value as PregnancyStatus)}
                    className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white"
                  >
                    <option value="Not Pregnant">Not Pregnant (रिकामी)</option>
                    <option value="Confirmed Pregnant">Confirmed Pregnant (गाभण तपासणी झालेली)</option>
                    <option value="Suspected / Inseminated">Suspected / Inseminated (रेतन केलेले)</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Breeding Method (प्रजनन पद्धत):
                  </label>
                  <select
                    value={breedingMethod}
                    onChange={(e) => setBreedingMethod(e.target.value as BreedingMethod)}
                    className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white"
                  >
                    <option value="Artificial Insemination (AI)">Artificial Insemination (कृत्रिम रेतन)</option>
                    <option value="Natural Service">Natural Service (वळूकडून भरविणे)</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Baseline / Previous Yield (L/day):
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    max="40"
                    value={currentBaselineYieldL}
                    onChange={(e) => setCurrentBaselineYieldL(Number(e.target.value))}
                    className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-emerald-600"
                  />
                  <span className="text-[11px] text-slate-500">Normal healthy daily production</span>
                </div>
              </div>
            </div>
          ) : (
            /* MALE CATTLE / BUFFALO FORM */
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                  Step 3: Male Animal Work & Draft Management
                </h3>
                <span className="text-[11px] bg-blue-100 text-blue-900 px-2 py-0.5 rounded font-semibold border border-blue-300">
                  Male-Only Questions (No Lactation Questions)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Castration Status (खच्चीकरण):
                  </label>
                  <select
                    value={isCastrated ? 'yes' : 'no'}
                    onChange={(e) => setIsCastrated(e.target.value === 'yes')}
                    className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white"
                  >
                    <option value="yes">Castrated Working Bullock (बैल)</option>
                    <option value="no">Non-Castrated / Breeding Bull (वळू / सांड)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Working Activity (कामाचे स्वरूप):
                  </label>
                  <select
                    value={workType}
                    onChange={(e) => setWorkType(e.target.value as any)}
                    className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white"
                  >
                    <option value="Draft / Plowing">Draft / Plowing (नांगरणी / शेती काम)</option>
                    <option value="Transport / Cart">Transport / Cart (बैलगाडी वाहतूक)</option>
                    <option value="Breeding Bull">Breeding Bull (पैदास वळू)</option>
                    <option value="Idle">Idle / Non-working (सध्या कामावर नाही)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Daily Working Intensity:
                  </label>
                  <select className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white">
                    <option>Moderate (4-6 hrs/day)</option>
                    <option>Heavy Seasonal (6-8 hrs/day)</option>
                    <option>Light (1-3 hrs/day)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Housing & Shelter Environment */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Step 4: Housing & Micro-Climate Setup
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Housing Structure:</label>
                <select
                  value={housingType}
                  onChange={(e) => setHousingType(e.target.value as HousingType)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Semi-Pucca">Semi-Pucca (अर्ध-पक्का)</option>
                  <option value="Kaccha">Kaccha (कच्चा गोठा)</option>
                  <option value="Pucca">Pucca (पक्का गोठा)</option>
                  <option value="Open Paddock">Open Paddock (खुला आवार)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Flooring Surface:</label>
                <select
                  value={flooringType}
                  onChange={(e) => setFlooringType(e.target.value as FlooringType)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Brick / Stone">Brick / Stone (विटा/दगडी फरशी)</option>
                  <option value="Compacted Earth / Mud">Compacted Mud (मातीचा तळ)</option>
                  <option value="Concrete">Grooved Concrete (काँक्रीट)</option>
                  <option value="Rubber Mats">Rubber Cow Mats (रबर मॅट)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Roof / Shade Quality:</label>
                <select
                  value={shadeQuality}
                  onChange={(e) => setShadeQuality(e.target.value as ShadeQuality)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Full Natural / Thatched Shade">Full Thatched / Hay Roof (थंड सावली)</option>
                  <option value="Asbestos / Tin Roof">Asbestos / Tin Sheet (पत्र्याचा गोठा)</option>
                  <option value="Partial Shade">Partial Tree Shade</option>
                  <option value="No Shade">No Shade</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Ventilation:</label>
                <select
                  value={ventilation}
                  onChange={(e) => setVentilation(e.target.value as VentilationQuality)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Well Ventilated">Well Ventilated (हवेशीर)</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Poor / Enclosed">Poor / Enclosed (कोंदट)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Cleanliness:</label>
                <select
                  value={cleanliness}
                  onChange={(e) => setCleanliness(e.target.value as CleanlinessLevel)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Clean & Dry">Clean & Dry (स्वच्छ व कोरडा)</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Dirty / Wet">Dirty / Wet (ओला व अस्वच्छ)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Drainage Quality:</label>
                <select
                  value={drainage}
                  onChange={(e) => setDrainage(e.target.value as DrainageQuality)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Good Drainage">Good Drainage (पाण्याचा चांगला निचरा)</option>
                  <option value="Slow Drainage">Slow Drainage</option>
                  <option value="Waterlogged / Stagnant">Waterlogged (पाणी साचून राहते)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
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
              <Check className="w-4 h-4" />
              <span>Save Animal ({generatedId})</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
