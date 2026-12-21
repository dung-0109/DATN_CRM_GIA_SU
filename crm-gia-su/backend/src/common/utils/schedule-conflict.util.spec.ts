import {
  findScheduleOverlap,
  isValidVnDayOfWeek,
  normalizeDayOfWeek,
  parseScheduleNotesSlots,
} from './schedule-conflict.util';

describe('TC-07: Chuẩn hóa dayOfWeek (chuẩn VN 2..8) & chống trùng lịch', () => {
  it('ánh xạ đúng Thứ 2..7 và Chủ Nhật (8 hoặc 0) sang JS getDay()', () => {
    expect(normalizeDayOfWeek(2)).toBe(1); // Thứ 2
    expect(normalizeDayOfWeek(3)).toBe(2); // Thứ 3
    expect(normalizeDayOfWeek(4)).toBe(3); // Thứ 4
    expect(normalizeDayOfWeek(5)).toBe(4); // Thứ 5
    expect(normalizeDayOfWeek(6)).toBe(5); // Thứ 6
    expect(normalizeDayOfWeek(7)).toBe(6); // Thứ 7
    expect(normalizeDayOfWeek(8)).toBe(0); // Chủ Nhật
    expect(normalizeDayOfWeek(0)).toBe(0); // tương thích ngược CN
  });

  it('từ chối dayOfWeek = 1 để không nhầm Thứ 2 và Thứ 3', () => {
    expect(isValidVnDayOfWeek(1)).toBe(false);
    expect(isValidVnDayOfWeek(2)).toBe(true);
    expect(isValidVnDayOfWeek(8)).toBe(true);
    expect(() => normalizeDayOfWeek(1)).toThrow();
  });

  it('phát hiện trùng lịch chính xác giữa Thứ 3 và không nhầm với Thứ 2', () => {
    const existing = [
      { dayOfWeek: 2, slotStart: '19:00', slotEnd: '20:30', class: { tutorRequest: { subject: 'Toán' } } },
    ];
    // Thứ 3 cùng khung giờ -> KHÔNG trùng
    expect(
      findScheduleOverlap(existing, [{ dayOfWeek: 3, slotStart: '19:00', slotEnd: '20:30' }]),
    ).toBeNull();
    // Thứ 2 gối 30 phút -> TRÙNG
    expect(
      findScheduleOverlap(existing, [{ dayOfWeek: 2, slotStart: '20:00', slotEnd: '21:30' }]),
    ).toContain('Trùng lịch');
    // Thứ 2 liền kề (20:30 - 22:00) -> KHÔNG trùng
    expect(
      findScheduleOverlap(existing, [{ dayOfWeek: 2, slotStart: '20:30', slotEnd: '22:00' }]),
    ).toBeNull();
  });

  it('từ chối giờ kết thúc nhỏ hơn hoặc bằng giờ bắt đầu', () => {
    expect(
      findScheduleOverlap([], [{ dayOfWeek: 4, slotStart: '21:00', slotEnd: '19:00' }]),
    ).toContain('không hợp lệ');
  });

  it('parse đúng khung giờ từ scheduleNotes có Chủ Nhật', () => {
    const slots = parseScheduleNotesSlots(
      'Thời lượng: 90 phút/buổi | Ca rảnh: Thứ 3 (19:30 - 21:00); Chủ Nhật (09:00 - 10:30)',
    );
    expect(slots).toEqual([
      { dayOfWeek: 3, slotStart: '19:30', slotEnd: '21:00' },
      { dayOfWeek: 8, slotStart: '09:00', slotEnd: '10:30' },
    ]);
  });
});
