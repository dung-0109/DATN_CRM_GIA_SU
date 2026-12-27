import React from 'react';
import { PROVINCE_NAMES, getDistrictsByProvince, normalizeProvinceName, normalizeDistrictName } from '../data/vietnamLocations';

interface LocationSelectorProps {
  province: string;
  district: string;
  onProvinceChange: (province: string) => void;
  onDistrictChange: (district: string) => void;
  required?: boolean;
  disabled?: boolean;
  provinceLabel?: string;
  districtLabel?: string;
  showAllOption?: boolean;
  compact?: boolean;
  className?: string;
}

export default function LocationSelector({
  province,
  district,
  onProvinceChange,
  onDistrictChange,
  required = false,
  disabled = false,
  provinceLabel = 'Tỉnh / Thành phố',
  districtLabel = 'Quận / Huyện',
  showAllOption = false,
  compact = false,
  className = '',
}: LocationSelectorProps) {
  const normalizedProvince = showAllOption ? province : normalizeProvinceName(province);
  const districts = getDistrictsByProvince(normalizedProvince);
  const normalizedDistrict = showAllOption ? district : normalizeDistrictName(district, normalizedProvince);

  const selectCls = compact
    ? 'px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:border-[#696cff] disabled:opacity-50'
    : 'w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 disabled:bg-slate-50 disabled:text-slate-400';

  return (
    <div className={compact ? `flex flex-wrap items-center gap-2 ${className}` : `grid grid-cols-1 sm:grid-cols-2 gap-3 ${className}`}>
      <div>
        {!compact && (
          <label className="block text-[11px] font-bold text-slate-600 mb-1">
            {provinceLabel} {required && <span className="text-rose-500">*</span>}
          </label>
        )}
        <select
          value={normalizedProvince}
          required={required}
          disabled={disabled}
          onChange={(e) => {
            onProvinceChange(e.target.value);
            onDistrictChange(showAllOption ? 'ALL' : '');
          }}
          className={selectCls}
        >
          <option value={showAllOption ? 'ALL' : ''}>
            {showAllOption ? 'Mọi tỉnh/thành' : '-- Chọn Tỉnh / Thành phố --'}
          </option>
          {normalizedProvince &&
            normalizedProvince !== 'ALL' &&
            !PROVINCE_NAMES.includes(normalizedProvince) && (
              <option value={normalizedProvince}>{normalizedProvince}</option>
            )}
          {PROVINCE_NAMES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div>
        {!compact && (
          <label className="block text-[11px] font-bold text-slate-600 mb-1">
            {districtLabel} {required && <span className="text-rose-500">*</span>}
          </label>
        )}
        <select
          value={normalizedDistrict}
          required={required}
          disabled={disabled || !normalizedProvince || normalizedProvince === 'ALL'}
          onChange={(e) => onDistrictChange(e.target.value)}
          className={selectCls}
        >
          <option value={showAllOption ? 'ALL' : ''}>
            {showAllOption ? 'Mọi quận/huyện' : '-- Chọn Quận / Huyện --'}
          </option>
          {normalizedDistrict &&
            normalizedDistrict !== 'ALL' &&
            !districts.includes(normalizedDistrict) && (
              <option value={normalizedDistrict}>{normalizedDistrict}</option>
            )}
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
