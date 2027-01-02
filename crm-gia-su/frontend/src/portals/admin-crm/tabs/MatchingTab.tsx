import React from 'react';
import {
  RefreshCw,
  Search,
  RotateCcw,
  Users,
  Clock,
  AlertTriangle,
  Eye,
  CheckCircle2,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { formatDate } from '../../../utils/date';
import { calculateDepositAmount } from '../../../utils/deposit';

const TRIAL_VERDICT_LABELS: Record<string, string> = {
  FAILED_NO_FAULT: 'Không đạt (Không lỗi GS)',
  FAILED_TUTOR_FAULT: 'Không đạt (Lỗi gia sư)',
  FAILED_CLIENT_FAULT: 'Không đạt (Phía gia đình)',
  PASSED: 'Đạt yêu cầu',
};

export interface MatchingTabProps {
  loading: boolean;
  searchQuery: string;
  handleSearchChange: (val: string) => void;
  requestPriorityFilter: 'ALL' | 'OVERDUE_NEW' | 'HAS_APPLICANTS' | 'PENDING_VERDICT' | 'OVERDUE_DEPOSIT';
  setRequestPriorityFilter: (val: 'ALL' | 'OVERDUE_NEW' | 'HAS_APPLICANTS' | 'PENDING_VERDICT' | 'OVERDUE_DEPOSIT') => void;
  requestStatusFilter: string;
  setRequestStatusFilter: (val: string) => void;
  filteredRequests: any[];
  paginatedRequests: any[];
  requestPage: number;
  totalRequestPages: number;
  setRequestPage: (p: number) => void;
  rematchingId: string | null;
  fetchTutorRequests: () => void;
  fetchTutors: () => void;
  onNavigateRequest: (reqId: string) => void;
  onNavigateCandidates: (reqId: string) => void;
  confirmPublishRequest: (req: any) => void;
  confirmRematchRequest: (req: any) => void;
  onOpenVerdictModal: (req: any) => void;
  onOpenRejectModal: (req: any) => void;
  renderPagination: (
    current: number,
    totalPages: number,
    totalItems: number,
    setPage: (p: number) => void,
  ) => React.ReactNode;
}

export default function MatchingTab(props: MatchingTabProps) {
  const {
    loading,
    searchQuery,
    handleSearchChange,
    requestPriorityFilter,
    setRequestPriorityFilter,
    requestStatusFilter,
    setRequestStatusFilter,
    filteredRequests,
    paginatedRequests,
    requestPage,
    totalRequestPages,
    setRequestPage,
    rematchingId,
    fetchTutorRequests,
    fetchTutors,
    onNavigateRequest,
    onNavigateCandidates,
    confirmPublishRequest,
    confirmRematchRequest,
    onOpenVerdictModal,
    onOpenRejectModal,
    renderPagination,
  } = props;

  const hasReqFilter = requestStatusFilter !== 'ALL' || requestPriorityFilter !== 'ALL' || searchQuery.trim() !== '';

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Điều Phối Ghép Lớp</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Tiếp nhận yêu cầu tìm gia sư, duyệt đăng bảng tin, chọn ứng viên và phân xử dạy thử
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            fetchTutorRequests();
            fetchTutors();
          }}
          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
        </button>
      </div>

      {/* TUTOR REQUESTS */}
      <div className="space-y-4">
        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
          <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm mã, môn, PH, HS, SĐT..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <select
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
            value={requestPriorityFilter}
            onChange={(e) => {
              setRequestPriorityFilter(e.target.value as any);
              setRequestPage(1);
            }}
          >
            <option value="ALL">Mọi mức ưu tiên</option>
            <option value="OVERDUE_NEW">Chờ duyệt đăng &gt; 24h</option>
            <option value="HAS_APPLICANTS">Có GS ứng tuyển</option>
            <option value="PENDING_VERDICT">Chờ phân xử dạy thử</option>
            <option value="OVERDUE_DEPOSIT">GS chưa cọc &gt; 24h</option>
          </select>
          <select
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
            value={requestStatusFilter}
            onChange={(e) => {
              setRequestStatusFilter(e.target.value);
              setRequestPage(1);
            }}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="NEW">Chờ duyệt đăng</option>
            <option value="PUBLISHED">Đã đăng bảng tin</option>
            <option value="CONSULTING">Đang ghép / Dạy thử</option>
            <option value="MATCHED">Đã thành lớp</option>
            <option value="CANCELLED">Đã hủy / Từ chối</option>
          </select>
          {hasReqFilter && (
            <button
              type="button"
              onClick={() => {
                setRequestStatusFilter('ALL');
                setRequestPriorityFilter('ALL');
                handleSearchChange('');
              }}
              className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={12} /> Xóa lọc
            </button>
          )}
        </div>

        {filteredRequests.length === 0 ? (
          <div className="py-14 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
            Không tìm thấy yêu cầu tìm gia sư nào khớp bộ lọc hiện tại.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs min-w-[1080px] border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="px-3.5 py-3 whitespace-nowrap">Mã YC</th>
                  <th className="px-3 py-3 whitespace-nowrap">Môn học</th>
                  <th className="px-3 py-3 whitespace-nowrap">Hình thức</th>
                  <th className="px-3 py-3 whitespace-nowrap">Học sinh</th>
                  <th className="px-3 py-3 whitespace-nowrap">Phụ huynh</th>
                  <th className="px-3 py-3 whitespace-nowrap">Lịch dự kiến</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Học phí</th>
                  <th className="px-3 py-3 whitespace-nowrap">Ứng viên / GS</th>
                  <th className="px-3 py-3 whitespace-nowrap">Trạng thái</th>
                  <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedRequests.map((req) => {
                  const appliedCount = (req.classApplications || []).filter((a: any) => a.status !== 'REJECTED').length;
                  const nowMs = Date.now();
                  const createdMs = req.createdAt ? new Date(req.createdAt).getTime() : nowMs;
                  const approvedMs = req.clientApprovedAt ? new Date(req.clientApprovedAt).getTime() : null;
                  const updatedMs = req.updatedAt ? new Date(req.updatedAt).getTime() : createdMs;
                  const isNewOver24h = req.status === 'NEW' && !req.proposedTutorId && nowMs - createdMs > 24 * 3600 * 1000;
                  const isParentOver24h = Boolean(req.proposedTutorId) && !req.clientApprovedAt && req.status !== 'CANCELLED' && nowMs - updatedMs > 24 * 3600 * 1000;
                  const isDepositOver24h = Boolean(approvedMs) && !req.depositPaid && req.status !== 'CANCELLED' && nowMs - (approvedMs || nowMs) > 24 * 3600 * 1000;
                  const isOpen = req.status !== 'MATCHED' && req.status !== 'CANCELLED';

                  const statusStyle =
                    req.status === 'NEW'
                      ? 'bg-slate-100 text-slate-700 border-slate-200'
                      : req.status === 'PUBLISHED'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : req.status === 'CONSULTING'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : req.status === 'MATCHED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200';
                  const statusText =
                    req.status === 'NEW'
                      ? 'Chờ duyệt đăng'
                      : req.status === 'PUBLISHED'
                        ? 'Đã đăng bảng tin'
                        : req.status === 'CONSULTING'
                          ? !req.proposedTutorId
                            ? 'Đang tư vấn'
                            : !req.clientApprovedAt
                              ? 'Chờ PH duyệt GS'
                              : !req.depositPaid && req.depositReceiptUrl
                                ? 'Chờ duyệt bill cọc'
                                : !req.depositPaid
                                  ? 'Chờ GS nộp cọc'
                                  : req.trialCompleted
                                    ? 'Đã dạy thử'
                                    : req.trialScheduleTutor === 'Đồng ý'
                                      ? 'Đang dạy thử'
                                      : 'Chờ lên lịch thử'
                          : req.status === 'MATCHED'
                            ? 'Đã thành lớp'
                            : req.status === 'CANCELLED'
                              ? 'Đã hủy'
                              : req.status;

                  const needsVerdict = Boolean(
                    req.depositPaid &&
                      (req.clientTrialPassed === false || req.tutorOfficialAccepted === false) &&
                      !req.adminTrialVerdict,
                  );

                  return (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onNavigateRequest(req.id)}
                          className="font-mono font-bold text-indigo-600 hover:underline cursor-pointer"
                        >
                          #{req.id.slice(0, 8)}
                        </button>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {req.createdAt ? formatDate(req.createdAt) : '—'}
                        </div>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="font-bold text-slate-800">{req.subject}</div>
                        <div className="text-[11px] text-slate-400">{req.grade}</div>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            req.learningMode === 'ONLINE'
                              ? 'bg-sky-50 text-sky-700 border-sky-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {req.learningMode === 'ONLINE' ? 'Online' : 'Tại nhà'}
                        </span>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-800 max-w-[140px] truncate" title={req.student?.fullName || ''}>
                          {req.student?.fullName || '—'}
                        </div>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-700 max-w-[140px] truncate" title={req.parent?.fullName || ''}>
                          {req.parent?.fullName || '—'}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {req.parent?.user?.phone || req.parent?.phone || '—'}
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <div className="font-semibold text-slate-700 whitespace-nowrap">{req.sessionsPerWeek} b/tuần</div>
                        <div className="text-[11px] text-slate-400 max-w-[155px] truncate" title={req.scheduleNotes || req.address || ''}>
                          {req.scheduleNotes || 'Thỏa thuận'}
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        <div className="font-mono font-bold text-emerald-600">
                          {Number(req.budgetPerSession || 0).toLocaleString('vi-VN')} đ/b
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">
                          Cọc {Number(req.depositAmount || calculateDepositAmount(req.budgetPerSession, req.sessionsPerWeek)).toLocaleString('vi-VN')}
                        </div>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        {req.proposedTutor?.fullName ? (
                          <div className="font-semibold text-indigo-700 max-w-[140px] truncate" title={req.proposedTutor.fullName}>
                            {req.proposedTutor.fullName}
                          </div>
                        ) : appliedCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => onNavigateCandidates(req.id)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold cursor-pointer transition-colors"
                          >
                            <Users size={11} /> {appliedCount} ứng viên
                          </button>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusStyle}`}>
                          {statusText}
                        </span>
                        {req.trialCompleted && req.clientTrialPassed === true && req.status !== 'MATCHED' && (
                          <div className={`mt-1 text-[10px] font-bold flex items-center gap-1 ${req.tutorOfficialAccepted === false ? 'text-rose-600' : 'text-sky-700'}`}>
                            <Clock size={10} />
                            {req.tutorOfficialAccepted === false ? 'GS từ chối dạy tiếp' : 'Chờ GS xác nhận'}
                          </div>
                        )}
                        {req.trialCompleted && req.clientTrialPassed === false && (
                          <div className="mt-1 text-[10px] font-bold text-rose-600 flex items-center gap-1">
                            <AlertTriangle size={10} />
                            {req.adminTrialVerdict
                              ? TRIAL_VERDICT_LABELS[req.adminTrialVerdict] || req.adminTrialVerdict
                              : 'Chờ phân xử'}
                          </div>
                        )}
                        {isNewOver24h && (
                          <div className="mt-1 text-[10px] font-bold text-rose-600 flex items-center gap-1">
                            <AlertTriangle size={10} /> Quá 24h
                          </div>
                        )}
                        {isParentOver24h && (
                          <div className="mt-1 text-[10px] font-bold text-amber-700 flex items-center gap-1">
                            <Clock size={10} /> PH chưa duyệt &gt;24h
                          </div>
                        )}
                        {!req.depositPaid && req.depositReceiptUrl && (
                          <div className="mt-1">
                            <button
                              type="button"
                              onClick={() => onNavigateRequest(req.id)}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-bold cursor-pointer"
                            >
                              <Clock size={10} /> Chờ duyệt bill cọc
                            </button>
                          </div>
                        )}
                        {isDepositOver24h && !req.depositReceiptUrl && (
                          <div className="mt-1 text-[10px] font-bold text-rose-600 flex items-center gap-1">
                            <AlertTriangle size={10} /> GS chưa cọc &gt;24h
                          </div>
                        )}
                      </td>

                      <td className="px-3.5 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onNavigateRequest(req.id)}
                            title="Xem chi tiết yêu cầu"
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                          >
                            <Eye size={15} />
                          </button>

                          {req.status === 'NEW' && !req.proposedTutorId && (
                            <button
                              type="button"
                              disabled={rematchingId === req.id}
                              onClick={() => confirmPublishRequest(req)}
                              title="Duyệt đăng lên Bảng tin"
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <CheckCircle2 size={15} />
                            </button>
                          )}

                          {isOpen && appliedCount > 0 && !req.clientApprovedAt && !req.depositPaid && !req.depositReceiptUrl && (
                            <button
                              type="button"
                              onClick={() => onNavigateCandidates(req.id)}
                              title={`Chọn gia sư từ ${appliedCount} ứng viên`}
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                            >
                              <Users size={15} />
                            </button>
                          )}

                          {needsVerdict && (
                            <button
                              type="button"
                              onClick={() => onOpenVerdictModal(req)}
                              title={
                                req.tutorOfficialAccepted === false
                                  ? 'Phân xử cọc (Gia sư từ chối chốt lớp chính thức)'
                                  : 'Phân xử kết quả dạy thử không đạt'
                              }
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                            >
                              <ShieldAlert size={15} />
                            </button>
                          )}

                          {isOpen && req.proposedTutorId && !needsVerdict && (
                            <button
                              type="button"
                              onClick={() => confirmRematchRequest(req)}
                              disabled={rematchingId === req.id}
                              title="Ghép lại gia sư khác (Rematch)"
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <RefreshCw size={15} className={rematchingId === req.id ? 'animate-spin' : ''} />
                            </button>
                          )}

                          {req.status === 'NEW' && !req.proposedTutorId && (
                            <button
                              type="button"
                              onClick={() => onOpenRejectModal(req)}
                              title="Từ chối yêu cầu"
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                            >
                              <XCircle size={15} />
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
        {renderPagination(requestPage, totalRequestPages, filteredRequests.length, setRequestPage)}
      </div>
    </div>
  );
}
