import rawLocations from './vietnamLocations.json';

export interface VietnamProvince {
  name: string;
  rawName: string;
  districts: string[];
}

const PRIORITY_PROVINCES = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Huế', 'Cần Thơ'];

const allRaw = rawLocations as VietnamProvince[];

export const VIETNAM_PROVINCES: VietnamProvince[] = [
  ...PRIORITY_PROVINCES.map((p) => allRaw.find((item) => item.name === p)).filter(Boolean) as VietnamProvince[],
  ...allRaw
    .filter((item) => !PRIORITY_PROVINCES.includes(item.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'vi')),
];

export const PROVINCE_NAMES: string[] = VIETNAM_PROVINCES.map((p) => p.name);

// Ánh xạ tên viết tắt & tên 29 tỉnh cũ trước sáp nhập 2025 (Nghị quyết 202/2025/QH15) sang 34 tỉnh/thành phố mới
const PROVINCE_ALIAS_MAP: Record<string, string> = {
  'hcm': 'TP. Hồ Chí Minh',
  'tphcm': 'TP. Hồ Chí Minh',
  'tp hcm': 'TP. Hồ Chí Minh',
  'tp.hcm': 'TP. Hồ Chí Minh',
  'ho chi minh': 'TP. Hồ Chí Minh',
  'hồ chí minh': 'TP. Hồ Chí Minh',
  'tp hồ chí minh': 'TP. Hồ Chí Minh',
  'tp. hồ chí minh': 'TP. Hồ Chí Minh',
  'thành phố hồ chí minh': 'TP. Hồ Chí Minh',
  'hn': 'Hà Nội',
  'ha noi': 'Hà Nội',
  'hà nội': 'Hà Nội',
  'tp hà nội': 'Hà Nội',
  'tp. hà nội': 'Hà Nội',
  'thành phố hà nội': 'Hà Nội',
  'da nang': 'Đà Nẵng',
  'đà nẵng': 'Đà Nẵng',
  'thành phố đà nẵng': 'Đà Nẵng',
  'thừa thiên huế': 'Huế',
  'thua thien hue': 'Huế',
  'tp huế': 'Huế',
  'thành phố huế': 'Huế',
  // 29 tỉnh sáp nhập vào tỉnh/thành phố mới
  'hà giang': 'Tuyên Quang',
  'yên bái': 'Lào Cai',
  'bắc kạn': 'Thái Nguyên',
  'vĩnh phúc': 'Phú Thọ',
  'hòa bình': 'Phú Thọ',
  'hoà bình': 'Phú Thọ',
  'bắc giang': 'Bắc Ninh',
  'thái bình': 'Hưng Yên',
  'hải dương': 'Hải Phòng',
  'hà nam': 'Ninh Bình',
  'nam định': 'Ninh Bình',
  'quảng bình': 'Quảng Trị',
  'quảng nam': 'Đà Nẵng',
  'kon tum': 'Quảng Ngãi',
  'bình định': 'Gia Lai',
  'phú yên': 'Đắk Lắk',
  'ninh thuận': 'Khánh Hòa',
  'đắk nông': 'Lâm Đồng',
  'bình thuận': 'Lâm Đồng',
  'long an': 'Tây Ninh',
  'bình phước': 'Đồng Nai',
  'bình dương': 'TP. Hồ Chí Minh',
  'bà rịa - vũng tàu': 'TP. Hồ Chí Minh',
  'bà rịa vũng tàu': 'TP. Hồ Chí Minh',
  'bến tre': 'Vĩnh Long',
  'trà vinh': 'Vĩnh Long',
  'tiền giang': 'Đồng Tháp',
  'sóc trăng': 'Cần Thơ',
  'hậu giang': 'Cần Thơ',
  'kiên giang': 'An Giang',
  'bạc liêu': 'Cà Mau',
};

const stripAdminPrefix = (val: string) =>
  val
    .trim()
    .toLowerCase()
    .replace(/^(thành phố|tp\.?|tỉnh|quận|huyện|thị xã|tx\.?)\s+/i, '')
    .trim();

export function normalizeProvinceName(raw?: string | null): string {
  if (!raw) return '';
  const cleaned = raw.trim();
  const lower = cleaned.toLowerCase();
  if (PROVINCE_ALIAS_MAP[lower]) return PROVINCE_ALIAS_MAP[lower];
  const stripped = stripAdminPrefix(cleaned);
  if (PROVINCE_ALIAS_MAP[stripped]) return PROVINCE_ALIAS_MAP[stripped];

  const found = VIETNAM_PROVINCES.find(
    (p) =>
      p.name.toLowerCase() === lower ||
      p.rawName.toLowerCase() === lower ||
      stripAdminPrefix(p.name) === stripAdminPrefix(cleaned),
  );
  return found ? found.name : cleaned;
}

export function getDistrictsByProvince(province?: string | null): string[] {
  const norm = normalizeProvinceName(province);
  if (!norm) return [];
  const found = VIETNAM_PROVINCES.find((p) => p.name === norm);
  return found ? found.districts : [];
}

export function normalizeDistrictName(raw?: string | null, province?: string | null): string {
  if (!raw) return '';
  const cleaned = raw.trim();
  const districts = getDistrictsByProvince(province);
  if (districts.length === 0) return cleaned;
  const lower = cleaned.toLowerCase();
  const stripped = stripAdminPrefix(cleaned);
  const found = districts.find(
    (d) => d.toLowerCase() === lower || stripAdminPrefix(d) === stripped,
  );
  return found || cleaned;
}

export function isSameAreaText(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false;
  return stripAdminPrefix(a) === stripAdminPrefix(b);
}
