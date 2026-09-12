import React, { useState } from 'react';
import { 
  Stethoscope, 
  CheckCircle2, 
  ArrowLeft,
  ShieldAlert
} from 'lucide-react';
import { 
  VeterinaryFlag, 
  Animal, 
  Household, 
  Village, 
  AnimalObservation, 
  SupportedLanguage 
} from '../types';
import { bText } from '../services/translations';

interface VeterinaryExpertPortalProps {
  vetFlags: VeterinaryFlag[];
  animals: Animal[];
  households: Household[];
  villages: Village[];
  observations: AnimalObservation[];
  currentLang: SupportedLanguage;
  onUpdateFlag: (flagId: string, updates: Partial<VeterinaryFlag>) => void;
  onSelectAnimal: (animalId: string) => void;
  onBack: () => void;
}

export const VeterinaryExpertPortal: React.FC<VeterinaryExpertPortalProps> = ({
  vetFlags,
  animals,
  households,
  villages,
  currentLang,
  onUpdateFlag,
  onSelectAnimal,
  onBack
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'UNDER_TREATMENT' | 'RESOLVED'>('OPEN');
  const [selectedFlag, setSelectedFlag] = useState<VeterinaryFlag | null>(null);
  const [vetNotes, setVetNotes] = useState('');
  const [treatmentCategory, setTreatmentCategory] = useState('Veterinary Clinical Examination Required');
  const [newStatus, setNewStatus] = useState<VeterinaryFlag['status']>('UNDER_TREATMENT');

  const filteredFlags = vetFlags.filter(f => {
    if (statusFilter === 'ALL') return true;
    return f.status === statusFilter;
  });

  const handleOpenReview = (flag: VeterinaryFlag) => {
    setSelectedFlag(flag);
    setVetNotes(flag.veterinarianNotes || '');
    setTreatmentCategory(flag.recommendedTreatmentCategory || 'Veterinary Clinical Examination Required');
    setNewStatus(flag.status);
  };

  const handleSaveReview = () => {
    if (!selectedFlag) return;
    onUpdateFlag(selectedFlag.id, {
      status: newStatus,
      veterinarianNotes: vetNotes,
      recommendedTreatmentCategory: treatmentCategory,
      reviewedBy: 'Dr. Deshmukh (LDO Katol)',
      reviewedAt: new Date().toISOString()
    });
    setSelectedFlag(null);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-slate-600 hover:text-emerald-800 text-sm font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{bText('Back to Overview', 'मुख्य पृष्ठावर परत जा', currentLang)}</span>
        </button>

        <div className="flex items-center space-x-2">
          <span className="text-xs bg-amber-100 text-amber-900 px-3 py-1 rounded-full font-bold border border-amber-300">
            {bText('Veterinary Decision Support Portal', 'पशुवैद्यकीय निर्णय सहाय्य पोर्टल', currentLang)}
          </span>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-amber-800 to-emerald-950 text-white rounded-2xl p-6 shadow-sm border border-amber-700/60">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-amber-400 text-slate-950 text-xs px-2 py-0.5 rounded font-extrabold uppercase">
                {bText('Clinical Referral Queue', 'वैद्यकीय तपासणी रांग', currentLang)}
              </span>
              <span className="text-amber-200 text-xs">
                {bText('Nagpur District Veterinary Department', 'नागपूर जिल्हा पशुसंवर्धन विभाग', currentLang)}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1 text-white">
              {bText('Flagged Animal Clinical Review', 'तपासणीसाठी नोंदवलेली आजारी जनावरे', currentLang)}
            </h1>
            <p className="text-xs sm:text-sm text-amber-100 mt-1 max-w-2xl leading-relaxed">
              {bText(
                'Strict protocol: System flags animals showing significant production drops or health distress. Registered Livestock Development Officers (LDOs) provide clinical diagnosis and treatment plans.',
                'कडक नियमावली: दूध घट किंवा आरोग्याची तक्रार असणारी जनावरे आपोआप नोंदवली जातात. नोंदणीकृत पशुधन विकास अधिकारी (LDO) निदान व उपचार योजना देतात.',
                currentLang
              )}
            </p>
          </div>

          <div className="bg-amber-950/60 p-3.5 rounded-xl border border-amber-700 text-xs flex space-x-4">
            <div>
              <span className="text-amber-300 block">{bText('Open Flags', 'प्रलंबित केसेस', currentLang)}</span>
              <span className="text-2xl font-extrabold text-white">
                {vetFlags.filter(f => f.status === 'OPEN').length}
              </span>
            </div>
            <div className="h-8 w-px bg-amber-700" />
            <div>
              <span className="text-amber-300 block">{bText('Under Treatment', 'उपचार सुरू', currentLang)}</span>
              <span className="text-2xl font-extrabold text-white">
                {vetFlags.filter(f => f.status === 'UNDER_TREATMENT').length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap gap-1 sm:gap-2">
          {(['OPEN', 'UNDER_TREATMENT', 'RESOLVED', 'ALL'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                statusFilter === tab
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab === 'OPEN' 
                ? bText('🔴 Open Referral Cases', '🔴 प्रलंबित तपासणी केसेस', currentLang) 
                : tab === 'UNDER_TREATMENT' 
                ? bText('🟡 Under Care', '🟡 उपचार सुरू', currentLang) 
                : tab === 'RESOLVED' 
                ? bText('🟢 Resolved', '🟢 बरे झालेले', currentLang) 
                : bText('All Cases', 'सर्व केसेस', currentLang)}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 font-medium">
          {bText(`Showing ${filteredFlags.length} cases`, `${filteredFlags.length} केसेस दाखवत आहे`, currentLang)}
        </span>
      </div>

      {/* Flagged Cases List */}
      <div className="space-y-3">
        {filteredFlags.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 mb-2" />
            <h3 className="font-bold text-slate-800 text-base">
              {bText('No flagged cases in this status.', 'या स्थितीत कोणतीही प्रलंबित केस नाही.', currentLang)}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {bText(
                'All animals in the selected villages are tracking within standard expected ranges.',
                'निवडलेल्या गावांमधील सर्व जनावरांचे आरोग्य व दूध उत्पादन समाधानकारक पातळीवर आहे.',
                currentLang
              )}
            </p>
          </div>
        ) : (
          filteredFlags.map(flag => {
            const animal = animals.find(a => a.id === flag.animalId);
            const household = households.find(h => h.id === flag.householdId);
            const village = villages.find(v => v.id === flag.villageId);

            return (
              <div
                key={flag.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:border-amber-400 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start space-x-3.5">
                  <div className="w-12 h-12 rounded-xl bg-red-100 text-red-700 flex items-center justify-center font-bold text-xl shrink-0 border border-red-200">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-base">
                        {animal?.nickname ? `${animal.nickname} (${animal.breed})` : `${animal?.species} • ${animal?.breed}`}
                      </span>
                      <span className="font-mono text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold border border-slate-200">
                        {flag.animalId}
                      </span>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        flag.status === 'OPEN'
                          ? 'bg-red-100 text-red-800 border border-red-300'
                          : flag.status === 'UNDER_TREATMENT'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      }`}>
                        {flag.status === 'OPEN' 
                          ? bText('OPEN', 'प्रलंबित', currentLang)
                          : flag.status === 'UNDER_TREATMENT'
                          ? bText('UNDER TREATMENT', 'उपचार सुरू', currentLang)
                          : bText('RESOLVED', 'पूर्ण', currentLang)}
                      </span>
                    </div>

                    <p className="text-xs text-red-800 font-bold mt-1">
                      ⚠️ {bText('Trigger Reason:', 'तपासणी कारण:', currentLang)} {flag.flagReason}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                      <span>{bText('Household:', 'कुटुंब:', currentLang)} <strong className="text-slate-800">{household?.headName}</strong></span>
                      <span>{bText('Village:', 'गाव:', currentLang)} <strong className="text-slate-800">{village?.name}</strong></span>
                      <span>{bText('Contact:', 'संपर्क:', currentLang)} <strong className="text-slate-800">{household?.contactNumber}</strong></span>
                      <span>{bText('Date Flagged:', 'नोंद तारीख:', currentLang)} <strong className="text-slate-800">{flag.flaggedDate.slice(0, 10)}</strong></span>
                    </div>

                    {flag.veterinarianNotes && (
                      <div className="mt-2 text-xs bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-amber-950">
                        <strong>{bText('LDO Notes', 'पशुवैद्यकीय शेरा', currentLang)} ({flag.reviewedBy || 'Veterinarian'}):</strong> {flag.veterinarianNotes}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => handleOpenReview(flag)}
                    className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl font-bold text-xs shadow transition flex items-center space-x-1.5"
                  >
                    <Stethoscope className="w-4 h-4" />
                    <span>{bText('LDO Review & Care', 'LDO तपासणी व उपचार', currentLang)}</span>
                  </button>

                  <button
                    onClick={() => onSelectAnimal(flag.animalId)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl font-semibold text-xs border border-slate-300 transition"
                  >
                    {bText('View History', 'इतिहास पहा', currentLang)}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Review Modal */}
      {selectedFlag && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-amber-900 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <span className="text-xs bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded uppercase">
                  {bText('Veterinary Officer Action Plan', 'पशुवैद्यकीय अधिकारी कार्ययोजना', currentLang)}
                </span>
                <h2 className="text-lg font-bold mt-1 text-white">
                  {bText('Case Review:', 'केस पुनरावलोकन:', currentLang)} {selectedFlag.animalId}
                </h2>
              </div>
              <button
                onClick={() => setSelectedFlag(null)}
                className="text-amber-200 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="bg-red-50 p-3 rounded-xl border border-red-200 text-xs text-red-900">
                <strong>{bText('Flag Reason:', 'तपासणी कारण:', currentLang)}</strong> {selectedFlag.flagReason}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {bText('Case Status:', 'केस स्थिती:', currentLang)}
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="OPEN">{bText('🔴 Open (Awaiting Clinical Exam)', '🔴 प्रलंबित (तपासणी बाकी)', currentLang)}</option>
                  <option value="UNDER_TREATMENT">{bText('🟡 Under Treatment / Husbandry Correction', '🟡 उपचार सुरू / व्यवस्थापन सुधारणा', currentLang)}</option>
                  <option value="RESOLVED">{bText('🟢 Resolved (Normal Baseline Restored)', '🟢 बरे झाले (सामान्य उत्पादन पुनर्संचयित)', currentLang)}</option>
                  <option value="DISMISSED">{bText('⚪ Dismissed / False Alarm', '⚪ रद्द / चुकीची नोंद', currentLang)}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {bText('Recommended Action / Treatment Category:', 'शिफारस केलेली उपचार श्रेणी:', currentLang)}
                </label>
                <select
                  value={treatmentCategory}
                  onChange={(e) => setTreatmentCategory(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Veterinary Clinical Examination Required">{bText('Veterinary Clinical Examination Required', 'पशुवैद्यकीय प्रत्यक्ष तपासणी आवश्यक', currentLang)}</option>
                  <option value="Mastitis Screening & Teat Dip Protocol">{bText('Mastitis Screening & Teat Dip Protocol', 'स्तनदाह (मॅस्टायटिस) तपासणी व टीट डिप उपाय', currentLang)}</option>
                  <option value="Deworming & Ectoparasite Spray">{bText('Deworming & Ectoparasite Spray', 'जंतनिर्मूलन व गोचीड फवारणी', currentLang)}</option>
                  <option value="Nutritional Correction (Mineral Mix & Ration Balancer)">{bText('Nutritional Correction (Mineral Mix & Ration Balancer)', 'पोषण सुधारणा (खनिज मिश्रण व संतुलित आहार)', currentLang)}</option>
                  <option value="Electrolyte & Heat Stress Mitigation">{bText('Electrolyte & Heat Stress Mitigation', 'इलेक्ट्रोलाइट व उन्हाळी ताण निवारण', currentLang)}</option>
                  <option value="Post-Calving Monitoring">{bText('Post-Calving Monitoring', 'व्यायल्यानंतरची विशेष देखरेख', currentLang)}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {bText('Veterinarian Notes & Instructions for Field Worker:', 'पशुवैद्यकीय शेरा व क्षेत्रीय कर्मचाऱ्यांना सूचना:', currentLang)}
                </label>
                <textarea
                  rows={4}
                  placeholder={bText('Enter clinical examination observations, prescribed husbandry changes, or follow-up schedule...', 'तपासणी निरीक्षणे, औषधोपचार किंवा आहारातील बदल येथे लिहा...', currentLang)}
                  value={vetNotes}
                  onChange={(e) => setVetNotes(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedFlag(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  {bText('Cancel', 'रद्द करा', currentLang)}
                </button>

                <button
                  type="button"
                  onClick={handleSaveReview}
                  className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2 rounded-xl font-bold text-xs shadow"
                >
                  {bText('Save & Update Case', 'जतन करा व केस अद्ययावत करा', currentLang)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
