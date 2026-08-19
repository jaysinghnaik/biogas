import React, { useState } from 'react';
import { HelpCircle, AlertCircle } from 'lucide-react';

interface FormFieldProps {
  id?: string;
  label: string;
  placeholder?: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: 'text' | 'number' | 'tel' | 'email' | 'select';
  required?: boolean;
  options?: Array<{ label: string; value: string }>;
  helperText?: string;
  tooltip?: string;
  error?: string;
  disabled?: boolean;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  placeholder,
  value,
  onChange,
  type = 'text',
  required = false,
  options = [],
  helperText,
  tooltip,
  error,
  disabled = false,
  prefix,
  suffix,
  className = ''
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [isTouched, setIsTouched] = useState(false);

  const fieldId = id || `field-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  const showError = (error || (required && isTouched && !String(value).trim()));

  return (
    <div className={`relative flex flex-col space-y-1.5 ${className}`}>
      
      {/* Label and Tooltip Header */}
      <div className="flex items-center justify-between">
        <label 
          htmlFor={fieldId}
          className="text-xs font-semibold text-slate-700 flex items-center space-x-1"
        >
          <span>{label}</span>
          {required && <span className="text-teal-600 font-bold" title="Required field">*</span>}
        </label>

        {tooltip && (
          <div className="relative">
            <button
              type="button"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              onClick={() => setShowTooltip(!showTooltip)}
              className="text-slate-400 hover:text-slate-600 transition p-0.5"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
            {showTooltip && (
              <div className="absolute right-0 bottom-full mb-1.5 w-48 p-2 bg-slate-900 text-white text-[11px] rounded-lg shadow-lg z-20 pointer-events-none leading-tight">
                {tooltip}
                <div className="absolute top-full right-2 border-4 border-transparent border-t-slate-900" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input container with flat light grey background and smooth focus state */}
      <div className="relative flex items-center">
        {prefix && (
          <div className="absolute left-3 text-slate-400 text-xs pointer-events-none flex items-center">
            {prefix}
          </div>
        )}

        {type === 'select' ? (
          <select
            id={fieldId}
            value={value}
            disabled={disabled}
            onChange={(e) => {
              setIsTouched(true);
              onChange(e.target.value);
            }}
            onBlur={() => setIsTouched(true)}
            className={`w-full bg-slate-100/80 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-medium rounded-xl py-2.5 px-3.5 border border-transparent focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
              prefix ? 'pl-9' : ''
            } ${suffix ? 'pr-9' : ''} ${showError ? 'border-rose-300 bg-rose-50/50' : ''}`}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={fieldId}
            type={type}
            value={value}
            disabled={disabled}
            placeholder={placeholder}
            onChange={(e) => {
              setIsTouched(true);
              onChange(e.target.value);
            }}
            onBlur={() => setIsTouched(true)}
            className={`w-full bg-slate-100/80 hover:bg-slate-100 text-slate-800 placeholder-slate-400 text-xs sm:text-sm font-medium rounded-xl py-2.5 px-3.5 border border-transparent focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
              prefix ? 'pl-9' : ''
            } ${suffix ? 'pr-9' : ''} ${showError ? 'border-rose-300 bg-rose-50/50' : ''}`}
          />
        )}

        {suffix && (
          <div className="absolute right-3 text-slate-400 text-xs pointer-events-none flex items-center">
            {suffix}
          </div>
        )}
      </div>

      {/* Clean Dark Validation Bubble / Helper text */}
      {showError ? (
        <div className="flex items-center space-x-1 text-[11px] text-rose-600 font-medium pt-0.5 animate-fadeIn">
          <AlertCircle className="w-3 h-3 shrink-0" />
          <span>{error || 'Please fill in this field'}</span>
        </div>
      ) : helperText ? (
        <p className="text-[11px] text-slate-400 leading-tight pt-0.5">
          {helperText}
        </p>
      ) : null}

    </div>
  );
};
