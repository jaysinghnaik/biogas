import React from 'react';

interface FormCardProps {
  id?: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  badge?: string;
  badgeColor?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const FormCard: React.FC<FormCardProps> = ({
  id,
  title,
  subtitle,
  icon,
  badge,
  badgeColor = 'bg-teal-50 text-teal-700 border-teal-200',
  children,
  action,
  className = ''
}) => {
  return (
    <div 
      id={id}
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs sm:shadow-sm overflow-hidden transition-all duration-200 ${className}`}
    >
      {/* Card Header */}
      <div className="px-5 py-4 border-b border-slate-100/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white">
        <div className="flex items-center space-x-3">
          {icon && (
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold shrink-0 border border-slate-200/60 shadow-2xs">
              {icon}
            </div>
          )}
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-slate-800 text-sm sm:text-base tracking-tight">
                {title}
              </h3>
              {badge && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-slate-400 mt-0.5 font-normal">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {action && (
          <div className="self-end sm:self-center shrink-0">
            {action}
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-5 sm:p-6 bg-white">
        {children}
      </div>
    </div>
  );
};
