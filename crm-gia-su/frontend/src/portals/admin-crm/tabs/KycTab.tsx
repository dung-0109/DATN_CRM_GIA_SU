import React from 'react';
import {
  RefreshCw,
  Search,
  RotateCcw,
  CheckCircle2,
  Eye,
  Edit,
  XCircle,
  History,
} from 'lucide-react';

const KYC_STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  PENDING_REVIEW: { label: 'Chờ duyệt', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  NEED_UPDATE: { label: 'Yêu cầu bổ sung', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  APPROVED: { label: 'Đã duyệt', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Từ chối', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export interface KycTabProps {
  loading: boolean;
  tutors: any[];
  pendingTutors: any[];
  searchQuery: string;
  kycSearch: string;
  setKycSearch: (val: string) => void;
  kycTypeFilter: 'ALL' | 'TEACHER' | 'STUDENT';
  setKycTypeFilter: (val: 'ALL' | 'TEACHER' | 'STUDENT') => void;
  kycStatusFilter: string;
  handleFilterKycStatus: (val: string) => void;
  kycPage: number;
  setKycPage: (p: number) => void;
  pageSize: number;
  fetchPendingTutors: (status?: string) => void;
  fetchTutors: () => void;
  onNavigateTutor: (tutorId: string) => void;
  onOpenReviewModal: (tutor: any, status: 'APPROVED' | 'NEED_UPDATE' | 'REJECTED') => void;
  renderPagination: (
    current: number,
    totalPages: number,
    totalItems: number,
    setPage: (p: number) => void,
  ) => React.ReactNode;
}

export default function KycTab(props: KycTabProps) {
  const {
    loading,
    tutors,
    pendingTutors,
    searchQuery,
    kycSearch,
    setKycSearch,
    kycTypeFilter,
    setKycTypeFilter,
    kycStatusFilter,
    handleFilterKycStatus,
    kycPage,
    setKycPage,
    pageSize,
    fetchPendingTutors,
    fetchTutors,
    onNavigateTutor,
    onOpenReviewModal,
    renderPagination,
  } = props;

  const kycCounts = tutors.reduce(
    (acc, t) => {
      const st = t.approvalStatus || 'PENDING_REVIEW';
      if (acc[st] !== undefined) acc[st] += 1;
      acc.ALL += 1;
      return acc;
    },
    { PENDING_REVIEW: 0, NEED_UPDATE: 0, APPROVED: 0, REJECTED: 0, ALL: 0 } as Record<string, number>,
  );

  const effectiveSearch = (kycSearch || searchQuery).trim().toLowerCase();
  const filteredKycTutors = pendingTutors.filter((t) => {
    const matchType = kycTypeFilter === 'ALL' || t.tutorType === kycTypeFilter;
    const pub = t.publicProfile || {};
    const matchSearch =
      !effectiveSearch ||
      (t.fullName || '').toLowerCase().includes(effectiveSearch) ||
      (t.user?.phone || '').toLowerCase().includes(effectiveSearch) ||
      (t.qualification || '').toLowerCase().includes(effectiveSearch) ||
      (pub.province || '').toLowerCase().includes(effectiveSearch) ||
      (Array.isArray(pub.teachingAreas) && pub.teachingAreas.join(', ').toLowerCase().includes(effectiveSearch));
    return matchType && matchSearch;
  });

  const totalKycPages = Math.max(1, Math.ceil(filteredKycTutors.length / pageSize));
  const safeKycPage = Math.min(kycPage, totalKycPages);
  const pagedKycTutors = filteredKycTutors.slice((safeKycPage - 1) * pageSize, safeKycPage * pageSize);
  const hasKycFilter = kycSearch.trim() !== '' || kycTypeFilter !== 'ALL';

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Duyệt Hồ Sơ Năng Lực Gia Sư (KYC)</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Thẩm định CCCD, bằng cấp, thẻ sinh viên và cấp huy hiệu xác thực trước khi gia sư nhận lớp
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            fetchPendingTutors(kycStatusFilter);
            fetchTutors();
          }}
          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          <div className="relative flex-1 min-w-[210px] max-w-sm">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={kycSearch}
              onChange={(e) => {
                setKycSearch(e.target.value);
                setKycPage(1);
              }}
              placeholder="Tìm tên, SĐT, trình độ, khu vực..."
              className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={kycTypeFilter}
            onChange={(e) => {
              setKycTypeFilter(e.target.value as any);
              setKycPage(1);
            }}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">Mọi đối tượng</option>
            <option value="TEACHER">Giáo viên</option>
            <option value="STUDENT">Sinh viên</option>
          </select>
          <select
            value={kycStatusFilter}
            onChange={(e) => {
              handleFilterKycStatus(e.target.value);
              setKycPage(1);
            }}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">Tất cả ({kycCounts.ALL || 0})</option>
            <option value="PENDING_REVIEW">Chờ duyệt ({kycCounts.PENDING_REVIEW || 0})</option>
            <option value="NEED_UPDATE">Yêu cầu bổ sung ({kycCounts.NEED_UPDATE || 0})</option>
            <option value="APPROVED">Đã duyệt ({kycCounts.APPROVED || 0})</option>
            <option value="REJECTED">Từ chối ({kycCounts.REJECTED || 0})</option>
          </select>
          {hasKycFilter && (
            <button
              type="button"
              onClick={() => {
                setKycSearch('');
                setKycTypeFilter('ALL');
                setKycPage(1);
              }}
              className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={12} /> Xóa lọc
            </button>
          )}
        </div>
      </div>

      {/* Bảng danh sách hồ sơ KYC */}
      {filteredKycTutors.length === 0 ? (
        <div className="py-14 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl space-y-2">
          <CheckCircle2 size={34} className="mx-auto text-emerald-500 opacity-60" />
          <h4 className="text-sm font-bold text-slate-700">
            {pendingTutors.length === 0 ? 'Không có hồ sơ nào ở trạng thái này' : 'Không tìm thấy hồ sơ khớp bộ lọc'}
          </h4>
          <p className="text-xs text-slate-400">Chọn trạng thái khác hoặc xóa bộ lọc để xem thêm.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs min-w-[820px] border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="px-3.5 py-3 whitespace-nowrap">Gia sư</th>
                  <th className="px-3 py-3 whitespace-nowrap">Đối tượng</th>
                  <th className="px-3 py-3 whitespace-nowrap">SĐT</th>
                  <th className="px-3 py-3 whitespace-nowrap">Trình độ</th>
                  <th className="px-3 py-3 whitespace-nowrap">Khu vực</th>
                  <th className="px-3 py-3 text-center whitespace-nowrap">Trạng thái</th>
                  <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedKycTutors.map((t) => {
                  const docs = t.certificatesJson || {};
                  const pub = t.publicProfile || {};
                  const degreeArr = Array.isArray(docs.degreeDocs) ? docs.degreeDocs.filter(Boolean) : [];
                  const teachingArr = Array.isArray(docs.teachingDocs) ? docs.teachingDocs.filter(Boolean) : [];
                  const extraCount = Array.isArray(docs.extraDocs) ? docs.extraDocs.length : 0;
                  const hasDegree = degreeArr.length > 0 || Boolean(docs.degree) || extraCount > 0;
                  const hasAvatar = Boolean(pub.avatarUrl);
                  const hasIdFront = Boolean(docs.idFront);
                  const hasTeachingDocs = teachingArr.length > 0;
                  const hasSubjects = Array.isArray(t.tutorSubjects) && t.tutorSubjects.length > 0;
                  const hasCompleteDocs = hasAvatar && hasIdFront && hasDegree && hasTeachingDocs;
                  const canApproveNow = hasCompleteDocs && hasSubjects;
                  const statusMeta = KYC_STATUS_LABELS[t.approvalStatus] || {
                    label: t.approvalStatus || 'Chờ duyệt',
                    cls: 'bg-slate-100 text-slate-700 border-slate-200',
                  };
                  const canQuickReview = t.approvalStatus === 'PENDING_REVIEW' || t.approvalStatus === 'NEED_UPDATE';
                  const areaText = pub.province
                    ? pub.province
                    : Array.isArray(pub.teachingAreas) && pub.teachingAreas.length > 0
                      ? pub.teachingAreas.join(', ')
                      : '—';

                  return (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onNavigateTutor(t.id)}
                          className="font-bold text-slate-800 hover:text-indigo-600 cursor-pointer text-left max-w-[170px] truncate block"
                          title={t.fullName}
                        >
                          {t.fullName}
                        </button>
                        {pub.experienceYears ? (
                          <div className="text-[10px] text-slate-400 mt-0.5">{pub.experienceYears} năm kinh nghiệm</div>
                        ) : null}
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            t.tutorType === 'TEACHER'
                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                              : 'bg-sky-50 text-sky-700 border-sky-200'
                          }`}
                        >
                          {t.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                        </span>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap font-mono font-semibold text-slate-700">
                        {t.user?.phone || '—'}
                      </td>

                      <td className="px-3 py-3">
                        <div className="font-medium text-slate-700 max-w-[180px] truncate" title={t.qualification || ''}>
                          {t.qualification || '—'}
                        </div>
                        {t.occupation && (
                          <div className="text-[10px] text-slate-400 max-w-[180px] truncate" title={t.occupation}>
                            {t.occupation}
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="text-[11px] text-slate-600 max-w-[160px] truncate" title={areaText}>
                          {areaText}
                        </div>
                      </td>

                      <td className="px-3 py-3 text-center whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.cls}`}>
                          {statusMeta.label}
                        </span>
                        {(() => {
                          if (t.approvalStatus !== 'APPROVED') return null;
                          const pendingCr = Array.isArray(t.changeRequests)
                            ? t.changeRequests.find((c: any) => c.status === 'PENDING' && Array.isArray(c.changedFields) && c.changedFields.length > 0)
                            : null;
                          if (!pendingCr) return null;
                          return (
                            <div className="mt-1">
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-300">
                                <History size={10} /> Yêu cầu sửa (v{pendingCr.version})
                              </span>
                            </div>
                          );
                        })()}
                        {t.approvalNotes && (
                          <div className="text-[10px] text-amber-700 truncate max-w-[140px] mx-auto mt-0.5" title={t.approvalNotes}>
                            {t.approvalNotes}
                          </div>
                        )}
                      </td>

                      <td className="px-3.5 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onNavigateTutor(t.id)}
                            title="Kiểm tra hồ sơ & ảnh KYC"
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                          >
                            <Eye size={15} />
                          </button>

                          {canQuickReview && (
                            <button
                              type="button"
                              disabled={!canApproveNow}
                              onClick={() => onOpenReviewModal(t, 'APPROVED')}
                              title={
                                !hasCompleteDocs
                                  ? 'Chưa đủ 4 nhóm ảnh xác thực (Ảnh đại diện, CCCD mặt trước, Bằng cấp, Dạy học/bằng khen)'
                                  : !hasSubjects
                                    ? 'Gia sư chưa đăng ký tối thiểu 1 môn dạy'
                                    : 'Phê duyệt hồ sơ'
                              }
                              className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border border-transparent transition-colors ${
                                canApproveNow
                                  ? 'text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200 cursor-pointer'
                                  : 'text-slate-300 cursor-not-allowed'
                              }`}
                            >
                              <CheckCircle2 size={15} />
                            </button>
                          )}

                          {canQuickReview && (
                            <button
                              type="button"
                              onClick={() => onOpenReviewModal(t, 'NEED_UPDATE')}
                              title="Yêu cầu bổ sung hồ sơ"
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer"
                            >
                              <Edit size={15} />
                            </button>
                          )}

                          {canQuickReview && (
                            <button
                              type="button"
                              onClick={() => onOpenReviewModal(t, 'REJECTED')}
                              title="Từ chối hồ sơ"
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
          {renderPagination(safeKycPage, totalKycPages, filteredKycTutors.length, setKycPage)}
        </div>
      )}
    </div>
  );
}
