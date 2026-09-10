import React, { useState } from 'react';
import { 
  PlusCircle, 
  Trash2, 
  CheckCircle2, 
  Sparkles, 
  Home, 
  Check,
  X,
  Phone,
  Tag,
  Info,
  Users,
  ShieldCheck
} from 'lucide-react';
import { 
  Household, 
  Animal, 
  Village, 
  Species, 
  AnimalSex, 
  SupportedLanguage 
} from '../types';
import { BREED_BASELINES } from '../services/predictionEngine';
import { bText, tr, MARATHI_DICT } from '../services/translations';
import { FormCard } from './ui/FormCard';
import { FormField } from './ui/FormField';
import { SegmentedGroup, SegmentedOption } from './ui/SegmentedGroup';

export interface CattleDraftItem {
  idSuffix: number;
  species: Species;
  sex: AnimalSex;
  breed: string;
  ageYears: number;
  ageMonths: number;
  nickname: string;
  tagNumber: string;
  lactationStatus: 'Lactating' | 'Dry' | 'Pregnant & Lactating' | 'Heifer';
}

interface SHGOpenHouseholdCattleRegistryProps {
  villages: Village[];
  selectedVillageId: string;
  existingHouseholdsCount: number;
  totalAnimalsCount: number;
  currentLang: SupportedLanguage;
  onSave: (household: Household, animals: Animal[]) => void;
  isEmbedded?: boolean;
  onClose?: () => void;
}

const CATTLE_BREEDS = [
  'Gaolao',
  'Sahiwal',
  'Gir',
  'HF Cross',
  'Jersey Cross',
  'Khillari',
  'Deoni',
  'Red Sindhi',
  'Indigenous / Non-Descript'
];

const BUFFALO_BREEDS = [
  'Nagpuri',
  'Murrah',
  'Pandharpuri',
  'Jaffarabadi',
  'Bhadawari',
  'Indigenous / Non-Descript'
];

export const SHGOpenHouseholdCattleRegistry: React.FC<SHGOpenHouseholdCattleRegistryProps> = ({
  villages,
  selectedVillageId,
  existingHouseholdsCount,
  totalAnimalsCount,
  currentLang,
  onSave,
  isEmbedded = true,
  onClose
}) => {
  const defaultVillage = villages.find(v => v.id === selectedVillageId) || villages[0];

  const [villageId, setVillageId] = useState<string>(defaultVillage?.id || 'NGP-V01');
  const [headName, setHeadName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [aadhaarLast4, setAadhaarLast4] = useState('');
  const [address, setAddress] = useState('');
  const [shgGroup, setShgGroup] = useState('Kranti Mahila Bachat Gat');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Cattle list state
  const [cattleList, setCattleList] = useState<CattleDraftItem[]>([
    {
      idSuffix: 1,
      species: 'Cattle',
      sex: 'Female',
      breed: 'Gaolao',
      ageYears: 3,
      ageMonths: 6,
      nickname: 'Laxmi',
      tagNumber: '',
      lactationStatus: 'Lactating'
    }
  ]);

  const [lastRegisteredInfo, setLastRegisteredInfo] = useState<{
    householdId: string;
    headName: string;
    cattleCount: number;
  } | null>(null);

  const nextNum = existingHouseholdsCount + 25;
  const generatedHhId = `HH-${String(nextNum).padStart(5, '0')}`;

  // Change total cattle count
  const handleSetCattleCount = (count: number) => {
    const validCount = Math.max(1, Math.min(count, 15));
    if (validCount > cattleList.length) {
      const added: CattleDraftItem[] = [];
      for (let i = cattleList.length; i < validCount; i++) {
        added.push({
          idSuffix: i + 1,
          species: 'Cattle',
          sex: 'Female',
          breed: 'Gaolao',
          ageYears: 4,
          ageMonths: 0,
          nickname: '',
          tagNumber: '',
          lactationStatus: 'Lactating'
        });
      }
      setCattleList(prev => [...prev, ...added]);
    } else if (validCount < cattleList.length) {
      setCattleList(prev => prev.slice(0, validCount));
    }
  };

  const handleUpdateCattle = (index: number, updates: Partial<CattleDraftItem>) => {
    setCattleList(prev => {
      const updated = [...prev];
      const current = { ...updated[index], ...updates };
      
      // If species changed, set default native breed
      if (updates.species && updates.species !== updated[index].species) {
        current.breed = updates.species === 'Buffalo' ? 'Nagpuri' : 'Gaolao';
      }
      
      updated[index] = current;
      return updated;
    });
  };

  const handleAddCattleRow = () => {
    setCattleList(prev => [
      ...prev,
      {
        idSuffix: prev.length + 1,
        species: 'Cattle',
        sex: 'Female',
        breed: 'Gaolao',
        ageYears: 3,
        ageMonths: 0,
        nickname: '',
        tagNumber: '',
        lactationStatus: 'Lactating'
      }
    ]);
  };

  const handleRemoveCattleRow = (index: number) => {
    if (cattleList.length <= 1) return;
    setCattleList(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!headName.trim()) {
      setValidationError('Please enter the Farmer / Household Head name');
      return;
    }
    setValidationError(null);

    const newHousehold: Household = {
      id: generatedHhId,
      villageId,
      headName: headName.trim(),
      contactNumber: contactNumber.trim() || '9822100000',
      aadhaarLast4: aadhaarLast4.trim() || undefined,
      headAadhaarLast4: aadhaarLast4.trim() || undefined,
      address: address.trim() || 'Main Village Wasti',
      householdSize: 4,
      shgGroup: shgGroup.trim() || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const newAnimals: Animal[] = cattleList.map((c, idx) => {
      const prefix = c.sex === 'Male' 
        ? (c.species === 'Buffalo' ? 'BUF-M' : 'BULL') 
        : (c.species === 'Buffalo' ? 'BUF' : 'COW');
      
      const animalId = `${prefix}-${newHousehold.id}-${String(idx + 1).padStart(2, '0')}`;
      const baseline = BREED_BASELINES[c.breed];
      const baselineYield = baseline ? baseline.mean : (c.species === 'Buffalo' ? 7.0 : 5.5);

      return {
        id: animalId,
        householdId: newHousehold.id,
        villageId,
        tagNumber: c.tagNumber.trim() || undefined,
        nickname: c.nickname.trim() || undefined,
        species: c.species,
        sex: c.sex,
        breed: c.breed,
        ageYears: Number(c.ageYears) || 3,
        ageMonths: Number(c.ageMonths) || 0,
        weightKg: c.species === 'Buffalo' ? 480 : (c.sex === 'Male' ? 420 : 360),
        bodyConditionScore: 3.0,
        isCastrated: c.sex === 'Male' ? true : undefined,
        isWorkingAnimal: c.sex === 'Male' ? true : undefined,
        workType: c.sex === 'Male' ? 'Draft / Plowing' : undefined,
        lactationNumber: c.sex === 'Female' ? 2 : undefined,
        lactationStatus: c.sex === 'Female' ? c.lactationStatus : undefined,
        daysSinceCalving: c.sex === 'Female' && c.lactationStatus.includes('Lactating') ? 60 : undefined,
        pregnancyStatus: c.sex === 'Female' && c.lactationStatus.includes('Pregnant') ? 'Pregnant' : 'Not Pregnant',
        breedingMethod: 'Artificial Insemination (AI)',
        previousLactationYieldL: baselineYield,
        currentBaselineYieldL: baselineYield,
        housingType: 'Semi-Pucca',
        flooringType: 'Brick / Stone',
        shadeQuality: 'Full Natural / Thatched Shade',
        ventilation: 'Well Ventilated',
        cleanliness: 'Clean & Dry',
        drainage: 'Good Drainage',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    });

    onSave(newHousehold, newAnimals);

    setLastRegisteredInfo({
      householdId: newHousehold.id,
      headName: newHousehold.headName,
      cattleCount: newAnimals.length
    });

    // Reset fields
    setHeadName('');
    setContactNumber('');
    setAadhaarLast4('');
    setAddress('');
    setCattleList([
      {
        idSuffix: 1,
        species: 'Cattle',
        sex: 'Female',
        breed: 'Gaolao',
        ageYears: 3,
        ageMonths: 0,
        nickname: '',
        tagNumber: '',
        lactationStatus: 'Lactating'
      }
    ]);
  };

  return (
    <div id="shg-cattle-registration-card" className="w-full space-y-5">
      
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 text-white rounded-2xl p-5 border border-slate-800 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center font-extrabold text-base shadow-sm">
            SHG
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] bg-teal-500/20 text-teal-300 font-bold px-2 py-0.5 rounded-full border border-teal-500/30">
                {bText('Pashu Sakhi Field Desk', 'पशु सखी फील्ड डेस्क', currentLang)}
              </span>
              <span className="font-mono text-xs text-amber-300 bg-slate-950/70 px-2 py-0.5 rounded border border-slate-800">
                ID: {generatedHhId}
              </span>
            </div>
            <h2 className="text-lg font-bold text-white mt-0.5">
              {bText('Register Farmer Household & Livestock', 'शेतकरी कुटुंब व जनावरांची नोंदणी', currentLang)}
            </h2>
          </div>
        </div>

        {onClose && (
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Success Notification Banner */}
      {lastRegisteredInfo && (
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex items-center justify-between text-xs text-teal-900 shadow-2xs">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
            <span>
              {bText(
                `Successfully enrolled ${lastRegisteredInfo.headName} (${lastRegisteredInfo.householdId}) with ${lastRegisteredInfo.cattleCount} cattle. Ready for next entry!`,
                `${lastRegisteredInfo.headName} (${lastRegisteredInfo.householdId}) व ${lastRegisteredInfo.cattleCount} जनावरांची नोंदणी यशस्वी झाली! पुढील नोंदीसाठी तयार.`,
                currentLang
              )}
            </span>
          </div>
          <button 
            type="button" 
            onClick={() => setLastRegisteredInfo(null)}
            className="text-teal-700 font-bold hover:underline cursor-pointer ml-3 shrink-0"
          >
            {bText('Dismiss', 'काढा', currentLang)}
          </button>
        </div>
      )}

      {/* Main Registration Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Section 1: Farmer & Household Info */}
        <FormCard
          title={bText('🏡 Household & Farmer Information', '🏡 शेतकरी व कुटुंबाची माहिती', currentLang)}
          subtitle={bText('Basic family identification and location within the Gram Panchayat', 'ग्रामपंचायतीमधील कुटुंबाची ओळख व पत्ता', currentLang)}
          icon={<Home className="w-5 h-5 text-teal-600" />}
          badge={bText('Step 1', 'पायरी १', currentLang)}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            <FormField
              id="farmer-head-name"
              label={bText('Household Head / Farmer Name', 'कुटुंब प्रमुख / शेतकऱ्याचे नाव', currentLang)}
              placeholder={bText('e.g., Ramesh Baburao Patil', 'उदा. रमेश बाबुराव पाटील', currentLang)}
              value={headName}
              onChange={setHeadName}
              required
              error={validationError || undefined}
              helperText={bText('Full legal name of the farmer', 'शेतकऱ्याचे संपूर्ण नाव', currentLang)}
            />

            <FormField
              id="farmer-contact"
              label={bText('Mobile Contact Number', 'मोबाईल नंबर', currentLang)}
              placeholder="e.g., 98221 54321"
              value={contactNumber}
              type="tel"
              onChange={setContactNumber}
              helperText={bText('For direct notifications & updates', 'थेट SMS व अपडेटसाठी', currentLang)}
            />

            <FormField
              id="farmer-aadhaar"
              label={bText('Aadhaar Last 4 Digits', 'आधार शेवटचे ४ अंक', currentLang)}
              placeholder="e.g., 9284"
              value={aadhaarLast4}
              onChange={setAadhaarLast4}
              helperText={bText('For deduplication verification', 'कुटुंब पडताळणीसाठी', currentLang)}
            />

            <FormField
              id="farmer-village"
              label={bText('Village / Gram Panchayat', 'गाव / ग्रामपंचायत', currentLang)}
              value={villageId}
              onChange={setVillageId}
              type="select"
              options={villages.map(v => ({ 
                label: `${bText(v.name, MARATHI_DICT[v.name] || v.name, currentLang)} (${bText(v.taluka, MARATHI_DICT[v.taluka] || v.taluka, currentLang)})`, 
                value: v.id 
              }))}
            />

            <FormField
              id="farmer-shg"
              label={bText('SHG Women Group (बचत गट)', 'महिला बचत गट', currentLang)}
              placeholder="e.g., Kranti Mahila Bachat Gat"
              value={shgGroup}
              onChange={setShgGroup}
            />

            <FormField
              id="farmer-address"
              label={bText('Wasti / Street / House No.', 'वस्ती / गल्ली / घर क्र.', currentLang)}
              placeholder={bText('e.g., Patil Wasti, Near Z.P. School', 'उदा. पाटील वस्ती, जि.प. शाळेजवळ', currentLang)}
              value={address}
              onChange={setAddress}
            />

          </div>
        </FormCard>

        {/* Section 2: Cattle Quantity & Detailed Breakdown */}
        <FormCard
          title={bText('🐄 Livestock & Animal Breakdown', '🐄 पशुधन व जनावरांची माहिती', currentLang)}
          subtitle={bText('Register individual cattle profile, breed baselines, and age parameters', 'गाई-म्हशींची नोंदणी, जात व वेताचा तपशील', currentLang)}
          icon={<Users className="w-5 h-5 text-teal-600" />}
          badge={`${cattleList.length} ${bText('Animals', 'जनावरे', currentLang)}`}
          action={
            <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 px-2">
                {bText('Cattle Count:', 'संख्या:', currentLang)}
              </span>
              {[1, 2, 3, 4, 5].map(num => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleSetCattleCount(num)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition cursor-pointer ${
                    cattleList.length === num
                      ? 'bg-teal-600 text-white shadow-2xs'
                      : 'bg-white text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          }
        >
          <div className="space-y-4">
            {cattleList.map((cattle, index) => {
              const breedOptions = cattle.species === 'Buffalo' ? BUFFALO_BREEDS : CATTLE_BREEDS;

              return (
                <div 
                  key={index}
                  className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200/70">
                    <div className="flex items-center space-x-2">
                      <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span className="font-bold text-slate-800 text-xs sm:text-sm">
                        {cattle.species === 'Buffalo' ? bText('🐃 Buffalo', '🐃 म्हैस', currentLang) : bText('🐄 Cattle', '🐄 गाय', currentLang)} #{index + 1}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {cattle.sex === 'Male' ? (cattle.species === 'Buffalo' ? 'BUF-M' : 'BULL') : (cattle.species === 'Buffalo' ? 'BUF' : 'COW')}-{generatedHhId}-{String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    {cattleList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCattleRow(index)}
                        className="text-rose-500 hover:text-rose-700 text-xs font-semibold flex items-center space-x-1 p-1 cursor-pointer"
                        title="Remove animal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{bText('Remove', 'काढा', currentLang)}</span>
                      </button>
                    )}
                  </div>

                  {/* Horizontal Segmented Pickers for Species & Gender */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <SegmentedGroup
                      label={bText('Species Type', 'प्रजाती', currentLang)}
                      size="sm"
                      options={[
                        { label: bText('🐄 Cow / Cattle', '🐄 गाय', currentLang), value: 'Cattle' },
                        { label: bText('🐃 Buffalo', '🐃 म्हैस', currentLang), value: 'Buffalo' }
                      ]}
                      value={cattle.species}
                      onChange={(val) => handleUpdateCattle(index, { species: val as Species })}
                    />

                    <SegmentedGroup
                      label={bText('Gender & Purpose', 'लिंग व उद्देश', currentLang)}
                      size="sm"
                      options={[
                        { label: bText('♀ Female (Milking / Dairy)', '♀ मादी (दुधाळ)', currentLang), value: 'Female' },
                        { label: bText('♂ Male (Draft / Bull)', '♂ नर (कामाचे बैल)', currentLang), value: 'Male' }
                      ]}
                      value={cattle.sex}
                      onChange={(val) => handleUpdateCattle(index, { sex: val as AnimalSex })}
                    />
                  </div>

                  {/* Fields Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                    
                    <FormField
                      label={bText('Breed', 'जात', currentLang)}
                      value={cattle.breed}
                      type="select"
                      options={breedOptions.map(b => ({
                        label: `${bText(b, MARATHI_DICT[b] || b, currentLang)} ${b === 'Gaolao' || b === 'Nagpuri' ? (currentLang === 'mr' ? '★ (विदर्भ स्थानिक)' : '★ (Vidarbha Native)') : ''}`,
                        value: b
                      }))}
                      onChange={(val) => handleUpdateCattle(index, { breed: val })}
                    />

                    <FormField
                      label={bText('Age (Years)', 'वय (वर्षे)', currentLang)}
                      value={cattle.ageYears}
                      type="number"
                      placeholder="e.g., 3"
                      onChange={(val) => handleUpdateCattle(index, { ageYears: Number(val) || 0 })}
                    />

                    <FormField
                      label={bText('Age (Months)', 'वय (महिने)', currentLang)}
                      value={cattle.ageMonths}
                      type="number"
                      placeholder="e.g., 6"
                      onChange={(val) => handleUpdateCattle(index, { ageMonths: Number(val) || 0 })}
                    />

                    <FormField
                      label={bText('Cow Nickname', 'जनावराचे नाव', currentLang)}
                      placeholder={bText('e.g., Laxmi / Kapila', 'उदा. लक्ष्मी / कपिला', currentLang)}
                      value={cattle.nickname}
                      onChange={(val) => handleUpdateCattle(index, { nickname: val })}
                    />

                  </div>

                  {/* Ear Tag & Lactation Status */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <FormField
                      label={bText('Ear Tag # (INAPH / Pashu ID)', 'कान टॅग क्र. (INAPH)', currentLang)}
                      placeholder="e.g., MH-31-019284"
                      value={cattle.tagNumber}
                      onChange={(val) => handleUpdateCattle(index, { tagNumber: val })}
                    />

                    {cattle.sex === 'Female' ? (
                      <FormField
                        label={bText('Lactation / Milking Status', 'वेताची स्थिती', currentLang)}
                        value={cattle.lactationStatus}
                        type="select"
                        options={[
                          { label: bText('🥛 Lactating (Milking)', '🥛 दुधाळ (सध्या दूध देणारी)', currentLang), value: 'Lactating' },
                          { label: bText('🍼 Pregnant & Lactating', '🍼 गाभण व दुधाळ', currentLang), value: 'Pregnant & Lactating' },
                          { label: bText('🌾 Dry / In-Calf', '🌾 आटलेली / गाभण', currentLang), value: 'Dry' },
                          { label: bText('🌱 Heifer', '🌱 कालवड / पारडी', currentLang), value: 'Heifer' }
                        ]}
                        onChange={(val) => handleUpdateCattle(index, { lactationStatus: val as any })}
                      />
                    ) : (
                      <div className="flex flex-col justify-center">
                        <span className="text-xs font-semibold text-slate-700 mb-1.5">
                          {bText('Purpose', 'उद्देश', currentLang)}
                        </span>
                        <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-medium">
                          🚜 {bText('Draft & Agricultural Plowing', 'शेतीची कामे व नांगरणी', currentLang)}
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}

            {/* Add Another Cattle Button */}
            <button
              type="button"
              onClick={handleAddCattleRow}
              className="w-full py-3 border-2 border-dashed border-teal-300 hover:border-teal-500 rounded-2xl text-teal-800 text-xs font-bold flex items-center justify-center space-x-2 hover:bg-teal-50/40 transition active:scale-98 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-teal-600" />
              <span>{bText('+ Add Another Cow / Buffalo for this Farmer', '+ या शेतकऱ्यासाठी आणखी जनावर जोडा', currentLang)}</span>
            </button>
          </div>
        </FormCard>

        {/* Action Button Bar */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-500 flex items-center space-x-1.5">
            <Info className="w-4 h-4 text-teal-600 shrink-0" />
            <span>
              {bText('Generates Household', 'तयार होणारे कुटुंब ID', currentLang)} <strong className="text-slate-800">{generatedHhId}</strong> {bText('with', 'ज्यात', currentLang)} <strong className="text-teal-700 font-bold">{cattleList.length} {bText('cattle', 'जनावरे', currentLang)}</strong> {bText('records.', 'नोंदवले जातील.', currentLang)}
            </span>
          </div>

          <div className="flex items-center space-x-3 self-end sm:self-center">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {bText('Cancel', 'रद्द करा', currentLang)}
              </button>
            )}

            <button
              type="submit"
              className="bg-teal-600 hover:bg-teal-500 active:scale-95 text-white px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-xs flex items-center space-x-2 transition cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{bText(`Register Household & ${cattleList.length} Cattle`, `कुटुंब व ${cattleList.length} जनावरांची नोंदणी करा`, currentLang)}</span>
            </button>
          </div>
        </div>

      </form>

    </div>
  );
};
