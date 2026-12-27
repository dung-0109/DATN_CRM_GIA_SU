export const SUBJECT_LIST = [
  'Toán',
  'Tiếng Việt / Ngữ Văn',
  'Tiếng Anh',
  'Vật Lý',
  'Hóa Học',
  'Sinh Học',
  'Lịch Sử',
  'Địa Lý',
  'Tin Học',
  'Rèn chữ / Tiền tiểu học',
  'Luyện thi IELTS / TOEIC',
] as const;

export const TUTOR_GRADE_OPTIONS = [
  'Tiểu học (Lớp 1-5)',
  'Lớp 1',
  'Lớp 2',
  'Lớp 3',
  'Lớp 4',
  'Lớp 5',
  'Lớp 6',
  'Lớp 7',
  'Lớp 8',
  'Lớp 9',
  'Lớp 10',
  'Lớp 11',
  'Lớp 12',
  'Ôn thi Đại học',
  'Giao tiếp / Đi làm',
] as const;

export function formatGradeLabel(raw?: string | number | null): string {
  if (raw === null || raw === undefined) return '';
  const text = String(raw).trim();
  if (!text) return '';
  return /^lớp\b/i.test(text) ? text : `Lớp ${text}`;
}
