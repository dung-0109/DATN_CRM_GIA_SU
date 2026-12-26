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

export function resolveVietQrBankCode(bankName?: string | null, explicitCode?: string | null): string {
  if (explicitCode && explicitCode.trim()) {
    return explicitCode.trim().toUpperCase();
  }
  const raw = (bankName || '').toLowerCase().replace(/\s+/g, '');
  for (const [key, code] of Object.entries(BANK_BIN_MAP)) {
    if (raw.includes(key)) return code;
  }
  return 'MB';
}

/**
 * Sinh đường dẫn ảnh VietQR động chuẩn img.vietqr.io (không cần thư viện ngoài).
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
