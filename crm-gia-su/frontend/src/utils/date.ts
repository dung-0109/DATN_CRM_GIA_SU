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
 * Check if a string is a valid dd/mm/yyyy date.
 */
export function isValidDisplayDate(str: string): boolean {
  const iso = displayDateToIso(str);
  if (!iso) return false;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return false;
  return isoToDisplayDate(iso) === str;
}
