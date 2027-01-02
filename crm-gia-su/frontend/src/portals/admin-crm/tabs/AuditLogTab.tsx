import { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Loader,
  Download,
  User,
  Globe,
  ArrowRight,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import { formatDate, formatDateTime, toLocalDateKey } from '../../../utils/date';
import DateInput from '../../../components/DateInput';

const ACTION_BADGE_MAP: Record<string, { label: string; cls: string }> = {
  USER_LOCK: { label: 'Khóa tài khoản', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  USER_UNLOCK: { label: 'Mở khóa tài khoản', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  TUTOR_KYC_REVIEW: { label: 'Duyệt hồ sơ KYC', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  APPROVE_TUTOR_KYC: { label: 'Duyệt hồ sơ KYC', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  TUTOR_CHANGE_APPROVE: { label: 'Duyệt sửa hồ sơ GS', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  TUTOR_CHANGE_REJECT: { label: 'Từ chối sửa hồ sơ GS', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  TUTOR_PROFILE_CHANGE_WITHDRAW: { label: 'GS rút YC sửa hồ sơ', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  TUTOR_REQUEST_PUBLISHED: { label: 'Duyệt đăng bảng tin', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  PUBLISH_REQUEST: { label: 'Duyệt đăng bảng tin', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  TUTOR_REQUEST_UNPUBLISHED: { label: 'Gỡ khỏi bảng tin', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  TUTOR_REQUEST_REJECTED: { label: 'Từ chối yêu cầu', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  DEPOSIT_CONFIRM: { label: 'Xác nhận nhận cọc', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CONFIRM_DEPOSIT: { label: 'Xác nhận nhận cọc', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  DEPOSIT_REJECT: { label: 'Từ chối biên lai cọc', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  TRIAL_VERDICT: { label: 'Phân xử dạy thử', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  CLASS_CLOSED: { label: 'Đóng lớp học', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  WARRANTY_RESOLVED: { label: 'Xử lý Hủy / Đổi GS', cls: 'bg-orange-50 text-orange-700 border-orange-200' },
  REFUND_TRANSFERRED: { label: 'Chuyển khoản hoàn cọc', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  TRANSFER_REFUND_SLIP: { label: 'Chuyển khoản hoàn cọc', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  REFUND_DISPUTE_RESOLVED: { label: 'Xử lý KN hoàn cọc', cls: 'bg-teal-50 text-teal-700 border-teal-200' },
  DEPOSIT_BANK_CONFIG_UPDATED: { label: 'Cấu hình TK nhận cọc', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  SESSION_DISPUTE_RESOLVED: { label: 'Xử lý KN ca dạy', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
};

type AuditCategory = 'ALL' | 'ACCOUNT_KYC' | 'MATCHING' | 'CLASS_DISPUTE' | 'FINANCE';

const AUDIT_TABS: Array<{ key: AuditCategory; label: string }> = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'ACCOUNT_KYC', label: 'Tài khoản & KYC' },
  { key: 'MATCHING', label: 'Ghép lớp & Dạy thử' },
  { key: 'CLASS_DISPUTE', label: 'Lớp học & Khiếu nại' },
  { key: 'FINANCE', label: 'Tài chính & Hoàn cọc' },
];

const FINANCE_ACTIONS = new Set([
  'DEPOSIT_CONFIRM',
  'CONFIRM_DEPOSIT',
  'DEPOSIT_REJECT',
  'REFUND_TRANSFERRED',
  'TRANSFER_REFUND_SLIP',
  'REFUND_DISPUTE_RESOLVED',
  'DEPOSIT_BANK_CONFIG_UPDATED',
]);

const getLogCategory = (log: any): Exclude<AuditCategory, 'ALL'> => {
  const entity = String(log.entityType || '');
  const action = String(log.action || '');
  if (entity === 'RefundSlip' || FINANCE_ACTIONS.has(action)) return 'FINANCE';
  if (entity === 'User' || entity === 'Tutor' || entity === 'TutorProfileChangeRequest') return 'ACCOUNT_KYC';
  if (entity === 'Class' || entity === 'WarrantyClaim' || entity === 'Session') return 'CLASS_DISPUTE';
  return 'MATCHING';
};

const ENTITY_LABELS: Record<string, string> = {
  User: 'Tài khoản',
  Tutor: 'Hồ sơ gia sư',
  TutorProfileChangeRequest: 'Yêu cầu sửa hồ sơ GS',
  TutorRequest: 'Yêu cầu ghép lớp',
  Class: 'Lớp học',
  WarrantyClaim: 'Yêu cầu Hủy / Đổi GS',
  RefundSlip: 'Phiếu hoàn cọc',
  Session: 'Buổi học',
  SystemSetting: 'Cấu hình hệ thống',
};

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Quản trị viên',
  TUTOR: 'Gia sư',
  PARENT: 'Phụ huynh',
};

const FIELD_LABELS: Record<string, string> = {
  status: 'Trạng thái',
  approvalStatus: 'Trạng thái duyệt KYC',
  isActive: 'Trạng thái hoạt động',
  reason: 'Lý do',
  note: 'Ghi chú',
  notes: 'Ghi chú',
  amount: 'Số tiền',
  rejectReason: 'Lý do từ chối',
  verdict: 'Kết luận phân xử',
  action: 'Quyết định xử lý',
  decision: 'Quyết định',
  resolution: 'Hướng xử lý',
  faultType: 'Xác định lỗi',
  appliedKarmaPenalty: 'Trừ điểm uy tín',
  cancelledFutureSessions: 'Buổi sắp tới đã hủy',
  depositPaid: 'Đã nộp cọc',
  depositAmount: 'Số tiền cọc',
  transferTxCode: 'Mã giao dịch',
  refundSlipId: 'Phiếu hoàn cọc',
  newTutorRequestId: 'Yêu cầu ghép mới',
  tutorId: 'Mã gia sư',
  version: 'Phiên bản cập nhật',
  outcome: 'Kết quả phân xử',
  sections: 'Mục yêu cầu bổ sung',
  fullName: 'Họ và tên',
  university: 'Trường học',
  major: 'Chuyên ngành',
  bio: 'Giới thiệu',
  hourlyRateMin: 'Học phí tối thiểu',
  bankName: 'Ngân hàng',
  accountNumber: 'Số tài khoản',
  accountHolder: 'Chủ tài khoản',
};

const VALUE_LABELS: Record<string, string> = {
  // Statuses
  PENDING: 'Chờ xử lý',
  PENDING_REVIEW: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Từ chối',
  NEED_UPDATE: 'Yêu cầu bổ sung',
  NEW: 'Chờ duyệt đăng',
  PUBLISHED: 'Đã đăng bảng tin',
  CONSULTING: 'Đang ghép / Dạy thử',
  MATCHED: 'Đã thành lớp',
  CANCELLED: 'Đã hủy',
  TEACHING: 'Đang giảng dạy',
  CLOSED: 'Đã kết thúc',
  PENDING_TRANSFER: 'Chờ chuyển khoản',
  TRANSFERRED: 'Đã chuyển khoản',
  COMPLETED: 'Hoàn tất',
  DISPUTED: 'Đang khiếu nại',
  CONFIRMED: 'Đã xác nhận',
  ATTENDED: 'Chờ PH duyệt',
  SCHEDULED: 'Đã lên lịch',
  // Decisions / verdicts
  APPROVED_REPLACE: 'Duyệt đổi gia sư',
  REPLACE_TUTOR: 'Đổi gia sư mới',
  CLOSE_CLASS: 'Đóng lớp học',
  DISMISSED: 'Từ chối / Giữ nguyên lớp',
  DISMISS: 'Từ chối yêu cầu',
  FAILED_NO_FAULT: 'Không đạt — Không lỗi gia sư',
  FAILED_TUTOR_FAULT: 'Không đạt — Do lỗi gia sư',
  NO_TUTOR_FAULT: 'Không do lỗi gia sư',
  TUTOR_FAULT: 'Do lỗi gia sư',
  RESOLVED: 'Chốt hoàn tất',
  RETRY: 'Trả về chờ chuyển lại',
  RESOLVED_CONFIRM: 'Công nhận buổi học hợp lệ',
  RESOLVED_CANCEL: 'Hủy buổi học (lỗi GS)',
  ACTIVE: 'Đang hoạt động',
  BANNED: 'Đã khóa',
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const formatFieldLabel = (key: string) => FIELD_LABELS[key] || key;

const formatFieldValue = (key: string, val: any): string => {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') {
    if (key === 'isActive') return val ? 'Đang hoạt động' : 'Đã khóa';
    return val ? 'Có' : 'Không';
  }
  if (typeof val === 'number') {
    if (key.toLowerCase().includes('amount') || key.toLowerCase().includes('rate')) {
      return `${val.toLocaleString('vi-VN')} đ`;
    }
    if (key === 'appliedKarmaPenalty') return val > 0 ? `-${val} điểm` : '0 điểm';
    return String(val);
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return '—';
    return val.map((item) => VALUE_LABELS[String(item)] || String(item)).join(', ');
  }
  if (typeof val === 'object') {
    return JSON.stringify(val);
  }
  const str = String(val);
  if (VALUE_LABELS[str]) return VALUE_LABELS[str];
  if (UUID_REGEX.test(str)) return `#${str.slice(0, 8).toUpperCase()}`;
  return str;
};

interface DiffRow {
  key: string;
  label: string;
  before: string;
  after: string;
  changed: boolean;
}

const buildDiffRows = (oldValue: any, newValue: any): DiffRow[] => {
  const oldObj = oldValue && typeof oldValue === 'object' && !Array.isArray(oldValue) ? oldValue : {};
  const newObj = newValue && typeof newValue === 'object' && !Array.isArray(newValue) ? newValue : {};
  const keys = Array.from(new Set([...Object.keys(oldObj), ...Object.keys(newObj)]));

  // Ưu tiên hiển thị các trường quan trọng lên trước
  const priorityOrder = [
    'status',
    'approvalStatus',
    'isActive',
    'decision',
    'action',
    'verdict',
    'outcome',
    'resolution',
    'faultType',
    'appliedKarmaPenalty',
    'depositPaid',
    'depositAmount',
    'cancelledFutureSessions',
    'refundSlipId',
    'reason',
    'rejectReason',
    'note',
  ];
  keys.sort((a, b) => {
    const ia = priorityOrder.indexOf(a);
    const ib = priorityOrder.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

  return keys
    .filter((k) => {
      const ov = oldObj[k];
      const nv = newObj[k];
      return !(ov === null && nv === null) && !(ov === undefined && nv === null);
    })
    .map((k) => {
      const before = formatFieldValue(k, oldObj[k]);
      const after = formatFieldValue(k, newObj[k]);
      return {
        key: k,
        label: formatFieldLabel(k),
        before,
        after,
        changed: before !== after,
      };
    });
};

// Tạo câu tóm tắt ngắn gọn dễ đọc trực tiếp trên bảng
const buildSummary = (log: any): { transition?: { from: string; to: string }; detailText: string } => {
  const oldObj = log.oldValue && typeof log.oldValue === 'object' ? log.oldValue : {};
  const newObj = log.newValue && typeof log.newValue === 'object' ? log.newValue : {};

  // Kiểm tra chuyển đổi trạng thái chính (status / approvalStatus / isActive)
  let transition: { from: string; to: string } | undefined;
  for (const key of ['status', 'approvalStatus', 'isActive']) {
    if (oldObj[key] !== undefined && newObj[key] !== undefined && oldObj[key] !== newObj[key]) {
      transition = {
        from: formatFieldValue(key, oldObj[key]),
        to: formatFieldValue(key, newObj[key]),
      };
      break;
    }
  }

  const parts: string[] = [];
  if (newObj.verdict) parts.push(`Kết luận: ${formatFieldValue('verdict', newObj.verdict)}`);
  if (newObj.outcome) parts.push(formatFieldValue('outcome', newObj.outcome));
  if (newObj.decision && !transition) parts.push(`Quyết định: ${formatFieldValue('decision', newObj.decision)}`);
  if (newObj.resolution) parts.push(`Hướng xử lý: ${formatFieldValue('resolution', newObj.resolution)}`);
  if (newObj.faultType) parts.push(formatFieldValue('faultType', newObj.faultType));
  if (Number(newObj.appliedKarmaPenalty || 0) > 0) parts.push(`Trừ -${newObj.appliedKarmaPenalty} điểm uy tín`);
  if (newObj.refundSlipId) parts.push(`Tạo phiếu hoàn #${String(newObj.refundSlipId).slice(0, 8).toUpperCase()}`);
  if (newObj.depositPaid === true && oldObj.depositPaid === false) parts.push('Đã xác nhận nhận đủ tiền cọc');

  const noteText = newObj.reason || newObj.rejectReason || newObj.note || newObj.notes;
  if (noteText && typeof noteText === 'string') {
    parts.push(noteText.trim());
  }
  if (Number(newObj.depositAmount || 0) > 0) {
    parts.push(`Số tiền: ${Number(newObj.depositAmount).toLocaleString('vi-VN')} đ`);
  } else if (Number(newObj.amount || 0) > 0) {
    parts.push(`Số tiền: ${Number(newObj.amount).toLocaleString('vi-VN')} đ`);
  }

  if (!transition && parts.length === 0) {
    const rows = buildDiffRows(oldObj, newObj).filter((r) => r.after !== '—');
    if (rows.length > 0) {
      parts.push(rows.slice(0, 2).map((r) => `${r.label}: ${r.after}`).join(' • '));
    }
  }

  return {
    transition,
    detailText: parts.join(' • '),
  };
};

export default function AuditLogTab() {
  const [logs, setLogs] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<AuditCategory>('ALL');
  const [actionFilter, setActionFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [detailLog, setDetailLog] = useState<any | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/audit-logs?limit=200');
      setLogs(Array.isArray(res.data) ? res.data : []);
      setPage(1);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể tải nhật ký hệ thống');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const categoryLogs = useMemo(() => {
    if (activeCategory === 'ALL') return logs;
    return logs.filter((l) => getLogCategory(l) === activeCategory);
  }, [logs, activeCategory]);

  // Danh sách hành động theo đúng tab đang chọn (gom nhãn trùng nhau như PUBLISH_REQUEST / TUTOR_REQUEST_PUBLISHED)
  const actionLabelOptions = useMemo(() => {
    const labels = new Set<string>();
    categoryLogs.forEach((l) => {
      const lbl = ACTION_BADGE_MAP[l.action]?.label || l.action;
      if (lbl) labels.add(lbl);
    });
    return Array.from(labels);
  }, [categoryLogs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const fromMs = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null;
    const toMs = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

    return categoryLogs.filter((log) => {
      const actionLabelText = ACTION_BADGE_MAP[log.action]?.label || log.action || '';
      const matchAction = !actionFilter || actionLabelText === actionFilter;
      const createdMs = log.createdAt ? new Date(log.createdAt).getTime() : 0;
      const matchFrom = fromMs === null || createdMs >= fromMs;
      const matchTo = toMs === null || createdMs <= toMs;
      const entityLabel = (ENTITY_LABELS[log.entityType] || '').toLowerCase();
      const summary = buildSummary(log);
      const matchSearch =
        !q ||
        String(log.entityId || '').toLowerCase().includes(q) ||
        entityLabel.includes(q) ||
        actionLabelText.toLowerCase().includes(q) ||
        String(log.user?.fullName || '').toLowerCase().includes(q) ||
        String(log.user?.phone || '').toLowerCase().includes(q) ||
        String(log.ipAddress || '').toLowerCase().includes(q) ||
        summary.detailText.toLowerCase().includes(q);
      return matchAction && matchFrom && matchTo && matchSearch;
    });
  }, [categoryLogs, actionFilter, searchQuery, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pagedLogs = filteredLogs.slice(startIdx, startIdx + pageSize);
  const hasFilter = actionFilter !== '' || searchQuery.trim() !== '' || dateFrom !== '' || dateTo !== '';

  const maxBtns = 7;
  let btnStart = Math.max(1, safePage - 3);
  const btnEnd = Math.min(totalPages, btnStart + maxBtns - 1);
  if (btnEnd - btnStart + 1 < maxBtns) btnStart = Math.max(1, btnEnd - maxBtns + 1);
  const pageNumbers = Array.from({ length: btnEnd - btnStart + 1 }, (_, i) => btnStart + i);

  const handleExportCsv = () => {
    if (filteredLogs.length === 0) {
      toast.error('Không có dữ liệu để xuất CSV');
      return;
    }
    const escapeCsv = (val: any) => {
      let s = String(val ?? '');
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const headers = ['Thoi gian', 'Nguoi thuc hien', 'SDT', 'Hanh dong', 'Doi tuong', 'Ma doi tuong', 'Noi dung thay doi'];
    const rows = filteredLogs.map((log) => {
      const s = buildSummary(log);
      const content = [
        s.transition ? `${s.transition.from} -> ${s.transition.to}` : '',
        s.detailText,
      ]
        .filter(Boolean)
        .join(' | ');
      return [
        formatDateTime(log.createdAt),
        log.user?.fullName || 'Hệ thống',
        log.user?.phone || '',
        ACTION_BADGE_MAP[log.action]?.label || log.action,
        ENTITY_LABELS[log.entityType] || log.entityType,
        log.entityId ? `#${String(log.entityId).slice(0, 8).toUpperCase()}` : '',
        content,
      ];
    });
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nhat-ky-he-thong-${toLocalDateKey(new Date())}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã xuất ${filteredLogs.length} bản ghi nhật ký hệ thống`);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
      {/* Header đồng bộ các trang quản lý khác */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Nhật Ký Hệ Thống</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Theo dõi lịch sử thao tác quản trị, trạng thái thay đổi và truy vết người thực hiện
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Download size={13} /> Xuất Excel (.CSV)
          </button>
          <button
            type="button"
            onClick={() => fetchLogs()}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
          </button>
        </div>
      </div>

      {/* Tabs phân nhóm nghiệp vụ */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200">
        {AUDIT_TABS.map((tab) => {
          const isActive = activeCategory === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveCategory(tab.key);
                setActionFilter('');
                setPage(1);
              }}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 -mb-px transition-colors cursor-pointer ${
                isActive
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Thanh tìm kiếm & bộ lọc căn sát bên trái */}
      <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
        <div className="relative flex-1 min-w-[220px] sm:max-w-xs">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm người thao tác, hành động, mã, nội dung..."
            className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
        >
          <option value="">Tất cả hành động</option>
          {actionLabelOptions.map((label) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <span>Từ:</span>
          <DateInput
            value={dateFrom}
            onChange={(iso) => {
              setDateFrom(iso);
              setPage(1);
            }}
            className="w-36 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
          />
          <span>Đến:</span>
          <DateInput
            value={dateTo}
            onChange={(iso) => {
              setDateTo(iso);
              setPage(1);
            }}
            className="w-36 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
          />
        </div>

        {hasFilter && (
          <button
            type="button"
            onClick={() => {
              setActionFilter('');
              setSearchQuery('');
              setDateFrom('');
              setDateTo('');
              setPage(1);
            }}
            className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw size={12} /> Xóa lọc
          </button>
        )}
      </div>

      {/* Bảng 6 cột gọn gàng, đọc hiểu ngay bằng tiếng Việt */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-xs min-w-[900px]">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="px-4 py-3.5">Thời gian</th>
              <th className="px-4 py-3.5">Người thực hiện</th>
              <th className="px-4 py-3.5">Hành động</th>
              <th className="px-4 py-3.5">Đối tượng</th>
              <th className="px-4 py-3.5">Nội dung thay đổi</th>
              <th className="px-4 py-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-14 text-center text-slate-400">
                  <Loader size={20} className="animate-spin text-indigo-600 mx-auto mb-2" />
                  Đang tải nhật ký hệ thống...
                </td>
              </tr>
            ) : pagedLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-14 text-center text-slate-400">
                  {logs.length === 0
                    ? 'Chưa có nhật ký thao tác nào.'
                    : 'Không tìm thấy bản ghi nào khớp bộ lọc hiện tại.'}
                </td>
              </tr>
            ) : (
              pagedLogs.map((log) => {
                const badge = ACTION_BADGE_MAP[log.action] || {
                  label: log.action,
                  cls: 'bg-slate-100 text-slate-700 border-slate-200',
                };
                const summary = buildSummary(log);
                const createdDate = log.createdAt ? formatDate(log.createdAt) : '—';
                const createdFull = log.createdAt ? formatDateTime(log.createdAt) : '';
                const createdTime = createdFull.includes(' ') ? createdFull.split(' ')[0] : '';

                return (
                  <tr
                    key={log.id}
                    onClick={() => setDetailLog(log)}
                    className="hover:bg-slate-50/80 align-top cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-800">{createdDate}</div>
                      {createdTime && (
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5">{createdTime}</div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-bold text-slate-800">
                        {log.user?.fullName || 'Hệ thống tự động'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {log.user?.phone
                          ? `${ROLE_LABELS[log.user.role] || 'Admin'} • ${log.user.phone}`
                          : ROLE_LABELS[log.user?.role] || 'Tác vụ hệ thống'}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">
                        {ENTITY_LABELS[log.entityType] || log.entityType}
                      </div>
                      {log.entityId && (
                        <div className="text-[11px] font-mono text-indigo-600 font-semibold mt-0.5">
                          #{String(log.entityId).slice(0, 8).toUpperCase()}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 max-w-[360px]">
                      {summary.transition && (
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold text-[11px]">
                            {summary.transition.from}
                          </span>
                          <ArrowRight size={12} className="text-slate-400 shrink-0" />
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold text-[11px]">
                            {summary.transition.to}
                          </span>
                        </div>
                      )}
                      {summary.detailText ? (
                        <div className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed" title={summary.detailText}>
                          {summary.detailText}
                        </div>
                      ) : !summary.transition ? (
                        <span className="text-slate-400 italic">Xem chi tiết thay đổi</span>
                      ) : null}
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        title="Xem chi tiết nhật ký"
                        onClick={() => setDetailLog(log)}
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Phân trang */}
      {filteredLogs.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
          <div className="flex items-center gap-3 flex-wrap">
            <span>
              Hiển thị <strong>{startIdx + 1}–{Math.min(startIdx + pageSize, filteredLogs.length)}</strong> /{' '}
              <strong>{filteredLogs.length}</strong> bản ghi
            </span>
            <label className="inline-flex items-center gap-1.5">
              <span>Mỗi trang:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </label>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft size={13} />
            </button>
            {pageNumbers.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`min-w-[26px] h-[26px] px-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                  p === safePage
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Popup Chi Tiết Nhật Ký Hệ Thống (Bảng so sánh Trước / Sau tiếng Việt) */}
      {detailLog && (() => {
        const badge = ACTION_BADGE_MAP[detailLog.action] || {
          label: detailLog.action,
          cls: 'bg-slate-100 text-slate-700 border-slate-200',
        };
        const diffRows = buildDiffRows(detailLog.oldValue, detailLog.newValue);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 text-left">
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-200/80 bg-slate-50/90 flex items-start justify-between gap-3 shrink-0">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-extrabold text-slate-900">Chi Tiết Nhật Ký Thao Tác</h4>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Clock size={12} className="text-slate-400" />
                    <span>{formatDateTime(detailLog.createdAt)}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailLog(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-xs">
                {/* Thông tin định danh */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Người thực hiện</div>
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <User size={13} className="text-indigo-500 shrink-0" />
                      <span>{detailLog.user?.fullName || 'Hệ thống tự động'}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {detailLog.user?.phone
                        ? `${ROLE_LABELS[detailLog.user.role] || 'Quản trị viên'} • ${detailLog.user.phone}`
                        : ROLE_LABELS[detailLog.user?.role] || 'Tác vụ tự động'}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Đối tượng bị tác động</div>
                    <div className="font-bold text-slate-900">
                      {ENTITY_LABELS[detailLog.entityType] || detailLog.entityType}
                      {detailLog.entityId && (
                        <span className="ml-1.5 font-mono text-indigo-600">
                          #{String(detailLog.entityId).slice(0, 8).toUpperCase()}
                        </span>
                      )}
                    </div>
                    {detailLog.ipAddress && (
                      <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                        <Globe size={11} className="text-slate-400" /> IP: {detailLog.ipAddress}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bảng so sánh Trước / Sau */}
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Chi tiết dữ liệu thay đổi
                  </div>
                  {diffRows.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 italic">
                      Không có dữ liệu thay đổi chi tiết cho thao tác này.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/60 text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200/80">
                        <tr>
                          <th className="px-4 py-2.5 w-[28%]">Thông tin</th>
                          <th className="px-4 py-2.5 w-[36%]">Trước thay đổi</th>
                          <th className="px-4 py-2.5 w-[36%]">Sau thay đổi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {diffRows.map((row) => (
                          <tr key={row.key} className={row.changed ? 'bg-indigo-50/25' : ''}>
                            <td className="px-4 py-2.5 font-bold text-slate-700 align-top">{row.label}</td>
                            <td className="px-4 py-2.5 text-slate-500 align-top break-words">
                              {row.before === '—' ? (
                                <span className="text-slate-300">—</span>
                              ) : (
                                <span className={row.changed ? 'line-through decoration-slate-300' : ''}>
                                  {row.before}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 align-top break-words">
                              {row.after === '—' ? (
                                <span className="text-slate-300">—</span>
                              ) : (
                                <span className={row.changed ? 'font-bold text-indigo-700' : 'text-slate-700'}>
                                  {row.after}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-3.5 border-t border-slate-200/80 bg-slate-50/80 flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setDetailLog(null)}
                  className="px-4 py-2 bg-slate-200/80 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
