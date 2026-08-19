import React from 'react';

export interface SegmentedOption {
  label: string;
  value: string;
  subLabel?: string;
  icon?: React.ReactNode;
}

interface SegmentedGroupProps {
  label?: string;
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  helperText?: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const SegmentedGroup: React.FC<SegmentedGroupProps> = ({
  label,
  options,
  value,
  onChange,
  required = false,
  helperText,
  className = '',
  size = 'md'
}) => {
  return (
    <div className={`flex flex-col space-y-1.5 ${className}`}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
            <span>{label}</span>
            {required && <span className="text-teal-600 font-bold">*</span>}
          </label>
        </div>
      )}

      {/* Segmented Horizontal Pill Group */}
      <div className="bg-slate-100/90 p-1 rounded-xl flex flex-wrap sm:flex-nowrap gap-1 border border-slate-200/60">
        {options.map((opt) => {
          const isSelected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`flex-1 min-w-[80px] flex items-center justify-center space-x-1.5 rounded-lg font-semibold transition-all duration-200 select-none ${
                size === 'sm' ? 'py-1.5 px-2.5 text-xs' : 'py-2 px-3 text-xs sm:text-sm'
              } ${
                isSelected
                  ? 'bg-teal-600 text-white shadow-xs scale-[1.01]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {opt.icon && <span className="shrink-0">{opt.icon}</span>}
              <span className="truncate">{opt.label}</span>
              {opt.subLabel && (
                <span className={`text-[10px] ml-1 opacity-80 ${isSelected ? 'text-teal-100' : 'text-slate-400'}`}>
                  ({opt.subLabel})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {helperText && (
        <p className="text-[11px] text-slate-400 leading-tight pt-0.5">
          {helperText}
        </p>
      )}
    </div>
  );
};
