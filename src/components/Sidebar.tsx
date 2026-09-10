import React from 'react';
import { 
  ClipboardCheck,
  ClipboardList,
  Flame, 
  Factory, 
  Stethoscope, 
  Settings, 
  CheckCircle2, 
  RefreshCw,
  X,
  Sparkles,
  ChevronRight,
  Shield,
  Layers
} from 'lucide-react';
import { UserRole, UserProfile, Village, SupportedLanguage } from '../types';
import { bText } from '../services/translations';

interface SidebarProps {
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
  currentView: string;
  setCurrentView: (view: any) => void;
  currentLang: SupportedLanguage;
  activeUser: UserProfile;
  allUsers: UserProfile[];
  onOpenLoginModal: () => void;
  villages: Village[];
  selectedVillageId: string;
  setSelectedVillageId: (id: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  isDesktopCollapsed?: boolean;
  onOpenNewHousehold?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRole,
  setRole,
  currentView,
  setCurrentView,
  currentLang,
  activeUser,
  allUsers,
  onOpenLoginModal,
  villages,
  selectedVillageId,
  setSelectedVillageId,
  isOpenMobile,
  onCloseMobile,
  isDesktopCollapsed = false,
  onOpenNewHousehold
}) => {

  const navigationItems: Array<{
    id: string;
    label: string;
    subtext: string;
    icon: React.ComponentType<{ className?: string }>;
    role: UserRole;
    badge?: string;
  }> = [
    {
      id: 'dashboard',
      label: bText('Urjasakhi', 'ऊर्जासखी', currentLang),
      subtext: bText('Village livestock & biogas field desk', 'ग्राम पशुधन व बायोगॅस नोंदणी', currentLang),
      icon: ClipboardCheck,
      role: 'shg_worker' as UserRole
    },
    {
      id: 'panchayat-biogas',
      label: bText('Gram Panchayat Biogas', 'ग्रामपंचायत बायोगॅस', currentLang),
      subtext: bText('GOBARdhan piped cooking fuel', 'गोवर्धन पाईप स्वयंपाक इंधन', currentLang),
      icon: Flame,
      role: 'panchayat_admin' as UserRole
    },
    {
      id: 'plant-procurement',
      label: bText('Biogas & Dairy Plant', 'बायोगॅस व दुग्ध संकलन', currentLang),
      subtext: bText('Dung & milk procurement engine', 'शेण व दूध खरेदी प्रणाली', currentLang),
      icon: Factory,
      role: 'biogas_operator' as UserRole
    },
    {
      id: 'vet-queue',
      label: bText('Veterinary Portal', 'पशुवैद्यकीय दालन', currentLang),
      subtext: bText('Clinical exam & high-risk triage', 'तपासणी व हाय-रिस्क अलर्ट', currentLang),
      icon: Stethoscope,
      role: 'veterinarian' as UserRole
    },
    {
      id: 'admin-params',
      label: bText('Settings & Parameters', 'सेटिंग्ज व पॅरामीटर्स', currentLang),
      subtext: bText('Model constants & calibration', 'मॉडेल नियम व कॅलिब्रेशन', currentLang),
      icon: Settings,
      role: 'admin' as UserRole
    }
  ];

  const handleNavClick = (itemId: string, itemRole: UserRole) => {
    setCurrentView(itemId);
    setRole(itemRole);
    if (onCloseMobile) onCloseMobile();
  };

  // Human-readable friendly role badge label
  const getRoleBadgeLabel = (role: UserRole) => {
    switch (role) {
      case 'shg_worker': return bText('Field User', 'क्षेत्रीय कार्यकर्ती', currentLang);
      case 'panchayat_admin': return bText('Panchayat Admin', 'पंचायत प्रशासक', currentLang);
      case 'biogas_operator': return bText('Plant Lead', 'प्लँट प्रमुख', currentLang);
      case 'veterinarian': return bText('Vet Expert', 'पशुवैद्यक तज्ज्ञ', currentLang);
      case 'admin': return bText('System Admin', 'सिस्टम अ‍ॅडमिन', currentLang);
      default: return bText('Field User', 'क्षेत्रीय कार्यकर्ती', currentLang);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden backdrop-blur-xs"
          onClick={onCloseMobile}
        />
      )}

      <aside className={`
        fixed top-0 left-0 bottom-0 z-50 bg-slate-900 text-white flex flex-col border-r border-slate-800 shadow-xl transition-all duration-300 ease-in-out
        lg:sticky lg:top-0 lg:h-screen lg:max-h-screen lg:z-30 shrink-0
        ${isDesktopCollapsed ? 'lg:-translate-x-full lg:w-0 lg:opacity-0 lg:overflow-hidden' : 'lg:translate-x-0 lg:w-72 lg:opacity-100'}
        ${isOpenMobile ? 'w-72 translate-x-0' : '-translate-x-full'}
      `}>
        
        {/* Top Branding Section */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-md font-extrabold text-2xl">
              🐄
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-white text-base tracking-tight">{bText('Urjagram', 'ऊर्जाग्राम', currentLang)}</span>
              </div>
              <p className="text-[11px] text-slate-400">{bText('Biogas & Livestock Portal', 'बायोगॅस व पशुधन पोर्टल', currentLang)}</p>
            </div>
          </div>

          <button 
            onClick={onCloseMobile}
            className="lg:hidden text-slate-400 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Vertical Stack of Menu Items with Minimal Outline Icons */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-1">
          <div className="px-2 py-1 mb-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {bText('Navigation Menu', 'नेव्हिगेशन मेन्यू', currentLang)}
            </span>
          </div>

          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id, item.role)}
                className={`w-full text-left p-2.5 rounded-xl transition flex items-center space-x-3 cursor-pointer group ${
                  isActive 
                    ? 'bg-teal-600/20 text-white border border-teal-500/40 shadow-xs' 
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center transition ${
                  isActive 
                    ? 'bg-teal-500 text-white font-bold shadow-xs' 
                    : 'bg-slate-800/80 text-slate-400 group-hover:text-slate-200 group-hover:bg-slate-800'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold truncate ${isActive ? 'text-white' : 'text-slate-300'}`}>
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="text-[9px] bg-amber-500/20 text-amber-300 font-bold px-1.5 py-0.2 rounded border border-amber-500/30">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight truncate mt-0.5">
                    {item.subtext}
                  </p>
                </div>

                {isActive && (
                  <div className="w-1.5 h-4 rounded-full bg-teal-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Distinct User Profile Card featuring Soft Green Accent Badge */}
        <div className="p-3.5 border-t border-slate-800 bg-slate-950/80">
          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-sm flex flex-col space-y-2.5">
            
            {/* User Details Row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center font-extrabold text-xs shadow-sm shrink-0">
                  {activeUser.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold text-xs text-white truncate">{activeUser.name}</span>
                    <span className="w-2 h-2 rounded-full bg-teal-400 shrink-0 animate-pulse" title="Active Session" />
                  </div>
                  <p className="text-[10px] text-slate-400 truncate">{activeUser.organization}</p>
                </div>
              </div>

              <button
                onClick={onOpenLoginModal}
                title="Switch User Role"
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Soft Green Accent Background Badge for User Roles */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-500/20 text-teal-300 border border-teal-500/40">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                <span>{getRoleBadgeLabel(currentRole)}</span>
              </span>

              <button 
                onClick={onOpenLoginModal}
                className="text-[10px] text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
              >
                {bText('Switch Role', 'भूमिका बदला', currentLang)}
              </button>
            </div>

          </div>
        </div>

      </aside>
    </>
  );
};
