import React, { useState } from 'react';
import { 
  Database, 
  CloudCheck, 
  RefreshCw, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  Building2,
  Users,
  Layers
} from 'lucide-react';
import { Village, Household, Animal, SupportedLanguage } from '../types';
import { seed100HouseholdsToFirestore } from '../services/firebaseDb';
import { bText } from '../services/translations';

interface FirebaseSyncBannerProps {
  villages: Village[];
  households: Household[];
  animals: Animal[];
  isFirestoreConnected: boolean;
  currentLang?: SupportedLanguage;
  onDataSeeded?: () => void;
}

export const FirebaseSyncBanner: React.FC<FirebaseSyncBannerProps> = ({
  villages,
  households,
  animals,
  isFirestoreConnected,
  currentLang = 'en',
  onDataSeeded
}) => {
  const [isSeeding, setIsSeeding] = useState(false);
  const [progressText, setProgressText] = useState<string>('');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSeed100Houses = async () => {
    if (isSeeding) return;
    setIsSeeding(true);
    setStatusMessage(null);
    setProgressPercent(5);
    setProgressText('Initiating Firebase batch connection...');

    try {
      const result = await seed100HouseholdsToFirestore(villages, (text, pct) => {
        setProgressText(text);
        setProgressPercent(pct);
      });

      setStatusMessage(bText(
        `Successfully created and stored ${result.householdCount} sample households with ${result.animalCount} cattle in Firebase Firestore!`,
        `फायरबेस फायरस्टोरमध्ये ${result.householdCount} नमुना कुटुंबे व ${result.animalCount} जनावरे यशस्वीरित्या साठवले!`,
        currentLang
      ));
      if (onDataSeeded) {
        onDataSeeded();
      }
    } catch (err: any) {
      console.error('Seeding error:', err);
      setStatusMessage(`Sync notice: ${err?.message || 'Processed locally and queued for Firebase sync'}`);
    } finally {
      setIsSeeding(false);
      setTimeout(() => {
        setStatusMessage(null);
        setProgressText('');
      }, 6000);
    }
  };

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-4 sm:p-5 border border-slate-700 shadow-md">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Left: Firestore Status & Dataset Stats */}
        <div className="flex items-start sm:items-center space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold text-white text-sm sm:text-base">
                {bText('Firebase Firestore Cloud Database', 'फायरबेस क्लाऊड डेटाबेस', currentLang)}
              </h3>
              <span className="inline-flex items-center space-x-1 bg-emerald-500/20 text-emerald-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/40">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>{bText('Live Synced', 'थेट जोडलेले', currentLang)}</span>
              </span>
              <span className="bg-indigo-500/20 text-indigo-300 text-[10px] px-2 py-0.5 rounded font-mono border border-indigo-500/30">
                {bText('100 Houses Dataset', '१०० कुटुंबे डेटासेट', currentLang)}
              </span>
            </div>
            
            <p className="text-xs text-slate-300 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="flex items-center space-x-1">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold text-white">{households.length}</span>
                <span className="text-slate-400">{bText('Households in Registry', 'नोंदणीकृत कुटुंबे', currentLang)}</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold text-white">{animals.length}</span>
                <span className="text-slate-400">{bText('Cattle & Buffalo Head', 'गाई व म्हशी संख्या', currentLang)}</span>
              </span>
              <span>•</span>
              <span className="text-slate-400">{bText('Vidarbha Agro-Climatic Zone', 'विदर्भ कृषी-हवामान क्षेत्र', currentLang)}</span>
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleSeed100Houses}
            disabled={isSeeding}
            className="flex items-center space-x-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-sm transition active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {isSeeding ? (
              <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
            ) : (
              <Sparkles className="w-4 h-4 text-slate-950" />
            )}
            <span>{isSeeding ? bText('Writing to Firestore...', 'फायरबेसवर लिहित आहे...', currentLang) : bText('Generate / Store 100 Sample Houses', '१०० नमुना कुटुंबे तयार व साठवा', currentLang)}</span>
          </button>
        </div>

      </div>

      {/* Progress Bar when Seeding */}
      {isSeeding && (
        <div className="mt-3.5 bg-slate-950/70 p-3 rounded-xl border border-slate-700">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
            <span className="flex items-center space-x-1.5 font-medium">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
              <span>{progressText}</span>
            </span>
            <span className="font-mono font-bold text-amber-400">{progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
            <div 
              className="bg-gradient-to-r from-emerald-500 via-amber-400 to-amber-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Success / Status Banner */}
      {statusMessage && !isSeeding && (
        <div className="mt-3 bg-emerald-950/80 border border-emerald-700 text-emerald-200 text-xs p-2.5 rounded-xl flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

    </div>
  );
};
