export interface SimpleScheduleSlot {
  dayOfWeek: number;
  slotStart: string;
  slotEnd: string;
}

/**
 * Kiểm tra xem giá trị dayOfWeek có hợp lệ theo chuẩn Việt Nam (2=Thứ 2 .. 7=Thứ 7, 8=Chủ Nhật) hay không.
 */
export function isValidVnDayOfWeek(d: number): boolean {
  return Number.isInteger(d) && d >= 2 && d <= 8;
}

/**
 * Chuẩn hóa dayOfWeek theo chuẩn Việt Nam (2..7 = T2..T7, 8 = CN; giữ tương thích ngược 0 = CN)
 * về chuẩn JS getDay() (0 = Chủ Nhật, 1 = Thứ 2, ..., 6 = Thứ 7).
 * Tránh lỗi cũ khi d=1 (JS Thứ 2) bị đụng với d=2 (VN Thứ 2) làm Thứ 3 bị hiểu nhầm thành Thứ 2.
 */
export function normalizeDayOfWeek(d: number): number {
  if (d === 8 || d === 0) return 0;
  if (d >= 2 && d <= 7) return d - 1;
  throw new Error(`Giá trị thứ trong tuần không hợp lệ (${d}). Chuẩn Việt Nam dùng 2..7 (T2..T7) và 8 (Chủ Nhật).`);
}

export function dayLabelFromCanonical(jsDay: number): string {
  const labels: Record<number, string> = {
    0: 'Chủ Nhật',
    1: 'Thứ 2',
    2: 'Thứ 3',
    3: 'Thứ 4',
    4: 'Thứ 5',
    5: 'Thứ 6',
    6: 'Thứ 7',
  };
  return labels[jsDay] || `Thứ ${jsDay + 1}`;
}

export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = (hhmm || '00:00').split(':').map((n) => parseInt(n, 10));
  return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
}

export function timeRangesOverlap(startA: number, endA: number, startB: number, endB: number): boolean {
  return startA < endB && startB < endA;
}

/**
 * Trích xuất các khung giờ học cụ thể từ scheduleNotes dạng:
 * "Thời lượng: 90 phút/buổi | Ca rảnh: Thứ 3 (19:30 - 21:00); Chủ Nhật (09:00 - 10:30)"
 */
export function parseScheduleNotesSlots(scheduleNotes?: string | null): SimpleScheduleSlot[] {
  if (!scheduleNotes) return [];
  const slots: SimpleScheduleSlot[] = [];
  const regex = /(Thứ\s*[2-7]|Chủ\s*Nhật|T[2-7]|CN)\s*\(\s*(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})\s*\)/gi;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(scheduleNotes)) !== null) {
    const rawDay = match[1].replace(/\s+/g, '').toLowerCase();
    let dayOfWeek = 2;
    if (rawDay === 'chủnhật' || rawDay === 'cn') {
      dayOfWeek = 8;
    } else {
      const digit = parseInt(rawDay.replace(/[^\d]/g, ''), 10);
      if (digit >= 2 && digit <= 7) dayOfWeek = digit;
    }
    const padHM = (hm: string) => {
      const [h, m] = hm.split(':');
      return `${String(Number(h)).padStart(2, '0')}:${m}`;
    };
    slots.push({
      dayOfWeek,
      slotStart: padHM(match[2]),
      slotEnd: padHM(match[3]),
    });
  }
  return slots;
}

/**
 * Trích xuất cả khung giờ cụ thể "(HH:MM - HH:MM)" lẫn ca buổi chung chung ("Sáng/Chiều/Tối Thứ 2..7/CN")
 * để chống trùng lịch giữa các đơn ứng tuyển / yêu cầu chỉ mới ghi ca học dự kiến.
 * Quy ước khung giờ mặc định khi không ghi giờ cụ thể:
 *  - Sáng: 07:00 - 12:00
 *  - Chiều: 13:00 - 18:00
 *  - Tối: 18:00 - 22:00
 */
export function parseScheduleNotesSlotsWithShifts(scheduleNotes?: string | null): SimpleScheduleSlot[] {
  if (!scheduleNotes) return [];
  const exactSlots = parseScheduleNotesSlots(scheduleNotes);
  if (exactSlots.length > 0) return exactSlots;

  const shiftWindows: Record<string, [string, string]> = {
    sáng: ['07:00', '12:00'],
    trưa: ['11:30', '14:00'],
    'chiều tối': ['17:00', '19:30'],
    chiều: ['13:00', '18:00'],
    tối: ['18:00', '22:00'],
  };

  const slots: SimpleScheduleSlot[] = [];
  const seen = new Set<string>();
  const shiftRegex = /(Chiều\s*tối|Sáng|Trưa|Chiều|Tối)\s*(Thứ\s*[2-7]|Chủ\s*Nhật|T[2-7]|CN)/gi;
  let match: RegExpExecArray | null;

  while ((match = shiftRegex.exec(scheduleNotes)) !== null) {
    const shiftKey = match[1].replace(/\s+/g, ' ').trim().toLowerCase();
    const window = shiftWindows[shiftKey];
    if (!window) continue;

    const rawDay = match[2].replace(/\s+/g, '').toLowerCase();
    let dayOfWeek = 2;
    if (rawDay === 'chủnhật' || rawDay === 'cn') {
      dayOfWeek = 8;
    } else {
      const digit = parseInt(rawDay.replace(/[^\d]/g, ''), 10);
      if (digit >= 2 && digit <= 7) dayOfWeek = digit;
    }
    const key = `${dayOfWeek}:${window[0]}-${window[1]}`;
    if (!seen.has(key)) {
      seen.add(key);
      slots.push({ dayOfWeek, slotStart: window[0], slotEnd: window[1] });
    }
  }
  return slots;
}

/**
 * Kiểm tra xem 2 tập slot có giao nhau theo thứ và khung giờ (hoặc ca buổi) hay không.
 * Trả về mô tả tiếng Việt ngắn gọn nếu trùng, hoặc null nếu không trùng.
 */
export function findSlotListOverlap(
  existingSlots: SimpleScheduleSlot[],
  candidateSlots: SimpleScheduleSlot[],
  existingLabel?: string,
): string | null {
  for (const cand of candidateSlots) {
    let candDay: number;
    try {
      candDay = normalizeDayOfWeek(cand.dayOfWeek);
    } catch {
      continue;
    }
    const candStart = parseTimeToMinutes(cand.slotStart);
    const candEnd = parseTimeToMinutes(cand.slotEnd);

    for (const ex of existingSlots) {
      let exDay: number;
      try {
        exDay = normalizeDayOfWeek(ex.dayOfWeek);
      } catch {
        continue;
      }
      if (candDay !== exDay) continue;

      const exStart = parseTimeToMinutes(ex.slotStart);
      const exEnd = parseTimeToMinutes(ex.slotEnd);
      if (timeRangesOverlap(candStart, candEnd, exStart, exEnd)) {
        const dayStr = dayLabelFromCanonical(candDay);
        const slotDesc =
          cand.slotStart === ex.slotStart && cand.slotEnd === ex.slotEnd
            ? `${ex.slotStart} – ${ex.slotEnd}`
            : `${cand.slotStart}–${cand.slotEnd} vs ${ex.slotStart}–${ex.slotEnd}`;
        return existingLabel
          ? `Trùng lịch vào ${dayStr} (${slotDesc}) với ${existingLabel}`
          : `Trùng lịch vào ${dayStr} (${slotDesc})`;
      }
    }
  }
  return null;
}

/**
 * Kiểm tra xem danh sách slot mới có tự chồng chéo nhau hoặc trùng với danh sách lịch cố định hiện có hay không.
 */
export function findScheduleOverlap(
  existingSchedules: Array<{
    dayOfWeek: number;
    slotStart: string;
    slotEnd: string;
    class?: {
      tutorRequest?: { subject?: string | null } | null;
      student?: { fullName?: string | null } | null;
      tutor?: { fullName?: string | null } | null;
    } | null;
  }>,
  candidateSlots: SimpleScheduleSlot[],
): string | null {
  // 1. Tự kiểm tra trùng chéo nội bộ trong danh sách candidateSlots
  for (let i = 0; i < candidateSlots.length; i++) {
    const a = candidateSlots[i];
    const aStart = parseTimeToMinutes(a.slotStart);
    const aEnd = parseTimeToMinutes(a.slotEnd);
    if (aEnd <= aStart) {
      return `Khung giờ ${dayLabelFromCanonical(normalizeDayOfWeek(a.dayOfWeek))} (${a.slotStart} - ${a.slotEnd}) không hợp lệ (giờ kết thúc phải sau giờ bắt đầu).`;
    }
    for (let j = i + 1; j < candidateSlots.length; j++) {
      const b = candidateSlots[j];
      if (normalizeDayOfWeek(a.dayOfWeek) === normalizeDayOfWeek(b.dayOfWeek)) {
        const bStart = parseTimeToMinutes(b.slotStart);
        const bEnd = parseTimeToMinutes(b.slotEnd);
        if (timeRangesOverlap(aStart, aEnd, bStart, bEnd)) {
          return `Hai khung giờ trong cùng ngày ${dayLabelFromCanonical(normalizeDayOfWeek(a.dayOfWeek))} đang bị trùng nhau (${a.slotStart}-${a.slotEnd} và ${b.slotStart}-${b.slotEnd}).`;
        }
      }
    }
  }

  // 2. So khớp với các lịch hiện đang chạy
  for (const cand of candidateSlots) {
    const candDay = normalizeDayOfWeek(cand.dayOfWeek);
    const candStart = parseTimeToMinutes(cand.slotStart);
    const candEnd = parseTimeToMinutes(cand.slotEnd);

    for (const ex of existingSchedules) {
      const exDay = normalizeDayOfWeek(ex.dayOfWeek);
      if (candDay !== exDay) continue;

      const exStart = parseTimeToMinutes(ex.slotStart);
      const exEnd = parseTimeToMinutes(ex.slotEnd);
      if (timeRangesOverlap(candStart, candEnd, exStart, exEnd)) {
        const dayStr = dayLabelFromCanonical(candDay);
        const subjectStr = ex.class?.tutorRequest?.subject || 'một lớp khác';
        return `Trùng lịch vào ${dayStr} (${ex.slotStart} – ${ex.slotEnd}) với lớp môn ${subjectStr}!`;
      }
    }
  }

  return null;
}
