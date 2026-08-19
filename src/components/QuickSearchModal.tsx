import React, { useState } from 'react';
import { Search, X, Home, ArrowRight, Activity, AlertTriangle } from 'lucide-react';
import { Household, Animal, Village, VeterinaryFlag, SupportedLanguage } from '../types';

interface QuickSearchModalProps {
  households: Household[];
  animals: Animal[];
  villages: Village[];
  vetFlags: VeterinaryFlag[];
  currentLang: SupportedLanguage;
  onClose: () => void;
  onSelectHousehold: (hhId: string) => void;
  onSelectAnimal: (animalId: string) => void;
}

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  households,
  animals,
  villages,
  vetFlags,
  currentLang,
  onClose,
  onSelectHousehold,
  onSelectAnimal
}) => {
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();

  const matchedHouseholds = trimmed
    ? households.filter(h => 
        h.id.toLowerCase().includes(trimmed) ||
        h.headName.toLowerCase().includes(trimmed) ||
        h.contactNumber.includes(trimmed) ||
        h.address.toLowerCase().includes(trimmed)
      )
    : [];

  const matchedAnimals = trimmed
    ? animals.filter(a => 
        a.id.toLowerCase().includes(trimmed) ||
        (a.nickname && a.nickname.toLowerCase().includes(trimmed)) ||
        (a.tagNumber && a.tagNumber.toLowerCase().includes(trimmed)) ||
        a.breed.toLowerCase().includes(trimmed) ||
        a.species.toLowerCase().includes(trimmed)
      )
    : [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 pt-16">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-200 flex items-center space-x-3 bg-slate-50">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search by Household ID, Animal ID, Ear Tag, Farmer Name, Breed..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full text-sm bg-transparent border-none focus:outline-none text-slate-900 placeholder:text-slate-400 font-medium"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 px-2.5 py-1 rounded font-semibold"
          >
            ESC
          </button>
        </div>

        {/* Results Area */}
        <div className="p-4 overflow-y-auto divide-y divide-slate-100">
          {!trimmed ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              <Search className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p>Type an ID (e.g. &quot;HH-00024&quot; or &quot;COW-HH00024-01&quot;) or Farmer name to search.</p>
            </div>
          ) : matchedHouseholds.length === 0 && matchedAnimals.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              No matching households or livestock records found for &quot;{query}&quot;.
            </div>
          ) : (
            <>
              {/* Households */}
              {matchedHouseholds.length > 0 && (
                <div className="pb-3">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Households ({matchedHouseholds.length})
                  </span>
                  <div className="space-y-1.5">
                    {matchedHouseholds.map(hh => (
                      <div
                        key={hh.id}
                        onClick={() => {
                          onSelectHousehold(hh.id);
                          onClose();
                        }}
                        className="p-2.5 hover:bg-emerald-50 rounded-xl cursor-pointer flex items-center justify-between transition"
                      >
                        <div className="flex items-center space-x-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                            HH
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-bold text-slate-900 text-xs">{hh.headName}</span>
                              <span className="font-mono text-[11px] bg-slate-100 px-1.5 rounded">{hh.id}</span>
                            </div>
                            <span className="text-[11px] text-slate-500">{hh.address} • {hh.contactNumber}</span>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Animals */}
              {matchedAnimals.length > 0 && (
                <div className="pt-3">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Livestock Animals ({matchedAnimals.length})
                  </span>
                  <div className="space-y-1.5">
                    {matchedAnimals.map(a => {
                      const isFlagged = vetFlags.some(f => f.animalId === a.id && f.status === 'OPEN');
                      return (
                        <div
                          key={a.id}
                          onClick={() => {
                            onSelectAnimal(a.id);
                            onClose();
                          }}
                          className="p-2.5 hover:bg-amber-50 rounded-xl cursor-pointer flex items-center justify-between transition"
                        >
                          <div className="flex items-center space-x-2.5">
                            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center text-sm">
                              {a.species === 'Buffalo' ? '🐃' : a.sex === 'Male' ? '🐂' : '🐄'}
                            </div>
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-slate-900 text-xs">
                                  {a.nickname ? `${a.nickname} (${a.breed})` : `${a.species} • ${a.breed}`}
                                </span>
                                <span className="font-mono text-[11px] bg-slate-100 px-1.5 rounded font-bold">{a.id}</span>
                                {isFlagged && (
                                  <span className="text-[10px] bg-red-100 text-red-800 font-bold px-1.5 rounded">
                                    Flagged
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-500">
                                {a.sex} • {a.ageYears}y {a.ageMonths}m • Household: {a.householdId}
                              </span>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
};
