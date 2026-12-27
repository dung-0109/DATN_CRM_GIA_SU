export const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Trả về ngày theo múi giờ Việt Nam (UTC+7) dạng 'YYYY-MM-DD'.
 */
export function toVnDateKey(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const vn = new Date(d.getTime() + VN_OFFSET_MS);
  const y = vn.getUTCFullYear();
  const m = String(vn.getUTCMonth() + 1).padStart(2, '0');
  const day = String(vn.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Lấy năm, tháng, ngày và chuỗi 'YYYY-MM-DD' hiện tại theo giờ Việt Nam (UTC+7).
 */
export function getCurrentVnYearMonth(now: Date = new Date()) {
  const vn = new Date(now.getTime() + VN_OFFSET_MS);
  const year = vn.getUTCFullYear();
  const month = vn.getUTCMonth() + 1;
  const day = vn.getUTCDate();
  const todayKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return { year, month, day, todayKey };
}

/**
 * Parse chuỗi ngày 'YYYY-MM-DD' + giờ 'HH:mm' theo đúng múi giờ Việt Nam (+07:00).
 * Xử lý an toàn giờ '00:xx' (không bị falsy fallback nhầm về 19h).
 */
export function parseVnDateTime(dateKey: string, hhmm = '00:00'): Date {
  const [rawH, rawM] = String(hhmm || '00:00').split(':');
  const parsedH = parseInt(rawH, 10);
  const parsedM = parseInt(rawM, 10);
  const h = String(Number.isNaN(parsedH) ? 0 : Math.min(23, Math.max(0, parsedH))).padStart(2, '0');
  const m = String(Number.isNaN(parsedM) ? 0 : Math.min(59, Math.max(0, parsedM))).padStart(2, '0');
  return new Date(`${dateKey}T${h}:${m}:00+07:00`);
}

/**
 * Trả về khoảng thời gian đầu tháng - cuối tháng theo giờ Việt Nam (+07:00).
 */
export function getVnMonthRange(year: number, month: number) {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const mm = String(month).padStart(2, '0');
  const dd = String(daysInMonth).padStart(2, '0');
  const start = new Date(`${year}-${mm}-01T00:00:00.000+07:00`);
  const end = new Date(`${year}-${mm}-${dd}T23:59:59.999+07:00`);
  return { start, end, daysInMonth };
}
