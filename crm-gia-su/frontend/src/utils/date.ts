/**
 * Date utility functions to enforce uniform 'dd/mm/yyyy' formatting across the application.
 */

/**
 * Format a Date object, ISO string, or timestamp into 'dd/mm/yyyy'.
 * Example: 2026-11-05 -> '05/11/2026'
 */
export function formatDate(val: Date | string | number | null | undefined): string {
  if (!val) return '';
  const d = typeof val === 'string' || typeof val === 'number' ? new Date(val) : val;
  if (isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Format a Date object, ISO string, or timestamp into 'HH:mm dd/mm/yyyy'.
 * Example: 2026-11-18T19:30:00 -> '19:30 18/11/2026'
 */
export function formatDateTime(val: Date | string | number | null | undefined): string {
  if (!val) return '';
  const d = typeof val === 'string' || typeof val === 'number' ? new Date(val) : val;
  if (isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes} ${day}/${month}/${year}`;
}

/**
 * Format a Date object, ISO string, or timestamp into 'dd/mm/yyyy HH:mm'.
 */
export function formatDateWithTime(val: Date | string | number | null | undefined): string {
  if (!val) return '';
  const d = typeof val === 'string' || typeof val === 'number' ? new Date(val) : val;
  if (isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

/**
 * Format a date with Vietnamese weekday, e.g. 'Thứ 4, 18/11/2026' or 'Chủ Nhật, 22/11/2026'.
 */
export function formatDateWithWeekday(val: Date | string | number | null | undefined): string {
  if (!val) return '';
  const d = typeof val === 'string' || typeof val === 'number' ? new Date(val) : val;
  if (isNaN(d.getTime())) return '';
  const dayOfWeek = d.getDay();
  const weekdayName = dayOfWeek === 0 ? 'Chủ Nhật' : `Thứ ${dayOfWeek + 1}`;
  return `${weekdayName}, ${formatDate(d)}`;
}

/**
 * Convert ISO 'YYYY-MM-DD' directly into 'dd/mm/yyyy'.
 */
export function isoToDisplayDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const clean = iso.split('T')[0];
  const parts = clean.split('-');
  if (parts.length === 3) {
    const [y, m, d] = parts;
    return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
  }
  return formatDate(iso);
}

/**
 * Convert display 'dd/mm/yyyy' into ISO 'YYYY-MM-DD'.
 */
export function displayDateToIso(display: string | null | undefined): string {
  if (!display) return '';
  const trimmed = display.trim();
  const parts = trimmed.split('/');
  if (parts.length === 3) {
    const [d, m, y] = parts;
    if (d && m && y && y.length === 4) {
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
  }
  return '';
}

/**
 * Check if a string is a valid dd/mm/yyyy date (rejects impossible dates like 31/02/2026).
 */
export function isValidDisplayDate(str: string): boolean {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(str.trim());
  if (!m) return false;
  const day = parseInt(m[1], 10);
  const month = parseInt(m[2], 10);
  const year = parseInt(m[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) {
    return false;
  }
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() + 1 === month &&
    d.getUTCDate() === day
  );
}

/**
 * Convert Date/ISO string to local 'YYYY-MM-DD' key WITHOUT UTC shifting.
 * Fixes timezone bug where 00:00+07:00 became previous day with toISOString().slice(0, 10).
 */
export function toLocalDateKey(val: Date | string | number | null | undefined): string {
  if (!val) return '';
  const d = typeof val === 'string' || typeof val === 'number' ? new Date(val) : val;
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Return local 'YYYY-MM-DD' key shifted by `days` days from base date.
 */
export function addDaysToDateKey(base: Date | string, days: number): string {
  const clean =
    typeof base === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(base.trim())
      ? base.trim()
      : toLocalDateKey(base);
  const [y, m, d] = clean.split('-').map((n) => parseInt(n, 10));
  const dt = new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
  dt.setDate(dt.getDate() + days);
  return toLocalDateKey(dt);
}
