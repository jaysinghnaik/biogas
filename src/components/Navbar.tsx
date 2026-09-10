import React, { useState } from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  Search, 
  Menu,
  RotateCw,
  CloudSun,
  Languages,
  Thermometer
} from 'lucide-react';
import { UserRole, SupportedLanguage, Village, WeatherData } from '../types';
import { 
  getWeatherConditionTranslation, 
  getHeatStressCategoryTranslation,
  bText,
  tr,
  getTranslation,
  MARATHI_DICT
} from '../services/translations';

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
  weather?: WeatherData;
  onRefreshWeather?: () => void;
  isRefreshingWeather?: boolean;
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
  onOpenLoginModal,
  weather,
  onRefreshWeather,
  isRefreshingWeather
}) => {
  const [hasInteractedWithMenu, setHasInteractedWithMenu] = useState<boolean>(false);
  const [showWeatherTooltip, setShowWeatherTooltip] = useState<boolean>(false);

  const handleMobileMenuClick = () => {
    setHasInteractedWithMenu(true);
    onToggleMobileSidebar?.();
  };

  const selectedVillage = villages.find(v => v.id === selectedVillageId);
  const isKathabodi = selectedVillage?.name.toLowerCase().includes('kathabodi') || selectedVillageId === 'ALL' || selectedVillageId === 'NGP-KTB';

  return (
    <header className="bg-slate-900 text-white shadow-xs sticky top-0 z-30 border-b border-slate-800 relative">
      <div className="w-full px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15 gap-2">
          
          {/* Left: 3-Lines Menu Trigger + Logo */}
          <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0">
            {onToggleMobileSidebar && (
              <div className="relative flex items-center">
                <button
                  onClick={handleMobileMenuClick}
                  className={`p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center relative ${
                    !hasInteractedWithMenu
                      ? 'animate-zoom-in-out bg-teal-400 text-slate-950 font-black shadow-lg border-2 border-teal-200 z-20 hover:scale-110 active:scale-95'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700'
                  }`}
                  title={bText('Toggle Navigation Menu (Click 3 lines first)', 'मेन्यू उघडा (प्रथम ३ रेषांवर क्लिक करा)', currentLang)}
                  aria-label="Toggle navigation menu"
                >
                  <Menu className={`w-5 h-5 ${!hasInteractedWithMenu ? 'stroke-[2.8]' : ''}`} />
                </button>

                {/* Floating animated hint prompt pointing to 3 lines button */}
                {!hasInteractedWithMenu && (
                  <span className="absolute left-full ml-2 whitespace-nowrap bg-teal-400 text-slate-950 font-black text-[11px] px-2 py-0.5 rounded-full shadow-md animate-pulse pointer-events-none hidden sm:inline-flex items-center space-x-1 border border-teal-200 z-30">
                    <span>👈</span>
                    <span>{bText('Click 3 lines first', 'प्रथम ३ रेषांवर क्लिक करा', currentLang)}</span>
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-500 to-emerald-600 flex items-center justify-center text-white font-extrabold text-base shadow">
                🐄
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-sm sm:text-base tracking-tight text-white">
                    {bText('Urjagram', 'ऊर्जाग्राम', currentLang)}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 hidden sm:block">
                  {bText(
                    'Urjasakhi Field Desk • GOBARdhan Biogas • Livestock Registry',
                    'ऊर्जासखी फील्ड डेस्क • गोवर्धन बायोगॅस • पशुधन नोंदणी',
                    currentLang
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Center: Village Selector & Kathabodi Open-Meteo Weather Badge */}
          <div className="hidden md:flex items-center space-x-2 lg:space-x-3">
            
            {/* Village Selector */}
            <div className="flex items-center space-x-2 bg-slate-950/80 px-2.5 py-1.5 rounded-xl border border-slate-800">
              <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span className="text-xs text-slate-400 font-medium">
                {bText('Village:', 'गाव:', currentLang)}
              </span>
              <select
                value={selectedVillageId}
                onChange={(e) => setSelectedVillageId(e.target.value)}
                className="bg-slate-900 text-white text-xs font-semibold rounded-lg px-2 py-1 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
              >
                <option value="ALL">
                  {bText('🌐 All Villages (Taluka Overview)', '🌐 सर्व गावे (तालुका विहंगावलोकन)', currentLang)}
                </option>
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    📍 {bText(v.name, MARATHI_DICT[v.name] || v.name, currentLang)} ({bText(v.taluka, MARATHI_DICT[v.taluka] || v.taluka, currentLang)})
                  </option>
                ))}
              </select>
            </div>

            {/* Live Kathabodi Open-Meteo Weather Pill */}
            {weather && (
              <div 
                className="relative"
                onMouseEnter={() => setShowWeatherTooltip(true)}
                onMouseLeave={() => setShowWeatherTooltip(false)}
              >
                <div className="flex items-center space-x-2 bg-slate-950/90 hover:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-teal-500/30 text-xs transition cursor-default">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  
                  <CloudSun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  
                  <div className="flex items-center space-x-1.5 text-slate-200">
                    <span className="font-bold text-teal-300">
                      {isKathabodi ? bText('Kathabodi', 'कथाबोडी', currentLang) : (selectedVillage ? bText(selectedVillage.name, MARATHI_DICT[selectedVillage.name] || selectedVillage.name, currentLang) : 'Kathabodi')}:
                    </span>
                    <span className="font-extrabold text-white">
                      {weather.tempC}°C
                    </span>
                    <span className="text-slate-400 hidden xl:inline">
                      • {getWeatherConditionTranslation(weather.condition, currentLang)}
                    </span>
                    <span className="text-[11px] font-semibold text-amber-400 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-800/50">
                      THI {weather.thi}
                    </span>
                  </div>

                  {onRefreshWeather && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRefreshWeather();
                      }}
                      className="text-slate-400 hover:text-teal-300 transition p-0.5 rounded hover:bg-slate-800 cursor-pointer"
                      title={bText('Refresh Open-Meteo Weather API', 'ओपन-मेटिओ हवामान अपडेट करा', currentLang)}
                      aria-label="Refresh weather data"
                    >
                      <RotateCw className={`w-3 h-3 ${isRefreshingWeather ? 'animate-spin text-teal-400' : ''}`} />
                    </button>
                  )}
                </div>

                {/* Open-Meteo Weather Detailed Tooltip */}
                {showWeatherTooltip && (
                  <div className="absolute left-0 mt-1.5 w-68 bg-slate-900 border border-teal-500/40 rounded-xl p-3 shadow-xl z-50 text-[11px] text-slate-300 space-y-1.5">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1 font-bold text-white text-xs">
                      <span>{bText('Kathabodi Live Weather', 'कथाबोडी थेट हवामान', currentLang)}</span>
                      <span className="text-[10px] bg-teal-950 text-teal-300 px-1.5 py-0.2 rounded border border-teal-700">Open-Meteo API</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                      <div>{bText('Pressure:', 'दाब:', currentLang)} <strong className="text-white">{weather.surfacePressureHpa || 958} hPa</strong></div>
                      <div>{bText('Humidity:', 'आर्द्रता:', currentLang)} <strong className="text-white">{weather.humidityPercent}%</strong></div>
                      <div>{bText('Wind:', 'वारा:', currentLang)} <strong className="text-white">{weather.windSpeedKmH} km/h</strong></div>
                      <div>{bText('Rain:', 'पाऊस:', currentLang)} <strong className="text-white">{weather.rainfallMm || 0} mm</strong></div>
                    </div>
                    <div className="border-t border-slate-800 pt-1 text-[10px] text-amber-300">
                      {bText('Livestock Thermal State:', 'उष्णता ताण स्थिती:', currentLang)} <strong>{getHeatStressCategoryTranslation(weather.heatStressCategory, currentLang)}</strong>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Right: Language Toggle (English / Marathi) + Quick Action Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-2.5 shrink-0">
            
            {/* Top Language Toggle Switch: English / English (Marathi) */}
            <div 
              className="flex items-center bg-slate-950 p-0.5 rounded-xl border border-slate-700/80 shadow-xs"
              role="group"
              aria-label="Language selection toggle"
            >
              <Languages className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1 hidden sm:block" />
              
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center space-x-1 ${
                  currentLang === 'en'
                    ? 'bg-teal-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
                title="Switch interface to English only"
              >
                <span>English</span>
              </button>

              <button
                type="button"
                onClick={() => setLang('mr')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center space-x-1 ${
                  currentLang === 'mr'
                    ? 'bg-teal-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
                title="Switch interface to English (मराठी) bilingual mode"
              >
                <span>English (मराठी)</span>
              </button>
            </div>

            {/* Quick Search Button */}
            <button
              onClick={onOpenSearch}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded-xl text-xs border border-slate-700 transition cursor-pointer"
              title="Search Household or Animal ID (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden sm:inline">
                {bText('Search', 'शोधा', currentLang)}
              </span>
              <kbd className="hidden lg:inline text-[9px] bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700">⌘K</kbd>
            </button>

            {/* Login / Switch Profile Trigger */}
            {onOpenLoginModal && (
              <button
                onClick={onOpenLoginModal}
                className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                <span className="hidden sm:inline">
                  {bText('Profile', 'प्रोफाइल', currentLang)}
                </span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};

