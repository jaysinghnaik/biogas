import React, { useState } from 'react';
import { 
  Stethoscope, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Phone, 
  ChevronRight, 
  Filter, 
  FileText, 
  Check, 
  ShieldAlert, 
  ArrowLeft,
  Calendar
} from 'lucide-react';
import { 
  VeterinaryFlag, 
  Animal, 
  Household, 
  Village, 
  AnimalObservation, 
  SupportedLanguage 
} from '../types';
import { getTranslation } from '../services/translations';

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
  observations,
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
          <span>{getTranslation(currentLang, 'back')} to Overview</span>
        </button>

        <div className="flex items-center space-x-2">
          <span className="text-xs bg-amber-100 text-amber-900 px-3 py-1 rounded-full font-bold border border-amber-300">
            Veterinary Decision Support Portal
          </span>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-amber-800 to-emerald-950 text-white rounded-2xl p-6 shadow-sm border border-amber-700/60">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-amber-400 text-slate-950 text-xs px-2 py-0.5 rounded font-extrabold uppercase">
                Clinical Referral Queue
              </span>
              <span className="text-amber-200 text-xs">
                Nagpur District Veterinary Department
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1 text-white">
              Flagged Animal Clinical Review
            </h1>
            <p className="text-xs sm:text-sm text-amber-100 mt-1 max-w-2xl">
              Strict protocol: System flags animals showing significant production drops or health distress. Registered Livestock Development Officers (LDOs) provide clinical diagnosis and treatment plans.
            </p>
          </div>

          <div className="bg-amber-950/60 p-3.5 rounded-xl border border-amber-700 text-xs flex space-x-4">
            <div>
              <span className="text-amber-300 block">Open Flags</span>
              <span className="text-2xl font-extrabold text-white">
                {vetFlags.filter(f => f.status === 'OPEN').length}
              </span>
            </div>
            <div className="h-8 w-px bg-amber-700" />
            <div>
              <span className="text-amber-300 block">Under Treatment</span>
              <span className="text-2xl font-extrabold text-white">
                {vetFlags.filter(f => f.status === 'UNDER_TREATMENT').length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex space-x-1 sm:space-x-2">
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
              {tab === 'OPEN' ? '🔴 Open Referral Cases' : tab === 'UNDER_TREATMENT' ? '🟡 Under Care' : tab === 'RESOLVED' ? '🟢 Resolved' : 'All Cases'}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Showing {filteredFlags.length} cases
        </span>
      </div>

      {/* Flagged Cases List */}
      <div className="space-y-3">
        {filteredFlags.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 mb-2" />
            <h3 className="font-bold text-slate-800 text-base">No flagged cases in this status.</h3>
            <p className="text-xs text-slate-500 mt-1">All animals in the selected villages are tracking within standard expected ranges.</p>
          </div>
        ) : (
          filteredFlags.map(flag => {
            const animal = animals.find(a => a.id === flag.animalId);
            const household = households.find(h => h.id === flag.householdId);
            const village = villages.find(v => v.id === flag.villageId);
            const obs = observations.find(o => o.id === flag.observationId);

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
                        {flag.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-red-800 font-bold mt-1">
                      ⚠️ Trigger: {flag.flagReason}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                      <span>Household: <strong className="text-slate-800">{household?.headName}</strong></span>
                      <span>Village: <strong className="text-slate-800">{village?.name}</strong></span>
                      <span>Contact: <strong className="text-slate-800">{household?.contactNumber}</strong></span>
                      <span>Date Flagged: <strong className="text-slate-800">{flag.flaggedDate.slice(0, 10)}</strong></span>
                    </div>

                    {flag.veterinarianNotes && (
                      <div className="mt-2 text-xs bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-amber-950">
                        <strong>LDO Notes ({flag.reviewedBy || 'Veterinarian'}):</strong> {flag.veterinarianNotes}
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
                    <span>LDO Review & Care</span>
                  </button>

                  <button
                    onClick={() => onSelectAnimal(flag.animalId)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl font-semibold text-xs border border-slate-300 transition"
                  >
                    View History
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
                  Veterinary Officer Action Plan
                </span>
                <h2 className="text-lg font-bold mt-1 text-white">
                  Case Review: {selectedFlag.animalId}
                </h2>
              </div>
              <button
                onClick={() => setSelectedFlag(null)}
                className="text-amber-200 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="bg-red-50 p-3 rounded-xl border border-red-200 text-xs text-red-900">
                <strong>Flag Reason:</strong> {selectedFlag.flagReason}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Case Status:
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="OPEN">🔴 Open (Awaiting Clinical Exam)</option>
                  <option value="UNDER_TREATMENT">🟡 Under Treatment / Husbandry Correction</option>
                  <option value="RESOLVED">🟢 Resolved (Normal Baseline Restored)</option>
                  <option value="DISMISSED">⚪ Dismissed / False Alarm</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Recommended Action / Treatment Category:
                </label>
                <select
                  value={treatmentCategory}
                  onChange={(e) => setTreatmentCategory(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                >
                  <option value="Veterinary Clinical Examination Required">Veterinary Clinical Examination Required</option>
                  <option value="Mastitis Screening & Teat Dip Protocol">Mastitis Screening & Teat Dip Protocol</option>
                  <option value="Deworming & Ectoparasite Spray">Deworming & Ectoparasite Spray</option>
                  <option value="Nutritional Correction (Mineral Mix & Ration Balancer)">Nutritional Correction (Mineral Mix & Ration Balancer)</option>
                  <option value="Electrolyte & Heat Stress Mitigation">Electrolyte & Heat Stress Mitigation</option>
                  <option value="Post-Calving Monitoring">Post-Calving Monitoring</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Veterinarian Notes & Instructions for Field Worker:
                </label>
                <textarea
                  rows={4}
                  placeholder="Enter clinical examination observations, prescribed husbandry changes, or follow-up schedule..."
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
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSaveReview}
                  className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2 rounded-xl font-bold text-xs shadow"
                >
                  Save & Update Case
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
