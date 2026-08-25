import React, { useState } from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  Search, 
  Menu,
  Plus
} from 'lucide-react';
import { UserRole, SupportedLanguage, Village } from '../types';

interface NavbarProps {
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
  currentLang: SupportedLanguage;
  setLang: (lang: SupportedLanguage) => void;
  villages: Village[];
  selectedVillageId: string;
  setSelectedVillageId: (id: string) => void;
  onOpenSearch: () => void;
  onOpenNewHousehold: () => void;
  pendingSyncCount: number;
  onToggleMobileSidebar?: () => void;
  onOpenLoginModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  setRole,
  currentLang,
  setLang,
  villages,
  selectedVillageId,
  setSelectedVillageId,
  onOpenSearch,
  onOpenNewHousehold,
  pendingSyncCount,
  onToggleMobileSidebar,
  onOpenLoginModal
}) => {
  const [hasInteractedWithMenu, setHasInteractedWithMenu] = useState<boolean>(false);

  const handleMobileMenuClick = () => {
    setHasInteractedWithMenu(true);
    onToggleMobileSidebar?.();
  };

  return (
    <header className="bg-slate-900 text-white shadow-xs sticky top-0 z-30 border-b border-slate-800 relative">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15">
          
          {/* Left: Mobile Sidebar Trigger + Logo */}
          <div className="flex items-center space-x-3">
            {onToggleMobileSidebar && (
              <div className="relative lg:hidden">
                <button
                  onClick={handleMobileMenuClick}
                  className={`p-2 rounded-xl transition cursor-pointer flex items-center justify-center relative ${
                    !hasInteractedWithMenu
                      ? 'animate-zoom-in-out bg-teal-500 text-slate-950 font-black shadow-md border border-teal-300 z-20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700'
                  }`}
                  title="Toggle Sidebar Menu"
                  aria-label="Toggle navigation menu"
                >
                  <Menu className={`w-5 h-5 ${!hasInteractedWithMenu ? 'stroke-[2.5]' : ''}`} />
                </button>
              </div>
            )}

            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-500 to-emerald-600 flex items-center justify-center text-white font-extrabold text-base shadow">
                🐄
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-sm sm:text-base tracking-tight text-white">
                    Urjagram
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 hidden sm:block">
                  Urjasakhi Field Desk • GOBARdhan Biogas • Livestock Registry
                </p>
              </div>
            </div>
          </div>

          {/* Center: Village Selector */}
          <div className="hidden md:flex items-center space-x-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
            <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span className="text-xs text-slate-400 font-medium">
              Village:
            </span>
            <select
              value={selectedVillageId}
              onChange={(e) => setSelectedVillageId(e.target.value)}
              className="bg-slate-900 text-white text-xs font-semibold rounded-lg px-2 py-1 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
            >
              <option value="ALL">🌐 All Villages (Taluka Overview)</option>
              {villages.map((v) => (
                <option key={v.id} value={v.id}>
                  📍 {v.name} ({v.taluka})
                </option>
              ))}
            </select>
          </div>

          {/* Right: Quick Action Buttons, Search, User Session */}
          <div className="flex items-center space-x-2 sm:space-x-2.5">
            
            {/* Quick Search Button */}
            <button
              onClick={onOpenSearch}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded-xl text-xs border border-slate-700 transition cursor-pointer"
              title="Search Household or Animal ID (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden lg:inline text-[9px] bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700">⌘K</kbd>
            </button>

            {/* Login / Switch Profile Trigger */}
            {onOpenLoginModal && (
              <button
                onClick={onOpenLoginModal}
                className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                <span className="hidden sm:inline">Profile</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};

