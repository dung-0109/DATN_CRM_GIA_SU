import React from 'react';

export interface MonthInputProps {
  value: string; // 'YYYY-MM'
  onChange: (ym: string) => void;
  className?: string;
}

export default function MonthInput({ value, onChange, className = '' }: MonthInputProps) {
  const now = new Date();
  const [yStr, mStr] = (value || '').split('-');
  const year = Number(yStr) || now.getFullYear();
  const month = Number(mStr) || now.getMonth() + 1;

  const baseYear = now.getFullYear();
  const minYear = Math.min(year, baseYear - 2);
  const maxYear = Math.max(year, baseYear + 2);
  const years: number[] = [];
  for (let y = minYear; y <= maxYear; y++) years.push(y);

  const emit = (nextYear: number, nextMonth: number) => {
    onChange(`${nextYear}-${String(nextMonth).padStart(2, '0')}`);
  };

  return (
    <div
      className={`inline-flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden text-xs font-bold text-slate-700 ${className}`}
    >
      <select
        aria-label="Chọn tháng"
        value={month}
        onChange={(e) => emit(year, Number(e.target.value))}
        className="px-2.5 py-1.5 bg-transparent outline-none cursor-pointer hover:bg-slate-50"
      >
        {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
          <option key={m} value={m}>
            Tháng {String(m).padStart(2, '0')}
          </option>
        ))}
      </select>
      <span className="text-slate-300 select-none">/</span>
      <select
        aria-label="Chọn năm"
        value={year}
        onChange={(e) => emit(Number(e.target.value), month)}
        className="px-2.5 py-1.5 bg-transparent outline-none cursor-pointer hover:bg-slate-50"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}
