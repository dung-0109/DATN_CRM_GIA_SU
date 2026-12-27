import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  XCircle,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Check,
  AlertCircle,
  Star,
  DollarSign,
  FileText,
  X,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Loader,
  Wallet,
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import ConfirmModal from '../../components/ConfirmModal';
import MonthInput from '../../components/MonthInput';
import SecureImage from '../../components/SecureImage';
import toast from 'react-hot-toast';
import { formatDate, formatDateTime } from '../../utils/date';

const ITEMS_PER_PAGE = 10;

const formatGradeLabel = (grade?: string | null) => {
  if (!grade) return '';
  return String(grade).trim().toLowerCase().startsWith('lớp')
    ? String(grade).trim()
    : `Lớp ${String(grade).trim()}`;
};

const DEPOSIT_STATUS_LABELS: Record<string, string> = {
  PENDING_REVIEW: 'Chờ duyệt bill cọc',
  HELD: 'Đang giữ cọc',
  FEE_CONFIRMED: 'Đã chuyển phí môi giới',
  REFUNDED_FULL: 'Hoàn cọc 100%',
  REFUNDED_PARTIAL: 'Hoàn một phần',
  FORFEITED: 'Trung tâm giữ cọc',
  PENDING: 'Chờ nộp cọc',
};

const SLIP_STATUS_LABELS: Record<string, string> = {
  PENDING_TRANSFER: 'Chờ Admin chuyển khoản',
  TRANSFERRED: 'Chờ bạn xác nhận',
  COMPLETED: 'Hoàn tất',
  DISPUTED: 'Đang khiếu nại',
};

const TXN_TYPE_META: Record<string, { label: string; isPositive: boolean; badgeClass: string }> = {
  DEPOSIT_HELD: {
    label: 'Nộp cọc nhận lớp',
    isPositive: false,
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  DEPOSIT_REFUNDED: {
    label: 'Hoàn tiền cọc',
    isPositive: true,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  FEE_CONFIRMED: {
    label: 'Xác nhận phí môi giới',
    isPositive: false,
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  FORFEITED: {
    label: 'Tịch thu cọc',
    isPositive: false,
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  TUTOR_SALARY: {
    label: 'Thù lao giảng dạy',
    isPositive: true,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  SALARY_WITHDRAWAL: {
    label: 'Rút thù lao',
    isPositive: false,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  REFUND: {
    label: 'Hoàn tiền',
    isPositive: true,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

const TXN_STATUS_META: Record<string, { label: string; badgeClass: string }> = {
  SUCCESSFUL: {
    label: 'Thành công',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  PENDING: {
    label: 'Đang xử lý',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  FAILED: {
    label: 'Thất bại',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

function PaginationFooter({
  startIdx,
  pageSize,
  total,
  currentPage,
  totalPages,
  onPageChange,
  unit,
}: {
  startIdx: number;
  pageSize: number;
  total: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (p: number) => void;
  unit: string;
}) {
  if (total === 0) return null;
  return (
    <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
      <span>
        Hiển thị{' '}
        <strong>
          {startIdx + 1}–{Math.min(startIdx + pageSize, total)}
        </strong>{' '}
        / <strong>{total}</strong> {unit}
      </span>
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            <ChevronLeft size={13} />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`min-w-[26px] h-[26px] px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                p === currentPage
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            <ChevronRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function TutorTransactions({
  initialTab,
}: {
  initialTab?: 'deposits' | 'slips' | 'earnings' | 'history';
}) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get('tab');
  const queryMonth = searchParams.get('month');
  const validTabs = ['deposits', 'slips', 'earnings', 'history'] as const;
  type TxTab = (typeof validTabs)[number];
  const resolveTab = (t: string | null): TxTab => {
    if (t && (validTabs as readonly string[]).includes(t)) return t as TxTab;
    return initialTab || 'deposits';
  };

  const [activeTab, setActiveTabState] = useState<TxTab>(() => resolveTab(queryTab));
  const [deposits, setDeposits] = useState<any[]>([]);
  const [refundSlips, setRefundSlips] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [monthlySummary, setMonthlySummary] = useState<any | null>(null);
  const [loadingMonthly, setLoadingMonthly] = useState(false);
  const [selectedMonth, setSelectedMonthState] = useState(() => {
    if (queryMonth && /^\d{4}-\d{2}$/.test(queryMonth)) return queryMonth;
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [loading, setLoading] = useState(true);

  // Bộ lọc & phân trang cho từng tab
  const [depositSearch, setDepositSearch] = useState('');
  const [depositStatusFilter, setDepositStatusFilter] = useState('ALL');
  const [depositPage, setDepositPage] = useState(1);

  const [slipSearch, setSlipSearch] = useState('');
  const [slipStatusFilter, setSlipStatusFilter] = useState('ALL');
  const [slipPage, setSlipPage] = useState(1);

  const [historySearch, setHistorySearch] = useState('');
  const [historyTypeFilter, setHistoryTypeFilter] = useState('ALL');
  const [historyPage, setHistoryPage] = useState(1);

  // ConfirmModal xác nhận đã nhận tiền hoàn cọc
  const [confirmReceiptSlip, setConfirmReceiptSlip] = useState<any | null>(null);

  // Dispute Modal
  const [disputeModal, setDisputeModal] = useState<{ isOpen: boolean; slipId: string | null }>({
    isOpen: false,
    slipId: null,
  });
  const [disputeReason, setDisputeReason] = useState('');
  const [submittingDispute, setSubmittingDispute] = useState(false);

  // Modal Xem / In Phiếu Ký Quỹ / Hoàn Cọc
  const [receiptModal, setReceiptModal] = useState<{ type: 'DEPOSIT' | 'REFUND'; data: any } | null>(null);
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);

  const setActiveTab = (tab: TxTab) => {
    if (initialTab) {
      if (tab === 'earnings') {
        navigate('/tutor/earnings');
        return;
      }
      if (tab === 'slips') {
        navigate('/tutor/refund-slips');
        return;
      }
      setActiveTabState(tab);
      return;
    }
    setActiveTabState(tab);
    const next = new URLSearchParams(searchParams);
    if (tab !== 'deposits') next.set('tab', tab);
    else next.delete('tab');
    setSearchParams(next, { replace: true });
  };

  const setSelectedMonth = (ym: string) => {
    setSelectedMonthState(ym);
    const next = new URLSearchParams(searchParams);
    if (ym) next.set('month', ym);
    else next.delete('month');
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    setActiveTabState(resolveTab(queryTab));
  }, [queryTab, initialTab]);

  const fetchMonthlySummary = async (ym: string) => {
    const [yearStr, monthStr] = ym.split('-');
    setLoadingMonthly(true);
    try {
      const res = await api.get(
        `/api/v1/finance/tutor/monthly-summary?month=${Number(monthStr)}&year=${Number(yearStr)}`,
      );
      setMonthlySummary(res.data || null);
    } catch {
      setMonthlySummary(null);
    } finally {
      setLoadingMonthly(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [depRes, slipRes, txnRes] = await Promise.all([
        api.get('/api/v1/finance/tutor-deposits').catch(() => ({ data: [] })),
        api.get('/api/v1/finance/refund-slips/my').catch(() => ({ data: [] })),
        api.get('/api/v1/finance/tutor/transactions').catch(() => ({ data: [] })),
      ]);
      setDeposits(Array.isArray(depRes.data) ? depRes.data : []);
      setRefundSlips(Array.isArray(slipRes.data) ? slipRes.data : []);
      setTransactions(Array.isArray(txnRes.data) ? txnRes.data : []);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu tài chính gia sư', err);
      toast.error('Không thể tải dữ liệu ví và giao dịch');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchMonthlySummary(selectedMonth);
  }, [selectedMonth]);

  const [confirmingSlipId, setConfirmingSlipId] = useState<string | null>(null);

  const handleConfirmReceived = async (slipId: string) => {
    if (confirmingSlipId) return;
    setConfirmingSlipId(slipId);
    try {
      const res = await api.post(`/api/v1/finance/refund-slips/${slipId}/confirm-received`);
      toast.success(res.data?.message || 'Đã xác nhận nhận tiền hoàn cọc thành công!');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể xác nhận nhận tiền');
    } finally {
      setConfirmingSlipId(null);
    }
  };

  const handleSubmitDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeModal.slipId || !disputeReason.trim()) {
      toast.error('Vui lòng nhập lý do chưa nhận được tiền');
      return;
    }
    setSubmittingDispute(true);
    try {
      const res = await api.post(`/api/v1/finance/refund-slips/${disputeModal.slipId}/report-dispute`, {
        reason: disputeReason.trim(),
      });
      toast.success(res.data?.message || 'Đã gửi báo cáo chưa nhận tiền tới Ban quản trị!');
      setDisputeModal({ isOpen: false, slipId: null });
      setDisputeReason('');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi báo cáo khiếu nại thất bại');
    } finally {
      setSubmittingDispute(false);
    }
  };

  // KPI tổng quan nhanh
  const kpi = useMemo(() => {
    const heldDeposits = deposits.filter((d) => d.depositStatus === 'HELD');
    const heldTotal = heldDeposits.reduce((sum, d) => sum + Number(d.depositAmount || 0), 0);

    const pendingConfirmSlips = refundSlips.filter((s) => s.status === 'TRANSFERRED');
    const pendingConfirmTotal = pendingConfirmSlips.reduce((sum, s) => sum + Number(s.amount || 0), 0);

    const completedSlips = refundSlips.filter((s) => s.status === 'COMPLETED');
    const completedTotal = completedSlips.reduce((sum, s) => sum + Number(s.amount || 0), 0);

    const monthIncome = Number(monthlySummary?.totals?.estimatedTuition || 0);
    const monthConfirmedSessions = Number(monthlySummary?.totals?.confirmedCount || 0);

    return {
      heldCount: heldDeposits.length,
      heldTotal,
      pendingConfirmCount: pendingConfirmSlips.length,
      pendingConfirmTotal,
      completedCount: completedSlips.length,
      completedTotal,
      monthIncome,
      monthConfirmedSessions,
    };
  }, [deposits, refundSlips, monthlySummary]);

  // Lọc dữ liệu 3 bảng chính
  const filteredDeposits = useMemo(() => {
    const q = depositSearch.trim().toLowerCase();
    return deposits.filter((item) => {
      const matchStatus = depositStatusFilter === 'ALL' || item.depositStatus === depositStatusFilter;
      const matchSearch =
        !q ||
        (item.subject || '').toLowerCase().includes(q) ||
        (item.grade || '').toLowerCase().includes(q) ||
        (item.parent?.fullName || '').toLowerCase().includes(q) ||
        (item.depositReason || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [deposits, depositSearch, depositStatusFilter]);

  const filteredSlips = useMemo(() => {
    const q = slipSearch.trim().toLowerCase();
    return refundSlips.filter((slip) => {
      const matchStatus = slipStatusFilter === 'ALL' || slip.status === slipStatusFilter;
      const matchSearch =
        !q ||
        String(slip.id || '').toLowerCase().includes(q) ||
        (slip.tutorRequest?.subject || '').toLowerCase().includes(q) ||
        (slip.reasonNote || slip.reason || '').toLowerCase().includes(q) ||
        (slip.transferTxCode || slip.transferRefCode || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [refundSlips, slipSearch, slipStatusFilter]);

  const filteredTransactions = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return transactions.filter((txn) => {
      const matchType = historyTypeFilter === 'ALL' || txn.type === historyTypeFilter;
      const metaLabel = TXN_TYPE_META[txn.type]?.label || '';
      const matchSearch =
        !q ||
        (txn.reference || '').toLowerCase().includes(q) ||
        (txn.class?.student?.fullName || '').toLowerCase().includes(q) ||
        metaLabel.toLowerCase().includes(q) ||
        String(txn.id || '').toLowerCase().includes(q);
      return matchType && matchSearch;
    });
  }, [transactions, historySearch, historyTypeFilter]);

  const getDepositStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING_REVIEW':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 whitespace-nowrap">
            <Clock size={11} /> Chờ duyệt bill cọc
          </span>
        );
      case 'HELD':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
            <Clock size={11} /> Đang giữ cọc
          </span>
        );
      case 'FEE_CONFIRMED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 whitespace-nowrap">
            <ShieldCheck size={11} /> Phí môi giới đã chốt
          </span>
        );
      case 'REFUNDED_FULL':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
            <CheckCircle size={11} /> Hoàn cọc 100%
          </span>
        );
      case 'REFUNDED_PARTIAL':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 whitespace-nowrap">
            <CheckCircle size={11} /> Hoàn một phần
          </span>
        );
      case 'FORFEITED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
            <XCircle size={11} /> Trung tâm giữ cọc
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 whitespace-nowrap">
            {DEPOSIT_STATUS_LABELS[status] || status || 'Chờ nộp'}
          </span>
        );
    }
  };

  const getSlipStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING_TRANSFER':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
            <Clock size={11} /> Chờ Admin chuyển
          </span>
        );
      case 'TRANSFERRED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 whitespace-nowrap">
            <Check size={11} /> Chờ bạn xác nhận
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
            <CheckCircle size={11} /> Hoàn tất
          </span>
        );
      case 'DISPUTED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
            <AlertTriangle size={11} /> Đang khiếu nại
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 whitespace-nowrap">
            {SLIP_STATUS_LABELS[status] || status}
          </span>
        );
    }
  };

  const monthLabel = useMemo(() => {
    const [y, m] = selectedMonth.split('-');
    return `${m}/${y}`;
  }, [selectedMonth]);

  const pageTitle =
    activeTab === 'slips'
      ? 'Phiếu Hoàn Cọc'
      : activeTab === 'earnings'
        ? 'Đối Soát Thu Nhập Tháng'
        : 'Tiền Cọc & Lịch Sử Ví';
  const pageSubtitle =
    activeTab === 'slips'
      ? 'Theo dõi tiến độ chuyển khoản hoàn cọc từ trung tâm và xác nhận đã nhận tiền'
      : activeTab === 'earnings'
        ? 'Tổng hợp số buổi đã xác nhận và thu nhập giảng dạy theo từng tháng'
        : 'Theo dõi các khoản ký quỹ nhận lớp và lịch sử giao dịch tài chính';

  return (
    <PageTemplate
      title={pageTitle}
      subtitle={pageSubtitle}
      badge="Tài chính & Ký quỹ"
    >
      <div className="space-y-5 text-left font-sans text-slate-700">
        {/* Tiêu đề mục con */}
        <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
          <div>
            <h2 className="text-base font-extrabold text-slate-800">{pageTitle}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{pageSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              fetchData();
              fetchMonthlySummary(selectedMonth);
            }}
            disabled={loading}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60 self-start sm:self-center"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới
          </button>
        </div>

        {/* 4 thẻ KPI tổng quan */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 print:hidden">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Đang giữ cọc</span>
              <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <ShieldCheck size={16} />
              </span>
            </div>
            <div className="mt-2">
              <div className="text-lg font-black text-slate-800 font-mono truncate">
                {kpi.heldTotal.toLocaleString('vi-VN')} đ
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">{kpi.heldCount} lớp đang ký quỹ</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('slips')}
            className={`text-left rounded-2xl border p-4 shadow-xs transition-all cursor-pointer flex flex-col justify-between ${
              kpi.pendingConfirmCount > 0
                ? 'bg-sky-50/70 border-sky-200 hover:border-sky-300'
                : 'bg-white border-slate-200/80 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Chờ xác nhận hoàn</span>
              <span className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                <Clock size={16} />
              </span>
            </div>
            <div className="mt-2">
              <div className="text-lg font-black text-sky-700 font-mono truncate">
                {kpi.pendingConfirmTotal.toLocaleString('vi-VN')} đ
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {kpi.pendingConfirmCount > 0
                  ? `${kpi.pendingConfirmCount} phiếu cần bạn bấm xác nhận`
                  : 'Không có phiếu chờ xác nhận'}
              </div>
            </div>
          </button>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Đã hoàn cọc</span>
              <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ArrowDownRight size={16} />
              </span>
            </div>
            <div className="mt-2">
              <div className="text-lg font-black text-emerald-600 font-mono truncate">
                {kpi.completedTotal.toLocaleString('vi-VN')} đ
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">{kpi.completedCount} phiếu đã tất toán</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('earnings')}
            className="text-left bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-200 p-4 shadow-xs transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Thu nhập {monthLabel}</span>
              <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Wallet size={16} />
              </span>
            </div>
            <div className="mt-2">
              <div className="text-lg font-black text-indigo-600 font-mono truncate">
                {kpi.monthIncome.toLocaleString('vi-VN')} đ
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">{kpi.monthConfirmedSessions} buổi đã xác nhận</div>
            </div>
          </button>
        </div>

        {/* Chuyển đổi nhanh giữa Tiền cọc và Lịch sử ví */}
        {(activeTab === 'deposits' || activeTab === 'history') && (
          <div className="flex items-center justify-between gap-3 flex-wrap print:hidden">
            <div className="flex items-center gap-1 overflow-x-auto bg-white rounded-xl shadow-xs p-1 border border-slate-200/80 max-w-full">
              <button
                type="button"
                onClick={() => setActiveTab('deposits')}
                className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'deposits'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ShieldCheck size={14} /> Tiền cọc ({deposits.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'history'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Clock size={14} /> Lịch sử ví ({transactions.length})
              </button>
            </div>
          </div>
        )}

        {/* Tab 1: Quản lý tiền cọc nhận lớp */}
        {activeTab === 'deposits' && (() => {
          const totalPages = Math.max(1, Math.ceil(filteredDeposits.length / ITEMS_PER_PAGE));
          const safePage = Math.min(depositPage, totalPages);
          const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
          const paged = filteredDeposits.slice(startIdx, startIdx + ITEMS_PER_PAGE);
          const hasFilter = depositSearch.trim() !== '' || depositStatusFilter !== 'ALL';

          return (
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/60 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Danh sách tiền cọc nhận lớp</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Tiền cọc bằng 40% học phí tháng đầu (4 tuần). Nộp cọc và được Admin xác nhận để mở khóa số điện thoại và địa chỉ phụ huynh.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={depositSearch}
                      onChange={(e) => {
                        setDepositSearch(e.target.value);
                        setDepositPage(1);
                      }}
                      placeholder="Tìm môn, khối, phụ huynh..."
                      className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <select
                    value={depositStatusFilter}
                    onChange={(e) => {
                      setDepositStatusFilter(e.target.value);
                      setDepositPage(1);
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
                  >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="PENDING_REVIEW">Chờ duyệt bill cọc</option>
                    <option value="HELD">Đang giữ cọc</option>
                    <option value="FEE_CONFIRMED">Phí môi giới đã chốt</option>
                    <option value="REFUNDED_FULL">Hoàn cọc 100%</option>
                    <option value="REFUNDED_PARTIAL">Hoàn một phần</option>
                    <option value="FORFEITED">Trung tâm giữ cọc</option>
                  </select>
                  {hasFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setDepositSearch('');
                        setDepositStatusFilter('ALL');
                        setDepositPage(1);
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw size={12} /> Xóa lọc
                    </button>
                  )}
                </div>
              </div>

              {loading ? (
                <div className="py-16 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <Loader size={22} className="animate-spin text-indigo-600" />
                  Đang tải danh sách tiền cọc...
                </div>
              ) : deposits.length === 0 ? (
                <div className="text-center py-16 px-4 space-y-2">
                  <ShieldCheck size={40} className="text-slate-300 mx-auto" />
                  <h4 className="text-sm font-bold text-slate-700">Chưa có khoản cọc nào</h4>
                  <p className="text-xs text-slate-400">Khi bạn nhận lớp và nộp cọc, các khoản ký quỹ sẽ hiển thị tại đây.</p>
                </div>
              ) : paged.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Không tìm thấy khoản cọc nào khớp bộ lọc.
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs min-w-[760px]">
                      <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <tr>
                          <th className="px-5 py-3 text-left">Lớp / Môn</th>
                          <th className="px-4 py-3 text-left">Phụ huynh</th>
                          <th className="px-4 py-3 text-right">Tiền cọc</th>
                          <th className="px-4 py-3 text-center">Trạng thái</th>
                          <th className="px-4 py-3 text-left">Ghi chú</th>
                          <th className="px-5 py-3 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paged.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-5 py-3.5">
                              <div className="font-bold text-indigo-600">{item.subject}</div>
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                {formatGradeLabel(item.grade)} • {item.sessionsPerWeek} buổi/tuần
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-slate-700">{item.parent?.fullName || 'Phụ huynh'}</div>
                              <div className={`text-[11px] font-mono mt-0.5 ${item.parent?.user?.phone ? 'text-emerald-600' : 'text-slate-400 italic'}`}>
                                {item.parent?.user?.phone || (item.isContactUnlocked ? 'Đã mở khóa' : 'Ẩn / Chưa mở khóa')}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-right font-bold font-mono text-slate-800 whitespace-nowrap">
                              {Number(item.depositAmount || 0).toLocaleString('vi-VN')} đ
                            </td>
                            <td className="px-4 py-3.5 text-center">
                              {getDepositStatusBadge(item.depositStatus)}
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="text-slate-600 max-w-xs line-clamp-2">
                                {item.depositReason ||
                                  (item.depositStatus === 'HELD'
                                    ? 'Đang giữ cọc trong thời gian dạy thử / vận hành'
                                    : 'Không có ghi chú')}
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                title="Xem / In phiếu ký quỹ"
                                onClick={() => setReceiptModal({ type: 'DEPOSIT', data: item })}
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                              >
                                <FileText size={15} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <PaginationFooter
                    startIdx={startIdx}
                    pageSize={ITEMS_PER_PAGE}
                    total={filteredDeposits.length}
                    currentPage={safePage}
                    totalPages={totalPages}
                    onPageChange={setDepositPage}
                    unit="khoản cọc"
                  />
                </>
              )}
            </div>
          );
        })()}

        {/* Tab 2: Quản lý Phiếu hoàn cọc */}
        {activeTab === 'slips' && (() => {
          const totalPages = Math.max(1, Math.ceil(filteredSlips.length / ITEMS_PER_PAGE));
          const safePage = Math.min(slipPage, totalPages);
          const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
          const paged = filteredSlips.slice(startIdx, startIdx + ITEMS_PER_PAGE);
          const hasFilter = slipSearch.trim() !== '' || slipStatusFilter !== 'ALL';

          return (
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/60 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Phiếu hoàn cọc</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Tự động tạo khi dạy thử không đạt (không do lỗi gia sư) hoặc phụ huynh giảm số buổi/tuần sau dạy thử.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={slipSearch}
                      onChange={(e) => {
                        setSlipSearch(e.target.value);
                        setSlipPage(1);
                      }}
                      placeholder="Tìm mã phiếu, môn, mã GD..."
                      className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <select
                    value={slipStatusFilter}
                    onChange={(e) => {
                      setSlipStatusFilter(e.target.value);
                      setSlipPage(1);
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
                  >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="PENDING_TRANSFER">Chờ Admin chuyển</option>
                    <option value="TRANSFERRED">Chờ bạn xác nhận</option>
                    <option value="COMPLETED">Hoàn tất</option>
                    <option value="DISPUTED">Đang khiếu nại</option>
                  </select>
                  {hasFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setSlipSearch('');
                        setSlipStatusFilter('ALL');
                        setSlipPage(1);
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw size={12} /> Xóa lọc
                    </button>
                  )}
                </div>
              </div>

              {loading ? (
                <div className="py-16 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <Loader size={22} className="animate-spin text-indigo-600" />
                  Đang tải phiếu hoàn cọc...
                </div>
              ) : refundSlips.length === 0 ? (
                <div className="text-center py-16 px-4 space-y-2">
                  <ArrowDownRight size={40} className="text-slate-300 mx-auto" />
                  <h4 className="text-sm font-bold text-slate-700">Chưa có phiếu hoàn cọc nào</h4>
                  <p className="text-xs text-slate-400">Khi phát sinh hoàn cọc, phiếu sẽ xuất hiện tại đây để bạn đối soát.</p>
                </div>
              ) : paged.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Không tìm thấy phiếu hoàn cọc nào khớp bộ lọc.
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs min-w-[860px]">
                      <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <tr>
                          <th className="px-5 py-3 text-left">Mã phiếu / Ngày</th>
                          <th className="px-4 py-3 text-left">Lớp / Lý do hoàn</th>
                          <th className="px-4 py-3 text-right">Số tiền hoàn</th>
                          <th className="px-4 py-3 text-left">Trạng thái</th>
                          <th className="px-4 py-3 text-left">Chuyển khoản</th>
                          <th className="px-5 py-3 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paged.map((slip) => (
                          <tr key={slip.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <div className="font-mono font-bold text-indigo-600">
                                #{String(slip.id || '').slice(0, 8).toUpperCase()}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5">{formatDate(slip.createdAt)}</div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-slate-800">{slip.tutorRequest?.subject || 'Lớp gia sư'}</div>
                              <div className="text-[11px] text-slate-500 max-w-xs mt-0.5">
                                {slip.reasonNote || slip.reason || 'Hoàn cọc theo quyết định của Ban quản trị'}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                              +{Number(slip.amount || 0).toLocaleString('vi-VN')} đ
                            </td>
                            <td className="px-4 py-3.5">
                              {getSlipStatusBadge(slip.status)}
                              {(slip.disputeNote || slip.disputeReason) && (
                                <div className="mt-1.5 p-1.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-[11px] max-w-[200px]">
                                  <strong>Khiếu nại:</strong> {slip.disputeNote || slip.disputeReason}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3.5">
                              {(slip.transferredAt || slip.transferTxCode || slip.transferRefCode) ? (
                                <div>
                                  <div className="text-slate-700 font-semibold">
                                    Đã chuyển khoản
                                  </div>
                                  {(slip.transferTxCode || slip.transferRefCode) && (
                                    <div className="text-[11px] font-mono text-indigo-600 mt-0.5">
                                      Mã GD: {slip.transferTxCode || slip.transferRefCode}
                                    </div>
                                  )}
                                  {slip.transferredAt && (
                                    <div className="text-[10px] text-slate-400 mt-0.5">
                                      {formatDateTime(slip.transferredAt)}
                                    </div>
                                  )}
                                  {(slip.receiptImageUrl || slip.receiptUrl) && (
                                    <button
                                      type="button"
                                      onClick={() => setPreviewReceiptUrl(slip.receiptImageUrl || slip.receiptUrl)}
                                      className="inline-flex items-center gap-1 text-[11px] text-indigo-600 mt-1 hover:underline font-semibold cursor-pointer"
                                    >
                                      <ExternalLink size={11} /> Xem biên lai
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <span className="text-slate-400 italic">Chưa chuyển khoản</span>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                {slip.status === 'TRANSFERRED' && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={confirmingSlipId === slip.id}
                                      title="Xác nhận đã nhận đủ tiền hoàn cọc"
                                      onClick={() => setConfirmReceiptSlip(slip)}
                                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-emerald-50 hover:bg-emerald-600 disabled:opacity-50 text-emerald-700 hover:text-white border border-emerald-200 transition-colors cursor-pointer"
                                    >
                                      <Check size={15} />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={confirmingSlipId === slip.id}
                                      title="Báo chưa nhận được tiền / Khiếu nại"
                                      onClick={() => setDisputeModal({ isOpen: true, slipId: slip.id })}
                                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-rose-50 hover:bg-rose-600 disabled:opacity-50 text-rose-600 hover:text-white border border-rose-200 transition-colors cursor-pointer"
                                    >
                                      <AlertCircle size={15} />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  title="Xem / In biên nhận hoàn cọc"
                                  onClick={() => setReceiptModal({ type: 'REFUND', data: slip })}
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                >
                                  <FileText size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <PaginationFooter
                    startIdx={startIdx}
                    pageSize={ITEMS_PER_PAGE}
                    total={filteredSlips.length}
                    currentPage={safePage}
                    totalPages={totalPages}
                    onPageChange={setSlipPage}
                    unit="phiếu hoàn cọc"
                  />
                </>
              )}
            </div>
          );
        })()}

        {/* Tab 3: Đối soát buổi học & Học phí tháng */}
        {activeTab === 'earnings' && (() => {
          const summaryRows: any[] = monthlySummary?.classes || [];
          const grandTotal = Number(monthlySummary?.totals?.estimatedTuition || 0);
          const totalConfirmed = Number(monthlySummary?.totals?.confirmedCount || 0);

          return (
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap justify-between items-center gap-4 bg-slate-50/60">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Bảng đối soát buổi học & Học phí tháng</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 max-w-xl">
                    {monthlySummary?.paymentNote ||
                      'Trung tâm chỉ thu phí môi giới 1 lần từ tiền cọc nhận lớp. Học phí tháng do Phụ huynh thanh toán trực tiếp cho Gia sư.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MonthInput
                    value={selectedMonth}
                    onChange={setSelectedMonth}
                    className="focus-within:border-indigo-500"
                  />
                  <div className="px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-right">
                    <div className="text-[10px] font-bold uppercase text-emerald-700">
                      {totalConfirmed} buổi đã xác nhận
                    </div>
                    <div className="text-sm font-black text-emerald-700 font-mono">
                      {grandTotal.toLocaleString('vi-VN')} đ
                    </div>
                  </div>
                </div>
              </div>

              {loadingMonthly ? (
                <div className="py-16 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <Loader size={22} className="animate-spin text-indigo-600" />
                  Đang tính toán đối soát tháng {monthLabel}...
                </div>
              ) : summaryRows.length === 0 ? (
                <div className="text-center py-14 text-xs text-slate-400">
                  Chưa có lớp học nào để đối soát trong tháng {monthLabel}.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs min-w-[760px]">
                    <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-5 py-3 text-left">Lớp / Học sinh</th>
                        <th className="px-4 py-3 text-center">Đã xác nhận</th>
                        <th className="px-4 py-3 text-center">Chờ PH duyệt</th>
                        <th className="px-4 py-3 text-center">Khiếu nại / Hủy</th>
                        <th className="px-4 py-3 text-right">Học phí / buổi</th>
                        <th className="px-5 py-3 text-right">Tổng tháng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {summaryRows.map((row: any) => (
                        <tr key={row.classId} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="font-bold text-indigo-600">
                              {row.subject} ({formatGradeLabel(row.grade)})
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              HS: {row.studentName} • PH: {row.parentName}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-center font-bold text-emerald-600">
                            {row.summary.confirmedCount} buổi
                          </td>
                          <td className="px-4 py-3.5 text-center font-bold text-amber-600">
                            {row.summary.attendedPendingCount} buổi
                          </td>
                          <td className="px-4 py-3.5 text-center font-semibold text-slate-500">
                            {row.summary.disputedCount} / {row.summary.cancelledCount}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono text-slate-700 whitespace-nowrap">
                            {Number(row.ratePerSession).toLocaleString('vi-VN')} đ
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                            {Number(row.summary.estimatedTuition).toLocaleString('vi-VN')} đ
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })()}

        {/* Tab 4: Lịch sử giao dịch ví */}
        {activeTab === 'history' && (() => {
          const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE));
          const safePage = Math.min(historyPage, totalPages);
          const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
          const paged = filteredTransactions.slice(startIdx, startIdx + ITEMS_PER_PAGE);
          const hasFilter = historySearch.trim() !== '' || historyTypeFilter !== 'ALL';

          return (
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/60 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Lịch sử giao dịch tiền cọc</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Toàn bộ lịch sử nộp cọc, hoàn cọc và phí môi giới nhận lớp với trung tâm.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={historySearch}
                      onChange={(e) => {
                        setHistorySearch(e.target.value);
                        setHistoryPage(1);
                      }}
                      placeholder="Tìm nội dung, học sinh, loại GD..."
                      className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <select
                    value={historyTypeFilter}
                    onChange={(e) => {
                      setHistoryTypeFilter(e.target.value);
                      setHistoryPage(1);
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
                  >
                    <option value="ALL">Tất cả loại giao dịch</option>
                    <option value="DEPOSIT_HELD">Nộp cọc nhận lớp</option>
                    <option value="DEPOSIT_REFUNDED">Hoàn tiền cọc</option>
                    <option value="FEE_CONFIRMED">Xác nhận phí môi giới</option>
                    <option value="FORFEITED">Tịch thu cọc</option>
                    <option value="REFUND">Hoàn tiền</option>
                  </select>
                  {hasFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setHistorySearch('');
                        setHistoryTypeFilter('ALL');
                        setHistoryPage(1);
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw size={12} /> Xóa lọc
                    </button>
                  )}
                </div>
              </div>

              {loading ? (
                <div className="py-16 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <Loader size={22} className="animate-spin text-indigo-600" />
                  Đang tải lịch sử giao dịch...
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-16 px-4 space-y-2">
                  <Clock size={40} className="text-slate-300 mx-auto" />
                  <h4 className="text-sm font-bold text-slate-700">Chưa có giao dịch ví nào</h4>
                </div>
              ) : paged.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Không tìm thấy giao dịch nào khớp bộ lọc.
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs min-w-[720px]">
                      <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <tr>
                          <th className="px-5 py-3 text-left">Thời gian</th>
                          <th className="px-4 py-3 text-left">Loại giao dịch</th>
                          <th className="px-4 py-3 text-right">Số tiền</th>
                          <th className="px-4 py-3 text-center">Trạng thái</th>
                          <th className="px-5 py-3 text-left">Nội dung</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paged.map((txn) => {
                          const typeMeta = TXN_TYPE_META[txn.type] || {
                            label: txn.type,
                            isPositive: false,
                            badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
                          };
                          const statusMeta = TXN_STATUS_META[txn.status] || {
                            label: txn.status,
                            badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
                          };
                          return (
                            <tr key={txn.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="px-5 py-3.5 whitespace-nowrap">
                                <div className="font-semibold text-slate-700">{formatDate(txn.createdAt)}</div>
                                <div className="text-[11px] text-slate-400">
                                  {new Date(txn.createdAt).toLocaleTimeString('vi-VN', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </div>
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${typeMeta.badgeClass}`}
                                >
                                  {typeMeta.isPositive ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                                  {typeMeta.label}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-right font-mono font-bold whitespace-nowrap">
                                <span className={typeMeta.isPositive ? 'text-emerald-600' : 'text-rose-600'}>
                                  {typeMeta.isPositive ? '+' : '-'}
                                  {Number(txn.amount || 0).toLocaleString('vi-VN')} đ
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-center whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}
                                >
                                  {statusMeta.label}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-slate-600">
                                <div className="max-w-sm">
                                  {txn.reference || 'Không có mô tả'}
                                  {txn.class?.student?.fullName && (
                                    <span className="block text-[11px] text-slate-400 mt-0.5">
                                      Học sinh: {txn.class.student.fullName}
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <PaginationFooter
                    startIdx={startIdx}
                    pageSize={ITEMS_PER_PAGE}
                    total={filteredTransactions.length}
                    currentPage={safePage}
                    totalPages={totalPages}
                    onPageChange={setHistoryPage}
                    unit="giao dịch"
                  />
                </>
              )}
            </div>
          );
        })()}

      </div>

      {/* ConfirmModal xác nhận đã nhận tiền hoàn cọc */}
      <ConfirmModal
        isOpen={Boolean(confirmReceiptSlip)}
        loading={Boolean(confirmingSlipId)}
        title="Xác nhận đã nhận tiền hoàn cọc"
        message={
          confirmReceiptSlip
            ? `Bạn xác nhận đã nhận đủ ${Number(confirmReceiptSlip.amount || 0).toLocaleString('vi-VN')} đ cho phiếu hoàn cọc #${String(confirmReceiptSlip.id || '').slice(0, 8).toUpperCase()}? Sau khi xác nhận, phiếu sẽ chuyển sang trạng thái Hoàn tất.`
            : ''
        }
        confirmText="Đã nhận đủ tiền"
        cancelText="Kiểm tra lại"
        onConfirm={async () => {
          if (confirmReceiptSlip) {
            await handleConfirmReceived(confirmReceiptSlip.id);
          }
        }}
        onCancel={() => !confirmingSlipId && setConfirmReceiptSlip(null)}
      />

      {/* Modal Báo Chưa Nhận Tiền Hoàn Cọc */}
      {disputeModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-left shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 text-rose-600 font-bold text-base">
                <AlertTriangle size={20} /> Báo chưa nhận được tiền hoàn cọc
              </div>
              <button
                type="button"
                onClick={() => setDisputeModal({ isOpen: false, slipId: null })}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Vui lòng kiểm tra lại tài khoản ngân hàng của bạn. Nếu vẫn chưa thấy giao dịch, hãy mô tả chi tiết để Quản trị viên trung tâm tra soát ngay.
            </p>
            <form onSubmit={handleSubmitDispute} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Lý do / Mô tả chi tiết <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tôi đã kiểm tra biến động số dư ngân hàng nhưng chưa nhận được khoản tiền này..."
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rose-500 text-slate-700 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setDisputeModal({ isOpen: false, slipId: null })}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Đóng lại
                </button>
                <button
                  type="submit"
                  disabled={submittingDispute}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {submittingDispute ? 'Đang gửi...' : 'Gửi khiếu nại'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Xem / In Phiếu Ký Quỹ & Biên Nhận Hoàn Cọc */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 text-left font-sans">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3 gap-2">
              <div>
                <h4 className="text-sm font-extrabold text-slate-800">
                  {receiptModal.type === 'DEPOSIT' ? 'PHIẾU XÁC NHẬN KÝ QUỸ NHẬN LỚP' : 'BIÊN NHẬN PHIẾU HOÀN CỌC'}
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Mã chứng từ: #{String(receiptModal.data.id || '').slice(0, 8).toUpperCase()} • Trung tâm Gia sư CRM
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                className="print:hidden text-slate-400 hover:text-slate-600 cursor-pointer p-1"
              >
                <X size={18} />
              </button>
            </div>

            {receiptModal.type === 'DEPOSIT' ? (
              <div className="space-y-2.5 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Môn học / Khối lớp:</span>
                  <strong className="text-right">
                    {receiptModal.data.subject} ({formatGradeLabel(receiptModal.data.grade)})
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Phụ huynh:</span>
                  <strong>{receiptModal.data.parent?.fullName || 'Phụ huynh'}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Số tiền ký quỹ:</span>
                  <strong className="text-indigo-700 font-mono text-sm">
                    {Number(receiptModal.data.depositAmount || 0).toLocaleString('vi-VN')} VNĐ
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Trạng thái:</span>
                  <strong>
                    {DEPOSIT_STATUS_LABELS[receiptModal.data.depositStatus] || receiptModal.data.depositStatus}
                  </strong>
                </div>
                <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600">
                  <strong>Ghi chú / Cam kết:</strong>{' '}
                  {receiptModal.data.depositReason ||
                    'Tiền cọc được bảo chứng tại trung tâm và hoàn trả theo đúng quy chế dạy thử/nhận lớp.'}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Lớp / Môn:</span>
                  <strong>{receiptModal.data.tutorRequest?.subject || 'Lớp gia sư'}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Số tiền hoàn:</span>
                  <strong className="text-emerald-700 font-mono text-sm">
                    +{Number(receiptModal.data.amount || 0).toLocaleString('vi-VN')} VNĐ
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Thời gian chuyển khoản:</span>
                  <strong className="font-mono">
                    {receiptModal.data.transferredAt ? formatDateTime(receiptModal.data.transferredAt) : 'Chưa chuyển'}
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Trạng thái phiếu:</span>
                  <strong>{SLIP_STATUS_LABELS[receiptModal.data.status] || receiptModal.data.status}</strong>
                </div>
                <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600">
                  <strong>Lý do hoàn:</strong> {receiptModal.data.reasonNote || receiptModal.data.reason || 'Hoàn cọc theo quyết định của Ban quản trị'}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Xem Ảnh Biên Lai Chuyển Khoản (dùng SecureImage có JWT) */}
      {previewReceiptUrl &&
        createPortal(
          <div
            onClick={() => setPreviewReceiptUrl(null)}
            className="fixed inset-0 z-[80] bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-2xl w-full p-4 space-y-3 shadow-2xl border border-slate-200"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="text-sm font-bold text-slate-800">Biên lai chuyển khoản hoàn cọc</h4>
                <button
                  type="button"
                  onClick={() => setPreviewReceiptUrl(null)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="max-h-[75vh] flex items-center justify-center overflow-hidden bg-slate-50 rounded-xl p-2">
                <SecureImage
                  src={previewReceiptUrl}
                  alt="Biên lai chuyển khoản hoàn cọc"
                  className="max-h-[70vh] object-contain"
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </PageTemplate>
  );
}
