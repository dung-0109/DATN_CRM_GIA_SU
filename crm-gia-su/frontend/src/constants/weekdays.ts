export const VN_DAY_LABELS: Record<number, string> = {
  0: 'Chủ Nhật',
  1: 'Chủ Nhật',
  2: 'Thứ 2',
  3: 'Thứ 3',
  4: 'Thứ 4',
  5: 'Thứ 5',
  6: 'Thứ 6',
  7: 'Thứ 7',
  8: 'Chủ Nhật',
};

export const TIMETABLE_SHIFTS = [
  { key: 'SANG', label: 'Sáng', slotStart: '07:00', slotEnd: '12:00', range: '07:00 - 12:00' },
  { key: 'CHIEU', label: 'Chiều', slotStart: '13:00', slotEnd: '18:00', range: '13:00 - 18:00' },
  { key: 'TOI', label: 'Tối', slotStart: '18:00', slotEnd: '22:00', range: '18:00 - 22:00' },
] as const;

export const TIMETABLE_DAYS = [
  { dayOfWeek: 2, label: 'Thứ 2', short: 'T2' },
  { dayOfWeek: 3, label: 'Thứ 3', short: 'T3' },
  { dayOfWeek: 4, label: 'Thứ 4', short: 'T4' },
  { dayOfWeek: 5, label: 'Thứ 5', short: 'T5' },
  { dayOfWeek: 6, label: 'Thứ 6', short: 'T6' },
  { dayOfWeek: 7, label: 'Thứ 7', short: 'T7' },
  { dayOfWeek: 8, label: 'CN', short: 'CN' },
] as const;
