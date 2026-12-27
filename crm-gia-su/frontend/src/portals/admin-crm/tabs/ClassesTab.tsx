import React from 'react';
import {
  RefreshCw,
  Search,
  RotateCcw,
  CheckCircle2,
  Eye,
  XCircle,
} from 'lucide-react';
import { formatDate } from '../../../utils/date';

const CLASS_STATUS_LABELS: Record<string, string> = {
  TEACHING: 'Đang giảng dạy',
  CLOSED: 'Đã kết thúc',
  DEPOSIT: 'Chờ nộp cọc',
  TRIAL: 'Đang dạy thử',
};

const formatDayShort = (d: number) => (d === 8 || d === 0 ? 'CN' : `T${d}`);

export interface ClassesTabProps {
  loading: boolean;
  classSubTab: 'list' | 'requests';
  searchQuery: string;
  handleSearchChange: (val: string) => void;
  classStatusFilter: string;
  setClassStatusFilter: (val: string) => void;
  classes: any[];
  filteredClasses: any[];
  paginatedClasses: any[];
  classPage: number;
  totalClassPages: number;
  setClassPage: (p: number) => void;
  warrantyRequests: any[];
  warrantySearch: string;
  setWarrantySearch: (val: string) => void;
  warrantyTypeFilter: 'ALL' | 'CLOSE_CLASS' | 'REPLACE_TUTOR';
  setWarrantyTypeFilter: (val: 'ALL' | 'CLOSE_CLASS' | 'REPLACE_TUTOR') => void;
  warrantyTutorFilter: 'ALL' | 'PENDING' | 'AGREED' | 'DISPUTED';
  setWarrantyTutorFilter: (val: 'ALL' | 'PENDING' | 'AGREED' | 'DISPUTED') => void;
  warrantyPage: number;
  setWarrantyPage: (p: number) => void;
  pageSize: number;
  fetchClasses: () => void;
  fetchDisputesAndReviews: () => void;
  handleOpenClassDetail: (classId: string) => void;
  setSelectedWarrantyDetail: (cls: any) => void;
  onConfirmDismissWarranty: (cls: any) => void;
  openClassVerdictModal: (cls: any, action: 'CLOSE_CLASS' | 'REPLACE_TUTOR', isDirectClose?: boolean) => void;
  renderPagination: (
    current: number,
    totalPages: number,
    totalItems: number,
    setPage: (p: number) => void,
  ) => React.ReactNode;
}

export default function ClassesTab(props: ClassesTabProps) {
  const {
    loading,
    classSubTab,
    searchQuery,
    handleSearchChange,
    classStatusFilter,
    setClassStatusFilter,
    classes,
    filteredClasses,
    paginatedClasses,
    classPage,
    totalClassPages,
    setClassPage,
    warrantyRequests,
    warrantySearch,
    setWarrantySearch,
    warrantyTypeFilter,
    setWarrantyTypeFilter,
    warrantyTutorFilter,
    setWarrantyTutorFilter,
    warrantyPage,
    setWarrantyPage,
    pageSize,
    fetchClasses,
    fetchDisputesAndReviews,
    handleOpenClassDetail,
    setSelectedWarrantyDetail,
    onConfirmDismissWarranty,
    openClassVerdictModal,
    renderPagination,
  } = props;

  const hasClassFilter = classStatusFilter !== 'ALL' || searchQuery.trim() !== '';

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-800">
            {classSubTab === 'requests' ? 'Yêu Cầu Hủy Lớp & Đổi Gia Sư' : 'Danh Sách Lớp Học'}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {classSubTab === 'requests'
              ? 'Đối soát buổi đã dạy, xem xác nhận gia sư và phân xử đóng lớp hoặc đổi gia sư mới'
              : 'Theo dõi lịch học cố định, tiến độ buổi dạy và chi tiết từng lớp học chính thức'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            fetchClasses();
            fetchDisputesAndReviews();
          }}
          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
        </button>
      </div>

      {classSubTab === 'requests' ? (
        (() => {
          const q = warrantySearch.trim().toLowerCase();
          const hasWarrantyFilter =
            q.length > 0 || warrantyTypeFilter !== 'ALL' || warrantyTutorFilter !== 'ALL';
          const filteredWarranty = warrantyRequests.filter((cls) => {
            if (warrantyTypeFilter !== 'ALL' && cls.requestType !== warrantyTypeFilter) return false;
            const tutorDec = cls.tutorDecision || 'PENDING';
            if (warrantyTutorFilter !== 'ALL' && tutorDec !== warrantyTutorFilter) return false;
            if (!q) return true;
            return (
              (cls.id || '').toLowerCase().includes(q) ||
              (cls.student?.fullName || '').toLowerCase().includes(q) ||
              (cls.parent?.fullName || '').toLowerCase().includes(q) ||
              (cls.tutor?.fullName || '').toLowerCase().includes(q) ||
              (cls.tutorRequest?.subject || '').toLowerCase().includes(q) ||
              (cls.cancelReason || '').toLowerCase().includes(q) ||
              (cls.tutorNote || '').toLowerCase().includes(q)
            );
          });
          const totalWarrantyPages = Math.max(1, Math.ceil(filteredWarranty.length / pageSize));
          const safeWarrantyPage = Math.min(warrantyPage, totalWarrantyPages);
          const pagedWarranty = filteredWarranty.slice(
            (safeWarrantyPage - 1) * pageSize,
            safeWarrantyPage * pageSize,
          );

          return (
            <div className="space-y-4">
              {/* Thanh lọc & tìm kiếm */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
                <div className="flex flex-wrap items-center gap-2 flex-1">
                  <div className="relative flex-1 min-w-[200px] sm:max-w-[260px]">
                    <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Tìm mã lớp, môn, HS, PH, GS, lý do..."
                      value={warrantySearch}
                      onChange={(e) => {
                        setWarrantySearch(e.target.value);
                        setWarrantyPage(1);
                      }}
                      className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <select
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                    value={warrantyTypeFilter}
                    onChange={(e) => {
                      setWarrantyTypeFilter(e.target.value as 'ALL' | 'CLOSE_CLASS' | 'REPLACE_TUTOR');
                      setWarrantyPage(1);
                    }}
                  >
                    <option value="ALL">Tất cả loại yêu cầu</option>
                    <option value="CLOSE_CLASS">Yêu cầu hủy lớp</option>
                    <option value="REPLACE_TUTOR">Yêu cầu đổi gia sư</option>
                  </select>
                  <select
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                    value={warrantyTutorFilter}
                    onChange={(e) => {
                      setWarrantyTutorFilter(e.target.value as 'ALL' | 'PENDING' | 'AGREED' | 'DISPUTED');
                      setWarrantyPage(1);
                    }}
                  >
                    <option value="ALL">Tất cả xác nhận GS</option>
                    <option value="PENDING">Chờ GS xác nhận</option>
                    <option value="AGREED">GS đã đồng ý</option>
                    <option value="DISPUTED">GS phản đối</option>
                  </select>
                  {hasWarrantyFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setWarrantySearch('');
                        setWarrantyTypeFilter('ALL');
                        setWarrantyTutorFilter('ALL');
                        setWarrantyPage(1);
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw size={12} /> Xóa lọc
                    </button>
                  )}
                </div>
              </div>

              {warrantyRequests.length === 0 ? (
                <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  <CheckCircle2 size={36} className="mx-auto text-emerald-500 mb-2 opacity-60" />
                  <h4 className="text-sm font-bold text-slate-700">Không có yêu cầu hủy lớp / đổi gia sư nào!</h4>
                  <p className="text-xs text-slate-400">Các lớp học chính thức đang vận hành ổn định.</p>
                </div>
              ) : pagedWarranty.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  Không tìm thấy yêu cầu nào khớp bộ lọc hiện tại.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full text-left text-xs min-w-[1060px] border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                          <th className="px-3.5 py-3 whitespace-nowrap">Mã lớp / Môn học</th>
                          <th className="px-3 py-3 whitespace-nowrap">Học sinh / Phụ huynh</th>
                          <th className="px-3 py-3 whitespace-nowrap">Gia sư hiện tại</th>
                          <th className="px-3 py-3 text-center whitespace-nowrap">Loại yêu cầu</th>
                          <th className="px-3 py-3 whitespace-nowrap">Lý do &amp; Phản hồi GS</th>
                          <th className="px-3 py-3 whitespace-nowrap">Đối soát buổi</th>
                          <th className="px-3 py-3 text-center whitespace-nowrap">Xác nhận GS</th>
                          <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {pagedWarranty.map((cls) => {
                          const isCloseReq = cls.requestType === 'CLOSE_CLASS';
                          const tutorDec = cls.tutorDecision || 'PENDING';
                          const recon = cls.reconciliation;
                          return (
                            <tr key={cls.warrantyClaimId || cls.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="px-3.5 py-3 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => handleOpenClassDetail(cls.id)}
                                  className="font-mono font-bold text-indigo-600 hover:underline cursor-pointer"
                                >
                                  #{cls.id.slice(0, 8)}
                                </button>
                                <div className="font-bold text-slate-800 mt-0.5">
                                  {cls.tutorRequest?.subject || 'Môn học'}
                                  <span className="font-normal text-slate-400">
                                    {' '}({cls.tutorRequest?.grade || cls.student?.grade || '—'})
                                  </span>
                                </div>
                              </td>

                              <td className="px-3 py-3 whitespace-nowrap">
                                <div className="font-semibold text-slate-800 max-w-[160px] truncate" title={cls.student?.fullName || ''}>
                                  {cls.student?.fullName || '—'}
                                </div>
                                <div className="text-[11px] text-slate-500 max-w-[160px] truncate" title={cls.parent?.fullName || ''}>
                                  PH: {cls.parent?.fullName || '—'}
                                </div>
                              </td>

                              <td className="px-3 py-3 whitespace-nowrap">
                                <div className="font-semibold text-indigo-700 max-w-[150px] truncate" title={cls.tutor?.fullName || ''}>
                                  {cls.tutor?.fullName || 'Chưa rõ'}
                                </div>
                                {cls.tutor?.user?.phone && (
                                  <div className="text-[11px] font-mono text-slate-400">{cls.tutor.user.phone}</div>
                                )}
                              </td>

                              <td className="px-3 py-3 text-center whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                    isCloseReq
                                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                                      : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                  }`}
                                >
                                  {isCloseReq ? 'Hủy lớp' : 'Đổi gia sư'}
                                </span>
                              </td>

                              <td className="px-3 py-3 max-w-[260px]">
                                <div
                                  className="text-xs text-slate-700 line-clamp-2"
                                  title={cls.cancelReason || 'Yêu cầu hỗ trợ lớp học'}
                                >
                                  {cls.cancelReason || 'Yêu cầu hỗ trợ lớp học'}
                                </div>
                                {cls.tutorNote && (
                                  <div
                                    className="text-[11px] text-slate-500 italic truncate mt-0.5"
                                    title={`Phản hồi GS: ${cls.tutorNote}`}
                                  >
                                    GS: “{cls.tutorNote}”
                                  </div>
                                )}
                              </td>

                              <td className="px-3 py-3 whitespace-nowrap">
                                {recon ? (
                                  <div>
                                    <div className="text-[11px] text-slate-600">
                                      <span className="font-bold text-slate-800">{recon.confirmedCount}</span> XN
                                      <span className="text-slate-300 mx-1">•</span>
                                      <span className="font-semibold text-amber-700">{recon.attendedCount}</span> chờ
                                      <span className="text-slate-300 mx-1">•</span>
                                      <span className="font-semibold text-rose-600">{recon.scheduledFutureCount}</span> hủy
                                    </div>
                                    <div className="text-[11px] font-mono font-bold text-emerald-600 mt-0.5">
                                      {Number(recon.estimatedConfirmedFee || 0).toLocaleString('vi-VN')} đ
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>

                              <td className="px-3 py-3 text-center whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                    tutorDec === 'AGREED'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : tutorDec === 'DISPUTED'
                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                        : 'bg-amber-50 text-amber-800 border-amber-200'
                                  }`}
                                >
                                  {tutorDec === 'AGREED'
                                    ? 'GS đã đồng ý'
                                    : tutorDec === 'DISPUTED'
                                      ? 'GS phản đối'
                                      : 'Chờ GS xác nhận'}
                                </span>
                              </td>

                              <td className="px-3.5 py-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedWarrantyDetail(cls)}
                                    title="Xem chi tiết yêu cầu"
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                  >
                                    <Eye size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onConfirmDismissWarranty(cls)}
                                    title="Từ chối yêu cầu (Giữ lớp tiếp tục)"
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-amber-700 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer"
                                  >
                                    <RotateCcw size={14} />
                                  </button>
                                  {!isCloseReq ? (
                                    <button
                                      type="button"
                                      onClick={() => openClassVerdictModal(cls, 'REPLACE_TUTOR', false)}
                                      title="Phân xử & Đổi gia sư mới"
                                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-200 transition-colors cursor-pointer"
                                    >
                                      <RefreshCw size={15} />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => openClassVerdictModal(cls, 'CLOSE_CLASS', false)}
                                      title="Phân xử & Đóng lớp"
                                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 transition-colors cursor-pointer"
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
                  {renderPagination(safeWarrantyPage, totalWarrantyPages, filteredWarranty.length, setWarrantyPage)}
                </div>
              )}
            </div>
          );
        })()
      ) : (
        <>
          {/* Thanh lọc & tìm kiếm */}
          <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
            <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm mã lớp, môn, HS, PH, GS..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <select
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
              value={classStatusFilter}
              onChange={(e) => {
                setClassStatusFilter(e.target.value);
                setClassPage(1);
              }}
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="TEACHING">Đang giảng dạy</option>
              <option value="CLOSED">Đã kết thúc</option>
            </select>
            {hasClassFilter && (
              <button
                type="button"
                onClick={() => {
                  setClassStatusFilter('ALL');
                  handleSearchChange('');
                }}
                className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={12} /> Xóa lọc
              </button>
            )}
          </div>

          {filteredClasses.length === 0 ? (
            <div className="py-14 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
              {classes.length === 0
                ? 'Chưa có lớp học chính thức nào trên hệ thống.'
                : 'Không tìm thấy lớp học nào khớp bộ lọc hiện tại.'}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-xs min-w-[1060px] border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="px-3.5 py-3 whitespace-nowrap">Mã lớp</th>
                      <th className="px-3 py-3 whitespace-nowrap">Môn học</th>
                      <th className="px-3 py-3 whitespace-nowrap">Học sinh</th>
                      <th className="px-3 py-3 whitespace-nowrap">Phụ huynh</th>
                      <th className="px-3 py-3 whitespace-nowrap">Gia sư</th>
                      <th className="px-3 py-3 whitespace-nowrap">Lịch cố định</th>
                      <th className="px-3 py-3 text-right whitespace-nowrap">Học phí / b</th>
                      <th className="px-3 py-3 text-center whitespace-nowrap">Trạng thái</th>
                      <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedClasses.map((cls) => {
                      const schedules = Array.isArray(cls.classSchedules) ? cls.classSchedules : [];
                      const scheduleSummary =
                        schedules.length > 0
                          ? schedules.map((s: any) => `${formatDayShort(s.dayOfWeek)} (${s.slotStart})`).join(', ')
                          : 'Chưa xếp lịch';

                      return (
                        <tr key={cls.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-3.5 py-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleOpenClassDetail(cls.id)}
                              className="font-mono font-bold text-indigo-600 hover:underline cursor-pointer"
                            >
                              #{cls.id.slice(0, 8)}
                            </button>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {cls.createdAt ? formatDate(cls.createdAt) : '—'}
                            </div>
                          </td>

                          <td className="px-3 py-3 whitespace-nowrap">
                            <div className="font-bold text-slate-800">{cls.tutorRequest?.subject || 'Lớp học'}</div>
                            <div className="text-[11px] text-slate-400">
                              {cls.tutorRequest?.grade || cls.student?.grade || '—'}
                              {cls.tutorRequest?.learningMode === 'ONLINE' ? ' • Online' : ''}
                            </div>
                          </td>

                          <td className="px-3 py-3 whitespace-nowrap">
                            <div className="font-semibold text-slate-800 max-w-[140px] truncate" title={cls.student?.fullName || ''}>
                              {cls.student?.fullName || '—'}
                            </div>
                          </td>

                          <td className="px-3 py-3 whitespace-nowrap">
                            <div className="font-semibold text-slate-700 max-w-[140px] truncate" title={cls.parent?.fullName || ''}>
                              {cls.parent?.fullName || '—'}
                            </div>
                            <div className="text-[11px] font-mono text-slate-400">
                              {cls.parent?.user?.phone || '—'}
                            </div>
                          </td>

                          <td className="px-3 py-3 whitespace-nowrap">
                            <div className="font-semibold text-indigo-700 max-w-[140px] truncate" title={cls.tutor?.fullName || ''}>
                              {cls.tutor?.fullName || '—'}
                            </div>
                            <div className="text-[11px] font-mono text-slate-400">
                              {cls.tutor?.user?.phone || '—'}
                            </div>
                          </td>

                          <td className="px-3 py-3">
                            <div className="text-[11px] font-medium text-slate-700 max-w-[165px] truncate" title={scheduleSummary}>
                              {scheduleSummary}
                            </div>
                          </td>

                          <td className="px-3 py-3 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                            {Number(cls.tutorWageRate || cls.hourlyRate || 0).toLocaleString('vi-VN')} đ
                          </td>

                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                cls.status === 'TEACHING'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {CLASS_STATUS_LABELS[cls.status] || cls.status}
                            </span>
                          </td>

                          <td className="px-3.5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenClassDetail(cls.id)}
                                title="Xem chi tiết lớp học"
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                              >
                                <Eye size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {renderPagination(classPage, totalClassPages, filteredClasses.length, setClassPage)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
