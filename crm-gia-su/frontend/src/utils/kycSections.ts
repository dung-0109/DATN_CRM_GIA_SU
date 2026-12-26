export const KYC_SECTIONS = [
  { key: 'a1-personal', label: 'A1. Thông tin cá nhân' },
  { key: 'a2-contact', label: 'A2. Liên hệ' },
  { key: 'a3-address', label: 'A3. Địa chỉ & khu vực dạy' },
  { key: 'b1-exp', label: 'B1. Kinh nghiệm & thành tích' },
  { key: 'b2-edu', label: 'B2. Học vấn' },
  { key: 'b3-teaching', label: 'B3. Thông tin & môn dạy' },
  { key: 'b4-schedule', label: 'B4. Lịch dạy (3×8)' },
  { key: 'c1-identity', label: 'C1. Ảnh đại diện & CCCD' },
  { key: 'c2-docs', label: 'C2. Bằng cấp & bằng khen' },
] as const;

export type KycSectionKey = (typeof KYC_SECTIONS)[number]['key'];

export const getKycSectionLabel = (key: string): string => {
  const found = KYC_SECTIONS.find((s) => s.key === key);
  return found ? found.label : key;
};
