const BANK_BIN_MAP: Record<string, string> = {
  vietcombank: 'VCB',
  vcb: 'VCB',
  techcombank: 'TCB',
  tcb: 'TCB',
  bidv: 'BIDV',
  vietinbank: 'ICB',
  icb: 'ICB',
  agribank: 'VBA',
  mbbank: 'MB',
  mb: 'MB',
  acb: 'ACB',
  vpbank: 'VPB',
  tpbank: 'TPB',
  sacombank: 'STB',
};

export function resolveVietQrBankCode(bankName?: string | null): string {
  const raw = (bankName || '').toLowerCase().replace(/\s+/g, '');
  for (const [key, code] of Object.entries(BANK_BIN_MAP)) {
    if (raw.includes(key)) return code;
  }
  return 'VCB';
}

/**
 * Sinh đường dẫn ảnh VietQR động chuẩn img.vietqr.io (không cần thư viện ngoài).
 */
export function buildVietQrUrl(params: {
  bankName?: string | null;
  accountNumber?: string | null;
  accountHolder?: string | null;
  amount: number;
  addInfo: string;
}): string | null {
  const acc = (params.accountNumber || '').replace(/\s+/g, '');
  if (!acc) return null;
  const bankCode = resolveVietQrBankCode(params.bankName);
  const amount = Math.max(0, Math.round(Number(params.amount) || 0));
  const query = new URLSearchParams({
    amount: String(amount),
    addInfo: params.addInfo.slice(0, 50),
  });
  if (params.accountHolder) {
    query.set('accountName', params.accountHolder);
  }
  return `https://img.vietqr.io/image/${encodeURIComponent(bankCode)}-${encodeURIComponent(acc)}-compact2.png?${query.toString()}`;
}
