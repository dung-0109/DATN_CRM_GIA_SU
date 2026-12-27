export interface VietnamBankOption {
  code: string;
  name: string;
}

export const VIETNAM_BANKS: VietnamBankOption[] = [
  { code: 'MB', name: 'MB Bank (Quân Đội)' },
  { code: 'VCB', name: 'Vietcombank' },
  { code: 'TCB', name: 'Techcombank' },
  { code: 'BIDV', name: 'BIDV' },
  { code: 'ICB', name: 'VietinBank' },
  { code: 'ACB', name: 'ACB (Á Châu)' },
  { code: 'VPB', name: 'VPBank' },
  { code: 'TPB', name: 'TPBank' },
  { code: 'VBA', name: 'Agribank' },
  { code: 'STB', name: 'Sacombank' },
  { code: 'VIB', name: 'VIB (Quốc Tế)' },
  { code: 'HDB', name: 'HDBank' },
  { code: 'OCB', name: 'OCB (Phương Đông)' },
  { code: 'MSB', name: 'MSB (Hàng Hải)' },
  { code: 'SHB', name: 'SHB' },
  { code: 'LPB', name: 'LPBank' },
  { code: 'EIB', name: 'Eximbank' },
  { code: 'SEAB', name: 'SeABank' },
  { code: 'NAB', name: 'Nam A Bank' },
  { code: 'CAKE', name: 'CAKE by VPBank' },
];

export interface DepositBankConfig {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
  isConfigured?: boolean;
  updatedAt?: string | null;
}

export const DEFAULT_DEPOSIT_BANK_CONFIG: DepositBankConfig = {
  bankName: 'MB Bank (Quân Đội)',
  bankCode: 'MB',
  accountNumber: '0901234567',
  accountHolder: 'TRUNG TAM GIA SU SNEAT TUTOR',
  isConfigured: false,
  updatedAt: null,
};

const BANK_BIN_MAP: Record<string, string> = {
  vietcombank: 'VCB',
  vcb: 'VCB',
  techcombank: 'TCB',
  tcb: 'TCB',
  bidv: 'BIDV',
  vietinbank: 'ICB',
  icb: 'ICB',
  agribank: 'VBA',
  vba: 'VBA',
  mbbank: 'MB',
  quandoi: 'MB',
  mb: 'MB',
  acb: 'ACB',
  vpbank: 'VPB',
  vpb: 'VPB',
  tpbank: 'TPB',
  tpb: 'TPB',
  sacombank: 'STB',
  stb: 'STB',
  vib: 'VIB',
  hdbank: 'HDB',
  hdb: 'HDB',
  ocb: 'OCB',
  msb: 'MSB',
  shb: 'SHB',
  lpbank: 'LPB',
  lpb: 'LPB',
  eximbank: 'EIB',
  eib: 'EIB',
  seabank: 'SEAB',
  seab: 'SEAB',
  namabank: 'NAB',
  nab: 'NAB',
  cake: 'CAKE',
};

const SORTED_BANK_ENTRIES = Object.entries(BANK_BIN_MAP).sort((a, b) => b[0].length - a[0].length);

export function resolveVietQrBankCode(bankName?: string | null, explicitCode?: string | null): string | null {
  if (explicitCode && explicitCode.trim()) {
    return explicitCode.trim().toUpperCase();
  }
  const normalized = (bankName || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();
  const compact = normalized.replace(/[^a-z0-9]/g, '');
  if (!compact) return null;

  const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean);
  for (const [key, code] of SORTED_BANK_ENTRIES) {
    if (key.length <= 3) {
      // Mã ngắn (mb, vcb, stb, eib...) chỉ khớp nguyên từ để tránh 'sacombank'/'eximbank' dính 'mb'
      if (tokens.includes(key) || compact === key) return code;
    } else if (compact.includes(key)) {
      return code;
    }
  }
  return null;
}

/**
 * Sinh đường dẫn ảnh VietQR động chuẩn img.vietqr.io (không cần thư viện ngoài).
 * Trả về null nếu thiếu STK hoặc không xác định được mã ngân hàng hợp lệ (tránh chuyển nhầm ngân hàng).
 */
export function buildVietQrUrl(params: {
  bankName?: string | null;
  bankCode?: string | null;
  accountNumber?: string | null;
  accountHolder?: string | null;
  amount?: number;
  addInfo?: string;
}): string | null {
  const acc = (params.accountNumber || '').replace(/\s+/g, '');
  if (!acc) return null;
  const bankCode = resolveVietQrBankCode(params.bankName, params.bankCode);
  if (!bankCode) return null;
  const amount = Math.max(0, Math.round(Number(params.amount) || 0));
  const query = new URLSearchParams();
  if (amount > 0) {
    query.set('amount', String(amount));
  }
  if (params.addInfo && params.addInfo.trim()) {
    query.set('addInfo', params.addInfo.trim().slice(0, 50));
  }
  if (params.accountHolder) {
    query.set('accountName', params.accountHolder);
  }
  const qs = query.toString();
  return `https://img.vietqr.io/image/${encodeURIComponent(bankCode)}-${encodeURIComponent(acc)}-compact2.png${qs ? `?${qs}` : ''}`;
}
