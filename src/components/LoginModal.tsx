import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  LogIn, 
  ShieldCheck, 
  Building2, 
  Phone, 
  UserCheck,
  Sparkles,
  Flame,
  Factory,
  Stethoscope,
  Settings,
  Users
} from 'lucide-react';
import { UserProfile, UserRole, SupportedLanguage } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeUser: UserProfile;
  onSelectUser: (user: UserProfile) => void;
  allUsers: UserProfile[];
  currentLang: SupportedLanguage;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  activeUser,
  onSelectUser,
  allUsers,
  currentLang
}) => {
  if (!isOpen) return null;

  const roleIcons: Record<UserRole, React.ElementType> = {
    shg_worker: Users,
    panchayat_admin: Flame,
    biogas_operator: Factory,
    veterinarian: Stethoscope,
    admin: Settings
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 text-white shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-700 flex items-center justify-center text-white font-extrabold shadow-md">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-white">
                User Persona & Active Session
              </h2>
              <p className="text-xs text-slate-400">
                Switch who is currently operating the Vidarbha portal
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Status Notice */}
        <div className="p-3 bg-emerald-950/40 rounded-2xl border border-emerald-500/30 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <div>
              <span className="text-xs font-bold text-emerald-300 block">
                Session Active (Always Logged In)
              </span>
              <span className="text-[11px] text-slate-400">
                Operating as: <strong>{activeUser.name}</strong> ({activeUser.role})
              </span>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold border border-emerald-500/40">
            Authenticated
          </span>
        </div>

        {/* User Options List */}
        <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1 block">
            Select Active Role & Persona:
          </span>

          {allUsers.map(u => {
            const Icon = roleIcons[u.role] || Users;
            const isSelected = activeUser.id === u.id;

            return (
              <button
                key={u.id}
                onClick={() => {
                  onSelectUser(u);
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition flex items-start space-x-3.5 ${
                  isSelected 
                    ? 'bg-slate-800 border-emerald-500/60 shadow-md ring-1 ring-emerald-500/40' 
                    : 'bg-slate-950/60 border-slate-800 hover:bg-slate-800/70 hover:border-slate-700'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0 shadow ${
                  isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white truncate">{u.name}</span>
                    {isSelected && (
                      <span className="flex items-center space-x-1 text-[10px] text-emerald-400 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-emerald-400 font-medium truncate mt-0.5">
                    {u.designation}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5 flex items-center space-x-1">
                    <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{u.organization}</span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>PashuDhan Vidarbha v2.4</span>
          <button
            onClick={onClose}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition"
          >
            Continue as {activeUser.name.split(' ')[0]}
          </button>
        </div>

      </div>
    </div>
  );
};
