import rawLocations from './vietnamLocations.json';

export interface VietnamProvince {
  name: string;
  rawName: string;
  districts: string[];
}

const PRIORITY_PROVINCES = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ'];

const allRaw = rawLocations as VietnamProvince[];

export const VIETNAM_PROVINCES: VietnamProvince[] = [
  ...PRIORITY_PROVINCES.map((p) => allRaw.find((item) => item.name === p)).filter(Boolean) as VietnamProvince[],
  ...allRaw
    .filter((item) => !PRIORITY_PROVINCES.includes(item.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'vi')),
];

export const PROVINCE_NAMES: string[] = VIETNAM_PROVINCES.map((p) => p.name);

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
