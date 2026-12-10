import React, { useState, useEffect, useRef } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { isoToDisplayDate, displayDateToIso, isValidDisplayDate } from '../utils/date';

export interface DateInputProps {
  value: string; // ISO 'YYYY-MM-DD'
  onChange: (isoValue: string) => void;
  min?: string; // 'YYYY-MM-DD'
  max?: string; // 'YYYY-MM-DD'
  placeholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  onBlur?: () => void;
}

export default function DateInput({
  value,
  onChange,
  min,
  max,
  placeholder = 'dd/mm/yyyy',
  className = '',
  required = false,
  disabled = false,
  id,
  name,
  onBlur,
}: DateInputProps) {
  const [displayText, setDisplayText] = useState<string>(() => isoToDisplayDate(value));
  const hiddenDateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDisplayText(isoToDisplayDate(value));
  }, [value]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    // Allow digits and slash
    raw = raw.replace(/[^\d/]/g, '');

    // Auto-formatting mask: as user types digits, format to dd/mm/yyyy
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    let formatted = '';
    if (digits.length <= 2) {
      formatted = digits;
    } else if (digits.length <= 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    } else {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    }

    setDisplayText(formatted);

    if (formatted.length === 10) {
      if (isValidDisplayDate(formatted)) {
        const iso = displayDateToIso(formatted);
        onChange(iso);
      }
    } else if (formatted.length === 0) {
      onChange('');
    }
  };

  const handleNativePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isoVal = e.target.value; // 'YYYY-MM-DD'
    onChange(isoVal);
    setDisplayText(isoToDisplayDate(isoVal));
  };

  const openCalendar = () => {
    if (disabled) return;
    try {
      if (hiddenDateRef.current && typeof (hiddenDateRef.current as any).showPicker === 'function') {
        (hiddenDateRef.current as any).showPicker();
      } else {
        hiddenDateRef.current?.focus();
        hiddenDateRef.current?.click();
      }
    } catch {
      hiddenDateRef.current?.focus();
    }
  };

  return (
    <div className={`relative inline-flex items-center w-full ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}>
      <input
        type="text"
        id={id}
        name={name}
        disabled={disabled}
        required={required}
        value={displayText}
        placeholder={placeholder}
        onChange={handleTextChange}
        onBlur={onBlur}
        maxLength={10}
        className={`w-full pr-9 font-sans ${className || 'px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-indigo-500'}`}
      />

      {/* Button to open calendar popup */}
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        onClick={openCalendar}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer p-0.5"
        title="Chọn ngày trên lịch (dd/mm/yyyy)"
      >
        <CalendarIcon size={15} />
      </button>

      {/* Native hidden date picker for calendar popup support */}
      <input
        type="date"
        ref={hiddenDateRef}
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        min={min}
        max={max}
        value={value ? value.split('T')[0] : ''}
        onChange={handleNativePickerChange}
        className="absolute right-0 top-0 opacity-0 pointer-events-none w-0 h-0"
      />
    </div>
  );
}
