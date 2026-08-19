import React from 'react';
import { 
  ArrowLeft, 
  PlusCircle, 
  Phone, 
  MapPin, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  Droplet, 
  QrCode, 
  Activity,
  FileText,
  Calendar,
  Sparkles
} from 'lucide-react';
import { 
  Household, 
  Animal, 
  AnimalObservation, 
  VeterinaryFlag, 
  SupportedLanguage,
  Village
} from '../types';
import { getTranslation } from '../services/translations';

interface HouseholdDetailProps {
  household: Household;
  village?: Village;
  animals: Animal[];
  observations: AnimalObservation[];
  vetFlags: VeterinaryFlag[];
  currentLang: SupportedLanguage;
  onBack: () => void;
  onSelectAnimal: (animalId: string) => void;
  onAddAnimal: (householdId: string) => void;
  onRecordObservation: (animal: Animal) => void;
  onShowQR: (id: string, title: string, subtitle: string) => void;
}

export const HouseholdDetail: React.FC<HouseholdDetailProps> = ({
  household,
  village,
  animals,
  observations,
  vetFlags,
  currentLang,
  onBack,
  onSelectAnimal,
  onAddAnimal,
  onRecordObservation,
  onShowQR
}) => {
  const hhAnimals = animals.filter(a => a.householdId === household.id);
  const femaleAnimals = hhAnimals.filter(a => a.sex === 'Female');
  const maleAnimals = hhAnimals.filter(a => a.sex === 'Male');
  const lactatingAnimals = hhAnimals.filter(a => 
    a.sex === 'Female' && (a.lactationStatus === 'Lactating' || a.lactationStatus === 'Pregnant & Lactating')
  );

  // Latest observations for household's animals
  const latestObsByAnimal: Record<string, AnimalObservation> = {};
  observations.forEach(obs => {
    if (hhAnimals.some(a => a.id === obs.animalId)) {
      if (!latestObsByAnimal[obs.animalId] || new Date(obs.date) > new Date(latestObsByAnimal[obs.animalId].date)) {
        latestObsByAnimal[obs.animalId] = obs;
      }
    }
  });

  let totalMilkL = 0;
  let milkReportingCount = 0;
  let totalDungKg = 0;
  let belowExpectedCount = 0;
  let flaggedCount = 0;

  hhAnimals.forEach(animal => {
    const obs = latestObsByAnimal[animal.id];
    if (obs) {
      if (obs.milk && obs.milk.totalYieldL > 0) {
        totalMilkL += obs.milk.totalYieldL;
        milkReportingCount++;
      }
      if (obs.dung && obs.dung.estimatedDungKg > 0) {
        totalDungKg += obs.dung.estimatedDungKg;
      }
      if (obs.prediction.milkStatus === 'BELOW_EXPECTED') {
        belowExpectedCount++;
      }
      if (obs.prediction.riskLevel === 'RED' || obs.prediction.riskLevel === 'YELLOW') {
        flaggedCount++;
      }
    } else {
      totalDungKg += animal.species === 'Buffalo' ? 19 : 14;
    }
  });

  const avgMilk = milkReportingCount > 0 ? (totalMilkL / milkReportingCount).toFixed(1) : (lactatingAnimals.length > 0 ? '6.8' : '0.0');

  return (
    <div className="space-y-6 pb-12">
      
      {/* Back button & Title */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-slate-600 hover:text-emerald-800 text-sm font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{getTranslation(currentLang, 'back')} to {village?.name || 'Villages'}</span>
        </button>

        <button
          onClick={() => onShowQR(household.id, household.headName, `Village: ${village?.name || 'Vidarbha'}`)}
          className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-3 py-1.5 rounded-lg font-medium border border-slate-300 transition"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Household QR</span>
        </button>
      </div>

      {/* Household Profile Card */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold border border-emerald-300">
                {household.id}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {village?.name} Village ({village?.taluka})
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
              {household.headName}
            </h1>
            <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-600 mt-2">
              <span className="flex items-center space-x-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-medium">{household.contactNumber}</span>
              </span>
              <span className="flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{household.address}</span>
              </span>
              <span className="flex items-center space-x-1">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>Household Size: {household.householdSize}</span>
              </span>
              {household.shgGroup && (
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-medium text-xs">
                  SHG: {household.shgGroup}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => onAddAnimal(household.id)}
            className="flex items-center space-x-2 bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow transition shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{getTranslation(currentLang, 'newAnimal')}</span>
          </button>
        </div>
      </div>

      {/* Household Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium block">Total Livestock</span>
          <span className="text-xl font-extrabold text-slate-900 mt-1 block">
            {hhAnimals.length} Animals
          </span>
          <span className="text-xs text-slate-500 mt-0.5 block">
            {femaleAnimals.length} Female • {maleAnimals.length} Male
          </span>
        </div>

        <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium block">Lactating Cows/Buffalo</span>
          <span className="text-xl font-extrabold text-slate-900 mt-1 block">
            {lactatingAnimals.length} Lactating
          </span>
          <span className="text-xs text-emerald-700 font-medium mt-0.5 block">
            Avg: {avgMilk} L/day
          </span>
        </div>

        <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium block">Est. Dung Collection</span>
          <span className="text-xl font-extrabold text-slate-900 mt-1 block">
            {Math.round(totalDungKg)} kg/day
          </span>
          <span className="text-xs text-slate-500 mt-0.5 block">
            Organic manure / biogas
          </span>
        </div>

        <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium block">Health Status</span>
          <div className="mt-1 flex items-center space-x-1.5">
            {flaggedCount > 0 ? (
              <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                ⚠️ {flaggedCount} need attention
              </span>
            ) : (
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                ✅ All healthy
              </span>
            )}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            {belowExpectedCount} below expected
          </span>
        </div>
      </div>

      {/* Livestock Animals List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <h2 className="font-bold text-slate-800 text-base">
            {getTranslation(currentLang, 'animalsInHousehold')} ({hhAnimals.length})
          </h2>
          <button
            onClick={() => onAddAnimal(household.id)}
            className="text-xs text-emerald-700 hover:text-emerald-900 font-bold"
          >
            + Register Another Animal
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {hhAnimals.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Activity className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-sm">No animals registered in this household yet.</p>
              <button
                onClick={() => onAddAnimal(household.id)}
                className="mt-3 bg-emerald-700 text-white text-xs px-4 py-2 rounded-lg font-bold"
              >
                + Register First Animal
              </button>
            </div>
          ) : (
            hhAnimals.map(animal => {
              const latestObs = latestObsByAnimal[animal.id];
              const isFlagged = vetFlags.some(f => f.animalId === animal.id && f.status === 'OPEN');
              const isFemale = animal.sex === 'Female';
              const isLactating = isFemale && (animal.lactationStatus === 'Lactating' || animal.lactationStatus === 'Pregnant & Lactating');

              return (
                <div 
                  key={animal.id}
                  className="p-4 sm:p-5 hover:bg-slate-50/80 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* Left info */}
                  <div className="flex items-start space-x-3.5">
                    <div className="w-12 h-12 rounded-xl bg-amber-100/70 border border-amber-300 text-amber-900 flex items-center justify-center font-bold text-xl shrink-0">
                      {animal.species === 'Buffalo' ? '🐃' : animal.sex === 'Male' ? '🐂' : '🐄'}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-slate-900 text-base">
                          {animal.nickname ? `${animal.nickname} (${animal.breed})` : `${animal.species} - ${animal.breed}`}
                        </span>
                        <span className="font-mono text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-semibold border border-slate-200">
                          {animal.id}
                        </span>
                        {animal.tagNumber && (
                          <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                            Tag: {animal.tagNumber}
                          </span>
                        )}
                        {/* Risk level badge */}
                        {latestObs ? (
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                            latestObs.prediction.riskLevel === 'RED'
                              ? 'bg-red-100 text-red-800 border-red-300'
                              : latestObs.prediction.riskLevel === 'YELLOW'
                              ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
                              : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          }`}>
                            {latestObs.prediction.riskLevel === 'RED' ? '🔴 Vet Referral' : latestObs.prediction.riskLevel === 'YELLOW' ? '🟡 Monitoring' : '🟢 Normal'}
                          </span>
                        ) : (
                          <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                            No visits yet
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1.5">
                        <span>Sex: <strong className="text-slate-700">{animal.sex}</strong></span>
                        <span>Age: <strong className="text-slate-700">{animal.ageYears}y {animal.ageMonths}m</strong></span>
                        {isFemale && (
                          <>
                            <span>Status: <strong className="text-slate-700">{animal.lactationStatus || 'Dry'}</strong></span>
                            {animal.daysSinceCalving && (
                              <span>DIM: <strong className="text-slate-700">{animal.daysSinceCalving} days</strong></span>
                            )}
                          </>
                        )}
                        {animal.sex === 'Male' && (
                          <span>Type: <strong className="text-slate-700">{animal.workType || 'General'}</strong></span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Production snapshot */}
                  <div className="flex items-center space-x-6 text-xs bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
                    {isLactating ? (
                      <div>
                        <span className="text-slate-400 block font-medium">Observed Milk</span>
                        <div className="font-bold text-slate-800 text-sm">
                          {latestObs?.milk?.totalYieldL ? `${latestObs.milk.totalYieldL} L/day` : 'Not recorded'}
                        </div>
                        {latestObs && (
                          <span className={`text-[11px] font-semibold ${
                            latestObs.prediction.milkStatus === 'BELOW_EXPECTED'
                              ? 'text-amber-600'
                              : 'text-emerald-700'
                          }`}>
                            Exp: {latestObs.prediction.expectedMilkMinL}–{latestObs.prediction.expectedMilkMaxL} L
                          </span>
                        )}
                      </div>
                    ) : (
                      <div>
                        <span className="text-slate-400 block font-medium">Status</span>
                        <div className="font-bold text-slate-800 text-sm">
                          {animal.sex === 'Male' ? 'Working Bull' : (animal.lactationStatus || 'Dry Animal')}
                        </div>
                      </div>
                    )}

                    <div className="h-8 w-px bg-slate-200" />

                    <div>
                      <span className="text-slate-400 block font-medium">Est. Dung</span>
                      <div className="font-bold text-slate-800 text-sm">
                        {latestObs?.dung?.estimatedDungKg ? `${latestObs.dung.estimatedDungKg} kg/day` : `${animal.species === 'Buffalo' ? '19' : '14'} kg/day`}
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {latestObs ? `Consistency: ${latestObs.dung.consistencyScore}/5` : 'Baseline'}
                      </span>
                    </div>
                  </div>

                  {/* Right actions */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onRecordObservation(animal)}
                      className="flex-1 sm:flex-initial bg-amber-500 hover:bg-amber-400 text-emerald-950 px-3.5 py-2 rounded-lg font-bold text-xs shadow transition flex items-center justify-center space-x-1"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>{getTranslation(currentLang, 'addObservation')}</span>
                    </button>

                    <button
                      onClick={() => onSelectAnimal(animal.id)}
                      className="bg-emerald-700 hover:bg-emerald-600 text-white px-3.5 py-2 rounded-lg font-semibold text-xs transition"
                    >
                      View Profile & Trends
                    </button>

                    <button
                      onClick={() => onShowQR(animal.id, `${animal.nickname || animal.breed} (${animal.species})`, `Household: ${household.headName}`)}
                      className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300"
                      title="Show Animal QR"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
};
