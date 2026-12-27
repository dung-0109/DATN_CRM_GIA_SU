export interface StatusBadgeMeta {
  label: string;
  cls: string;
}

export const CLASS_STATUS_META: Record<string, StatusBadgeMeta> = {
  TEACHING: { label: 'Đang giảng dạy', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  OPEN: { label: 'Đang giảng dạy', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  TRIAL: { label: 'Đang dạy thử', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  DEPOSIT: { label: 'Chờ nộp cọc', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  PAUSED: { label: 'Tạm ngưng', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  CLOSED: { label: 'Đã kết thúc', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export const SESSION_STATUS_META: Record<string, StatusBadgeMeta> = {
  CONFIRMED: { label: 'Đã xác nhận', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ATTENDED: { label: 'Chờ PH xác nhận', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  SCHEDULED: { label: 'Sắp diễn ra', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  DISPUTED: { label: 'Đang khiếu nại', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
  CANCELLED_BY_TUTOR: { label: 'GS báo nghỉ', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
  CANCELLED_BY_STUDENT: { label: 'HS báo nghỉ', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
};

export const KYC_STATUS_META: Record<string, StatusBadgeMeta> = {
  PENDING_REVIEW: { label: 'Chờ thẩm định', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  APPROVED: { label: 'Đã phê duyệt', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  NEED_UPDATE: { label: 'Cần bổ sung', cls: 'bg-orange-50 text-orange-700 border-orange-200' },
  REJECTED: { label: 'Từ chối', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export const SLIP_STATUS_LABELS: Record<string, string> = {
  PENDING_TRANSFER: 'Chờ Admin chuyển khoản',
  TRANSFERRED: 'Chờ gia sư xác nhận',
  COMPLETED: 'Hoàn tất',
  DISPUTED: 'Đang khiếu nại',
};
