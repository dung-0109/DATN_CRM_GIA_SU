import React, { useState } from 'react';
import {
  RefreshCw,
  Search,
  RotateCcw,
  Eye,
  DollarSign,
  ShieldAlert,
  Building2,
  Download,
  Calendar,
  X,
} from 'lucide-react';
import MonthInput from '../../../components/MonthInput';
import { formatDate, formatDateTime } from '../../../utils/date';

const REASON_META: Record<string, { label: string; badge: string }> = {
  TRIAL_FAIL_NO_FAULT: {
    label: 'Dạy thử không đạt',
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  OFFICIAL_REJECT_NO_FAULT: {
    label: 'GS từ chối chốt lớp',
    badge: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
  },
  REDUCE_SESSIONS: {
    label: 'Giảm số buổi',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  PARENT_CANCELLED_AFTER_DEPOSIT: {
    label: 'PH hủy yêu cầu',
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  EARLY_CLASS_END_NO_FAULT: {
    label: 'Hủy / Đổi GS sớm',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  ADMIN_REMATCH_AFTER_DEPOSIT: {
    label: 'Ghép lại gia sư',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  ADMIN_REJECTED_REQUEST: {
    label: 'Admin từ chối YC',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

const TXN_META: Record<string, { label: string; cls: string; sign: '+' | '-' | '' }> = {
  DEPOSIT_HELD: { label: 'Nộp cọc nhận lớp', cls: 'bg-amber-50 text-amber-800 border-amber-200', sign: '+' },
  FEE_CONFIRMED: { label: 'Chốt phí kết nối', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200', sign: '+' },
  FORFEITED: { label: 'Giữ cọc (Lỗi GS)', cls: 'bg-purple-50 text-purple-700 border-purple-200', sign: '+' },
  DEPOSIT_REFUNDED: { label: 'Hoàn cọc gia sư', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', sign: '-' },
};

const TXN_STATUS_META: Record<string, { label: string; cls: string }> = {
  SUCCESSFUL: { label: 'Thành công', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  PENDING: { label: 'Đang chờ', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  FAILED: { label: 'Thất bại / Hủy', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const getReasonMeta = (type?: string) =>
  REASON_META[String(type || '')] || {
    label: 'Hoàn cọc khác',
    badge: 'bg-slate-100 text-slate-600 border-slate-200',
  };

const getSlipBank = (slip: any) => {
  const defAcc = slip?.tutor?.tutorBankAccounts?.[0];
  const bankName = defAcc?.bankName || slip?.bankName || '';
  const accountNumber = defAcc?.accountNumber || slip?.accountNumber || '';
  const accountHolder = defAcc?.accountHolder || slip?.accountHolder || '';
  return { bankName, accountNumber, accountHolder };
};

const getSlipClassInfo = (slip: any) => {
  const subject = slip?.tutorRequest?.subject || slip?.class?.tutorRequest?.subject || '';
  const grade = slip?.tutorRequest?.grade || slip?.class?.tutorRequest?.grade || slip?.class?.student?.grade || '';
  const student = slip?.tutorRequest?.student?.fullName || slip?.class?.student?.fullName || '';
  return { subject, grade, student };
};

export interface FinanceTabProps {
  loading: boolean;
  financeSubTab: 'overview' | 'refund-slips';
  setFinanceSubTab: (sub: 'overview' | 'refund-slips') => void;
  searchQuery: string;
  pageSize: number;
  refundSlips: any[];
  slipSearch: string;
  setSlipSearch: (val: string) => void;
  slipStatusFilter: 'ALL' | 'PENDING_TRANSFER' | 'TRANSFERRED' | 'COMPLETED' | 'DISPUTED';
  setSlipStatusFilter: (val: 'ALL' | 'PENDING_TRANSFER' | 'TRANSFERRED' | 'COMPLETED' | 'DISPUTED') => void;
  slipReasonFilter: string;
  setSlipReasonFilter: (val: string) => void;
  slipPage: number;
  setSlipPage: (p: number) => void;
  escrowStats: any;
  adminTransactions: any[];
  txnSearch: string;
  setTxnSearch: (val: string) => void;
  txnTypeFilter: string;
  setTxnTypeFilter: (val: string) => void;
  txnMonthFilter: string;
  setTxnMonthFilter: (val: string) => void;
  txnPage: number;
  setTxnPage: (p: number) => void;
  fetchStats: () => void;
  fetchRefundSlips: () => void;
  handleOpenBankConfigModal: () => void;
  handleExportCSV: () => void;
  onOpenSlipDetail: (slip: any) => void;
  onOpenTransferModal: (slip: any) => void;
  onOpenDisputeModal: (slip: any) => void;
  renderPagination: (
    current: number,
    totalPages: number,
    totalItems: number,
    setPage: (p: number) => void,
  ) => React.ReactNode;
}

export default function FinanceTab(props: FinanceTabProps) {
  const [txnStatusFilter, setTxnStatusFilter] = useState<'ALL' | 'SUCCESSFUL' | 'PENDING' | 'FAILED'>('ALL');
  const {
    loading,
    financeSubTab,
    setFinanceSubTab,
    searchQuery,
    pageSize,
    refundSlips,
    slipSearch,
    setSlipSearch,
    slipStatusFilter,
    setSlipStatusFilter,
    slipReasonFilter,
    setSlipReasonFilter,
    slipPage,
    setSlipPage,
    escrowStats,
    adminTransactions,
    txnSearch,
    setTxnSearch,
    txnTypeFilter,
    setTxnTypeFilter,
    txnMonthFilter,
    setTxnMonthFilter,
    txnPage,
    setTxnPage,
    fetchStats,
    fetchRefundSlips,
    handleOpenBankConfigModal,
    handleExportCSV,
    onOpenSlipDetail,
    onOpenTransferModal,
    onOpenDisputeModal,
    renderPagination,
  } = props;

  if (financeSubTab === 'refund-slips') {
    const filteredSlips = refundSlips.filter((slip) => {
      const matchStatus = slipStatusFilter === 'ALL' || slip.status === slipStatusFilter;
      const matchReason = slipReasonFilter === 'ALL' || slip.reasonType === slipReasonFilter;
      const q = (slipSearch || searchQuery).trim().toLowerCase();
      const bank = getSlipBank(slip);
      const clsInfo = getSlipClassInfo(slip);
      const matchSearch =
        !q ||
        String(slip.id || '').toLowerCase().includes(q) ||
        (slip.tutor?.fullName || '').toLowerCase().includes(q) ||
        (slip.tutor?.user?.phone || '').toLowerCase().includes(q) ||
        (slip.reasonNote || '').toLowerCase().includes(q) ||
        (slip.transferTxCode || '').toLowerCase().includes(q) ||
        bank.bankName.toLowerCase().includes(q) ||
        bank.accountNumber.toLowerCase().includes(q) ||
        clsInfo.subject.toLowerCase().includes(q) ||
        clsInfo.student.toLowerCase().includes(q);
      return matchStatus && matchReason && matchSearch;
    });
    const totalSlipPages = Math.max(1, Math.ceil(filteredSlips.length / pageSize));
    const safeSlipPage = Math.min(slipPage, totalSlipPages);
    const pagedSlips = filteredSlips.slice((safeSlipPage - 1) * pageSize, safeSlipPage * pageSize);
    const hasSlipFilter = slipStatusFilter !== 'ALL' || slipReasonFilter !== 'ALL' || slipSearch.trim() !== '';

    return (
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Phiếu Hoàn Cọc</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Theo dõi phân loại phiếu hoàn cọc, xác nhận chuyển khoản cho gia sư và đối soát khiếu nại
            </p>
          </div>
          <button
            type="button"
            onClick={() => fetchRefundSlips()}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
          <div className="relative flex-1 min-w-[220px] sm:max-w-xs">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={slipSearch}
              onChange={(e) => {
                setSlipSearch(e.target.value);
                setSlipPage(1);
              }}
              placeholder="Tìm mã phiếu, gia sư, SĐT, môn học, STK..."
              className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={slipStatusFilter}
            onChange={(e) => {
              setSlipStatusFilter(e.target.value as any);
              setSlipPage(1);
            }}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING_TRANSFER">Chờ Admin chuyển</option>
            <option value="DISPUTED">Đang khiếu nại</option>
            <option value="TRANSFERRED">Chờ GS xác nhận</option>
            <option value="COMPLETED">Đã hoàn tất</option>
          </select>
          <select
            value={slipReasonFilter}
            onChange={(e) => {
              setSlipReasonFilter(e.target.value);
              setSlipPage(1);
            }}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
          >
            <option value="ALL">Tất cả lý do hoàn</option>
            <option value="TRIAL_FAIL_NO_FAULT">Dạy thử không đạt</option>
            <option value="OFFICIAL_REJECT_NO_FAULT">GS từ chối chốt lớp</option>
            <option value="REDUCE_SESSIONS">Giảm số buổi</option>
            <option value="PARENT_CANCELLED_AFTER_DEPOSIT">PH hủy yêu cầu</option>
            <option value="EARLY_CLASS_END_NO_FAULT">Hủy / Đổi GS sớm</option>
            <option value="ADMIN_REMATCH_AFTER_DEPOSIT">Ghép lại gia sư</option>
            <option value="ADMIN_REJECTED_REQUEST">Admin từ chối YC</option>
          </select>
          {hasSlipFilter && (
            <button
              type="button"
              onClick={() => {
                setSlipSearch('');
                setSlipStatusFilter('ALL');
                setSlipReasonFilter('ALL');
                setSlipPage(1);
              }}
              className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={12} /> Xóa lọc
            </button>
          )}
        </div>

        {filteredSlips.length === 0 ? (
          <div className="py-14 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
            {refundSlips.length === 0
              ? 'Chưa có phiếu hoàn cọc nào phát sinh.'
              : 'Không tìm thấy phiếu hoàn cọc nào khớp bộ lọc hiện tại.'}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs min-w-[960px]">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3.5">Mã Phiếu / Ngày</th>
                  <th className="px-4 py-3.5">Gia Sư Nhận Hoàn</th>
                  <th className="px-4 py-3.5">Lý Do &amp; Lớp Liên Quan</th>
                  <th className="px-4 py-3.5">Tài Khoản Ngân Hàng</th>
                  <th className="px-4 py-3.5 text-right">Số Tiền Hoàn</th>
                  <th className="px-4 py-3.5">Trạng Thái</th>
                  <th className="px-4 py-3.5 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedSlips.map((slip) => {
                  const reasonMeta = getReasonMeta(slip.reasonType);
                  const bank = getSlipBank(slip);
                  const clsInfo = getSlipClassInfo(slip);
                  const isUrgent = slip.status === 'PENDING_TRANSFER' || slip.status === 'DISPUTED';
                  return (
                    <tr
                      key={slip.id}
                      className={`transition-colors ${
                        slip.status === 'DISPUTED'
                          ? 'bg-rose-50/35 hover:bg-rose-50/60'
                          : slip.status === 'PENDING_TRANSFER'
                            ? 'bg-amber-50/25 hover:bg-amber-50/50'
                            : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap align-top">
                        <div className="font-mono font-bold text-indigo-600">
                          #{String(slip.id || '').substring(0, 8).toUpperCase()}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {slip.createdAt ? formatDate(slip.createdAt) : '—'}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <div className="font-bold text-slate-800">{slip.tutor?.fullName || 'Gia sư'}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {slip.tutor?.user?.phone || 'Chưa có SĐT'}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top max-w-[280px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${reasonMeta.badge}`}>
                            {reasonMeta.label}
                          </span>
                          {(clsInfo.subject || clsInfo.student) && (
                            <span className="text-[11px] font-semibold text-slate-700">
                              {clsInfo.subject}
                              {clsInfo.grade ? ` (${clsInfo.grade})` : ''}
                              {clsInfo.student ? ` • HS ${clsInfo.student}` : ''}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 line-clamp-1" title={slip.reasonNote || ''}>
                          {slip.reasonNote || '—'}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        {bank.bankName && bank.accountNumber ? (
                          <div>
                            <div className="font-bold text-slate-800">{bank.bankName}</div>
                            <div className="font-mono text-indigo-600 font-semibold">{bank.accountNumber}</div>
                            {bank.accountHolder && (
                              <div className="text-[10px] text-slate-400 uppercase">{bank.accountHolder}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Gia sư chưa cập nhật STK</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                        <div className="font-mono font-extrabold text-emerald-700 text-sm">
                          {Number(slip.amount || 0).toLocaleString('vi-VN')} đ
                        </div>
                        {slip.transferredAt && (
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Chuyển: {formatDate(slip.transferredAt)}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            slip.status === 'PENDING_TRANSFER'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : slip.status === 'TRANSFERRED'
                                ? 'bg-sky-50 text-sky-800 border-sky-200'
                                : slip.status === 'COMPLETED'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              slip.status === 'PENDING_TRANSFER'
                                ? 'bg-amber-500'
                                : slip.status === 'TRANSFERRED'
                                  ? 'bg-sky-500'
                                  : slip.status === 'COMPLETED'
                                    ? 'bg-emerald-500'
                                    : 'bg-rose-500'
                            }`}
                          />
                          {slip.status === 'PENDING_TRANSFER'
                            ? 'Chờ chuyển khoản'
                            : slip.status === 'TRANSFERRED'
                              ? 'Chờ GS xác nhận'
                              : slip.status === 'COMPLETED'
                                ? 'Đã hoàn tất'
                                : 'Đang khiếu nại'}
                        </span>
                        {isUrgent && slip.status === 'DISPUTED' && slip.disputeNote && (
                          <div className="text-[10px] text-rose-600 mt-1 max-w-[160px] truncate" title={slip.disputeNote}>
                            {slip.disputeNote}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="Xem chi tiết phiếu hoàn cọc"
                            onClick={() => onOpenSlipDetail(slip)}
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                          >
                            <Eye size={15} />
                          </button>
                          {slip.status === 'PENDING_TRANSFER' && (
                            <button
                              type="button"
                              title="Xác nhận chuyển khoản hoàn cọc"
                              onClick={() => onOpenTransferModal(slip)}
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-200 transition-colors cursor-pointer"
                            >
                              <DollarSign size={15} />
                            </button>
                          )}
                          {slip.status === 'DISPUTED' && (
                            <button
                              type="button"
                              title="Xử lý khiếu nại hoàn cọc"
                              onClick={() => onOpenDisputeModal(slip)}
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 transition-colors cursor-pointer"
                            >
                              <ShieldAlert size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {renderPagination(safeSlipPage, totalSlipPages, filteredSlips.length, setSlipPage)}
      </div>
    );
  }

  // Báo cáo tài chính & Ký quỹ
  const totalCollected = Number(escrowStats?.totalDepositCollected ?? escrowStats?.totalHeldDeposit ?? 0);
  const totalRevenue = Number(
    escrowStats?.totalCenterRevenue ??
      escrowStats?.netEscrowRevenue ??
      escrowStats?.totalForfeitedDeposit ??
      0,
  );
  const totalRefunded = Number(escrowStats?.totalDepositRefunded ?? escrowStats?.totalRefundedDeposit ?? 0);
  const totalHolding =
    escrowStats?.totalHoldingDeposit !== undefined && escrowStats?.totalHoldingDeposit !== null
      ? Math.max(0, Number(escrowStats.totalHoldingDeposit))
      : Math.max(0, totalCollected - totalRevenue - totalRefunded);
  const pendingRefundAmt = refundSlips
    .filter((s) => s.status === 'PENDING_TRANSFER' || s.status === 'TRANSFERRED' || s.status === 'DISPUTED')
    .reduce((sum, s) => sum + Number(s.amount || 0), 0);

  const baseTotal = Math.max(totalRevenue + totalRefunded + totalHolding, 1);
  const revPct = Math.round((totalRevenue / baseTotal) * 100);
  const refPct = Math.round((totalRefunded / baseTotal) * 100);
  const holdPct = Math.max(0, 100 - revPct - refPct);

  const q = txnSearch.trim().toLowerCase();
  const filteredTxns = adminTransactions.filter((t) => {
    if (txnTypeFilter !== 'ALL' && t.type !== txnTypeFilter) return false;
    if (txnStatusFilter !== 'ALL' && (t.status || 'SUCCESSFUL') !== txnStatusFilter) return false;
    if (txnMonthFilter && t.createdAt) {
      const d = new Date(t.createdAt);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (ym !== txnMonthFilter) return false;
    }
    if (!q) return true;
    return (
      String(t.id || '').toLowerCase().includes(q) ||
      (t.reference || '').toLowerCase().includes(q) ||
      (t.tutor?.fullName || '').toLowerCase().includes(q) ||
      (t.tutor?.user?.phone || '').toLowerCase().includes(q) ||
      (t.class?.tutorRequest?.subject || '').toLowerCase().includes(q) ||
      (t.class?.student?.fullName || '').toLowerCase().includes(q)
    );
  });

  const totalTxnPages = Math.max(1, Math.ceil(filteredTxns.length / pageSize));
  const safeTxnPage = Math.min(txnPage, totalTxnPages);
  const pagedTxns = filteredTxns.slice((safeTxnPage - 1) * pageSize, safeTxnPage * pageSize);
  const hasTxnFilter =
    txnSearch.trim() !== '' || txnTypeFilter !== 'ALL' || txnStatusFilter !== 'ALL' || txnMonthFilter !== '';

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Báo Cáo Tài Chính &amp; Ký Quỹ</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Tổng hợp dòng tiền cọc ký quỹ, doanh thu phí kết nối và sổ chi tiết giao dịch (học phí tháng phụ huynh trả trực tiếp cho gia sư)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={handleOpenBankConfigModal}
            className="px-3.5 py-2 bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Building2 size={14} /> Tài khoản nhận cọc
          </button>
          <button
            type="button"
            onClick={() => {
              fetchStats();
              fetchRefundSlips();
            }}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-2 transition-colors"
          >
            <Download size={14} /> Xuất Excel (.CSV)
          </button>
        </div>
      </div>

      {/* 4 thẻ KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-4 bg-amber-50/60 border border-amber-200/90 rounded-2xl space-y-1">
          <span className="text-[11px] font-bold text-amber-800 uppercase block">Tổng cọc đã thu</span>
          <div className="text-2xl font-black text-amber-600 font-mono">
            {totalCollected.toLocaleString('vi-VN')} đ
          </div>
          <p className="text-[11px] text-slate-500">Tổng cọc gia sư đã nộp nhận lớp</p>
        </div>

        <div className="p-4 bg-indigo-50/60 border border-indigo-200/90 rounded-2xl space-y-1">
          <span className="text-[11px] font-bold text-indigo-800 uppercase block">Doanh thu trung tâm</span>
          <div className="text-2xl font-black text-indigo-600 font-mono">
            {totalRevenue.toLocaleString('vi-VN')} đ
          </div>
          <p className="text-[11px] text-slate-500">Phí kết nối chốt lớp &amp; cọc giữ lại</p>
        </div>

        <div className="p-4 bg-emerald-50/60 border border-emerald-200/90 rounded-2xl space-y-1">
          <span className="text-[11px] font-bold text-emerald-800 uppercase block">Đã hoàn gia sư</span>
          <div className="text-2xl font-black text-emerald-600 font-mono">
            {totalRefunded.toLocaleString('vi-VN')} đ
          </div>
          <p className="text-[11px] text-slate-500">Hoàn 100% hoặc hoàn theo tỷ lệ</p>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
          <span className="text-[11px] font-bold text-slate-600 uppercase block">Đang tạm giữ</span>
          <div className="text-2xl font-black text-slate-800 font-mono">
            {totalHolding.toLocaleString('vi-VN')} đ
          </div>
          {pendingRefundAmt > 0 ? (
            <button
              type="button"
              onClick={() => setFinanceSubTab('refund-slips')}
              className="text-[11px] font-bold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Phiếu hoàn chờ xử lý: {pendingRefundAmt.toLocaleString('vi-VN')} đ &rarr;
            </button>
          ) : (
            <p className="text-[11px] text-slate-500">Chờ kết thúc dạy thử / đối soát</p>
          )}
        </div>
      </div>

      {/* Thanh tỷ trọng dòng tiền */}
      <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-700">Cơ cấu phân bổ quỹ cọc ký quỹ</span>
          <span className="text-[11px] text-slate-400">
            Tổng cọc = Doanh thu + Đã hoàn + Đang tạm giữ
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-200/80 overflow-hidden flex">
          {totalRevenue > 0 && (
            <div
              className="h-full bg-indigo-600 transition-all duration-500"
              style={{ width: `${revPct}%` }}
              title={`Doanh thu: ${totalRevenue.toLocaleString('vi-VN')} đ (${revPct}%)`}
            />
          )}
          {totalRefunded > 0 && (
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${refPct}%` }}
              title={`Đã hoàn: ${totalRefunded.toLocaleString('vi-VN')} đ (${refPct}%)`}
            />
          )}
          {totalHolding > 0 && (
            <div
              className="h-full bg-amber-400 transition-all duration-500"
              style={{ width: `${holdPct}%` }}
              title={`Đang tạm giữ: ${totalHolding.toLocaleString('vi-VN')} đ (${holdPct}%)`}
            />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
            Doanh thu: <strong className="text-slate-800">{revPct}%</strong> ({totalRevenue.toLocaleString('vi-VN')} đ)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Đã hoàn gia sư: <strong className="text-slate-800">{refPct}%</strong> ({totalRefunded.toLocaleString('vi-VN')} đ)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            Đang tạm giữ: <strong className="text-slate-800">{holdPct}%</strong> ({totalHolding.toLocaleString('vi-VN')} đ)
          </span>
        </div>
      </div>

      {/* Sổ Chi Tiết Giao Dịch Ký Quỹ */}
      <div className="space-y-3">
        <div>
          <h4 className="text-sm font-bold text-slate-800">Sổ Chi Tiết Giao Dịch Ký Quỹ</h4>
          <p className="text-[11px] text-slate-400">
            Lịch sử từng khoản nộp cọc, chốt phí kết nối và hoàn cọc trên hệ thống
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80 print:hidden">
          <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={txnSearch}
              onChange={(e) => {
                setTxnSearch(e.target.value);
                setTxnPage(1);
              }}
              placeholder="Tìm gia sư, SĐT, môn học, nội dung..."
              className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
            />
          </div>

          <select
            aria-label="Lọc theo loại giao dịch"
            value={txnTypeFilter}
            onChange={(e) => {
              setTxnTypeFilter(e.target.value);
              setTxnPage(1);
            }}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <option value="ALL">Tất cả loại giao dịch</option>
            <option value="DEPOSIT_HELD">Nộp cọc nhận lớp</option>
            <option value="FEE_CONFIRMED">Chốt phí kết nối</option>
            <option value="DEPOSIT_REFUNDED">Hoàn cọc gia sư</option>
            <option value="FORFEITED">Giữ cọc (Lỗi GS)</option>
          </select>

          <select
            aria-label="Lọc theo trạng thái giao dịch"
            value={txnStatusFilter}
            onChange={(e) => {
              setTxnStatusFilter(e.target.value as any);
              setTxnPage(1);
            }}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <option value="ALL">Mọi trạng thái</option>
            <option value="SUCCESSFUL">Thành công</option>
            <option value="PENDING">Đang chờ</option>
            <option value="FAILED">Thất bại / Hủy</option>
          </select>

          {txnMonthFilter ? (
            <div className="inline-flex items-center gap-1.5">
              <MonthInput
                value={txnMonthFilter}
                onChange={(ym) => {
                  setTxnMonthFilter(ym);
                  setTxnPage(1);
                }}
              />
              <button
                type="button"
                onClick={() => {
                  setTxnMonthFilter('');
                  setTxnPage(1);
                }}
                title="Xem tất cả các tháng"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setTxnMonthFilter(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
                setTxnPage(1);
              }}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar size={12} /> Lọc theo tháng
            </button>
          )}

          {hasTxnFilter && (
            <button
              type="button"
              onClick={() => {
                setTxnSearch('');
                setTxnTypeFilter('ALL');
                setTxnStatusFilter('ALL');
                setTxnMonthFilter('');
                setTxnPage(1);
              }}
              className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={12} /> Xóa lọc
            </button>
          )}
        </div>

        {pagedTxns.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
            {adminTransactions.length === 0
              ? 'Chưa phát sinh giao dịch ký quỹ nào.'
              : 'Không tìm thấy giao dịch nào khớp bộ lọc hiện tại.'}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-xs min-w-[880px] border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="px-3.5 py-3 whitespace-nowrap">Thời gian</th>
                    <th className="px-3 py-3 whitespace-nowrap">Loại giao dịch</th>
                    <th className="px-3 py-3 whitespace-nowrap">Trạng thái</th>
                    <th className="px-3 py-3 whitespace-nowrap">Gia sư</th>
                    <th className="px-3 py-3 whitespace-nowrap">Lớp / Môn học</th>
                    <th className="px-3 py-3 min-w-[200px]">Diễn giải</th>
                    <th className="px-3.5 py-3 text-right whitespace-nowrap">Số tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pagedTxns.map((txn) => {
                    const meta = TXN_META[txn.type] || {
                      label: txn.type,
                      cls: 'bg-slate-100 text-slate-600 border-slate-200',
                      sign: '' as const,
                    };
                    const statusKey = txn.status || 'SUCCESSFUL';
                    const statusMeta = TXN_STATUS_META[statusKey] || {
                      label: statusKey,
                      cls: 'bg-slate-100 text-slate-600 border-slate-200',
                    };
                    const isFailed = statusKey === 'FAILED';
                    const isPending = statusKey === 'PENDING';
                    const isOut = meta.sign === '-';
                    const subject = txn.class?.tutorRequest?.subject;
                    const grade = txn.class?.tutorRequest?.grade;
                    return (
                      <tr key={txn.id} className={`hover:bg-slate-50/80 transition-colors ${isFailed ? 'opacity-60' : ''}`}>
                        <td className="px-3.5 py-3 whitespace-nowrap text-slate-600 font-medium">
                          {txn.createdAt ? formatDateTime(txn.createdAt) : '—'}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.cls}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.cls}`}>
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <div className="font-semibold text-slate-800 max-w-[150px] truncate">
                            {txn.tutor?.fullName || '—'}
                          </div>
                          {txn.tutor?.user?.phone && (
                            <div className="text-[11px] font-mono text-slate-400">
                              {txn.tutor.user.phone}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {subject ? (
                            <>
                              <div className="font-semibold text-slate-800">
                                {subject}
                                {grade ? <span className="font-normal text-slate-400"> ({grade})</span> : null}
                              </div>
                              {txn.class?.student?.fullName && (
                                <div className="text-[11px] text-slate-400">
                                  HS: {txn.class.student.fullName}
                                </div>
                              )}
                            </>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3 max-w-[260px]">
                          <p className="text-slate-600 line-clamp-2" title={txn.reference || ''}>
                            {txn.reference || '—'}
                          </p>
                        </td>
                        <td
                          className={`px-3.5 py-3 text-right font-mono font-bold whitespace-nowrap ${
                            isFailed
                              ? 'text-slate-400 line-through'
                              : isPending
                                ? 'text-amber-700'
                                : isOut
                                  ? 'text-emerald-600'
                                  : 'text-slate-800'
                          }`}
                        >
                          {isFailed ? '' : meta.sign}
                          {Number(txn.amount || 0).toLocaleString('vi-VN')} đ
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {renderPagination(safeTxnPage, totalTxnPages, filteredTxns.length, setTxnPage)}
          </div>
        )}
      </div>
    </div>
  );
}
