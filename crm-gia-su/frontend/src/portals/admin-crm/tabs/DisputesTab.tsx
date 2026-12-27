import React from 'react';
import {
  RefreshCw,
  Star,
  Search,
  RotateCcw,
  Eye,
  Pin,
  EyeOff,
  CheckCircle2,
  MessageSquareQuote,
  X,
  History,
  Check,
  XCircle,
} from 'lucide-react';
import { formatDate, formatDateTime } from '../../../utils/date';

export interface DisputeResolveModalState {
  isOpen: boolean;
  dispute: any | null;
  outcome: 'RESOLVED_CONFIRM' | 'RESOLVED_CANCEL';
  note: string;
  submitting: boolean;
}

export interface DisputesTabProps {
  loading: boolean;
  disputeSubTab: 'reviews' | 'disputes';
  searchQuery: string;
  pageSize: number;
  reviewsList: any[];
  reviewSearch: string;
  setReviewSearch: (val: string) => void;
  reviewStarFilter: 'ALL' | '5' | '4' | '3' | 'LOW';
  setReviewStarFilter: React.Dispatch<React.SetStateAction<'ALL' | '5' | '4' | '3' | 'LOW'>>;
  reviewStatusFilter: 'ALL' | 'VISIBLE' | 'HIDDEN' | 'FEATURED' | 'UNREPLIED' | 'REPLIED';
  setReviewStatusFilter: (val: 'ALL' | 'VISIBLE' | 'HIDDEN' | 'FEATURED' | 'UNREPLIED' | 'REPLIED') => void;
  reviewSortBy: 'NEWEST' | 'OLDEST' | 'LOWEST' | 'HIGHEST';
  setReviewSortBy: (val: 'NEWEST' | 'OLDEST' | 'LOWEST' | 'HIGHEST') => void;
  reviewPage: number;
  setReviewPage: (p: number) => void;
  reviewDetail: any | null;
  setReviewDetail: (rev: any | null) => void;
  disputesList: any[];
  disputeSearch: string;
  setDisputeSearch: (val: string) => void;
  disputeListPage: number;
  setDisputeListPage: (p: number) => void;
  selectedDisputeDetail: any | null;
  setSelectedDisputeDetail: (dis: any | null) => void;
  disputeResolveModal: DisputeResolveModalState;
  setDisputeResolveModal: React.Dispatch<React.SetStateAction<DisputeResolveModalState>>;
  fetchDisputesAndReviews: () => void;
  handleToggleReviewFeatured: (reviewId: string) => void;
  handleToggleReviewVisibility: (reviewId: string) => void;
  onOpenReviewReply: (rev: any) => void;
  handleResolveSessionDispute: (
    disputeId: string,
    outcome: 'RESOLVED_CONFIRM' | 'RESOLVED_CANCEL',
    customNote?: string,
  ) => void;
  renderPagination: (
    current: number,
    totalPages: number,
    totalItems: number,
    setPage: (p: number) => void,
  ) => React.ReactNode;
}

export default function DisputesTab(props: DisputesTabProps) {
  const {
    loading,
    disputeSubTab,
    searchQuery,
    pageSize,
    reviewsList,
    reviewSearch,
    setReviewSearch,
    reviewStarFilter,
    setReviewStarFilter,
    reviewStatusFilter,
    setReviewStatusFilter,
    reviewSortBy,
    setReviewSortBy,
    reviewPage,
    setReviewPage,
    reviewDetail,
    setReviewDetail,
    disputesList,
    disputeSearch,
    setDisputeSearch,
    disputeListPage,
    setDisputeListPage,
    selectedDisputeDetail,
    setSelectedDisputeDetail,
    disputeResolveModal,
    setDisputeResolveModal,
    fetchDisputesAndReviews,
    handleToggleReviewFeatured,
    handleToggleReviewVisibility,
    onOpenReviewReply,
    handleResolveSessionDispute,
    renderPagination,
  } = props;

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-800">
            {disputeSubTab === 'disputes' ? 'Khiếu Nại Ca Dạy' : 'Đánh Giá Phụ Huynh'}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {disputeSubTab === 'disputes'
              ? 'Đối soát và phân xử các ca dạy bị phụ huynh báo khiếu nại'
              : 'Theo dõi chất lượng giảng dạy, kiểm duyệt đánh giá và phản hồi phụ huynh'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchDisputesAndReviews()}
          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
        </button>
      </div>

      {/* Kiểm duyệt đánh giá */}
      {disputeSubTab === 'reviews' &&
        (() => {
          const q = (reviewSearch || searchQuery).trim().toLowerCase();
          const starCounts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
          let ratingSum = 0;
          let hiddenCount = 0;
          let unrepliedCount = 0;
          reviewsList.forEach((r) => {
            const s = Math.max(1, Math.min(5, Math.round(Number(r.rating || 5))));
            starCounts[s] += 1;
            ratingSum += Number(r.rating || 5);
            if (r.status === 'HIDDEN') hiddenCount += 1;
            if (!r.adminResponse) unrepliedCount += 1;
          });
          const avgRating = reviewsList.length > 0 ? (ratingSum / reviewsList.length).toFixed(1) : '0.0';
          const positivePct =
            reviewsList.length > 0
              ? Math.round(((starCounts[5] + starCounts[4]) / reviewsList.length) * 100)
              : 0;

          const filteredReviews = reviewsList
            .filter((rev) => {
              const rating = Number(rev.rating || 5);
              const matchStar =
                reviewStarFilter === 'ALL' ||
                (reviewStarFilter === 'LOW' ? rating <= 2 : Math.round(rating) === Number(reviewStarFilter));
              const matchStatus =
                reviewStatusFilter === 'ALL' ||
                (reviewStatusFilter === 'VISIBLE' && rev.status !== 'HIDDEN') ||
                (reviewStatusFilter === 'HIDDEN' && rev.status === 'HIDDEN') ||
                (reviewStatusFilter === 'FEATURED' && Boolean(rev.isFeatured)) ||
                (reviewStatusFilter === 'UNREPLIED' && !rev.adminResponse) ||
                (reviewStatusFilter === 'REPLIED' && Boolean(rev.adminResponse));
              const matchSearch =
                !q ||
                (rev.parent?.fullName || '').toLowerCase().includes(q) ||
                (rev.class?.student?.fullName || '').toLowerCase().includes(q) ||
                (rev.class?.tutor?.fullName || rev.tutor?.fullName || '').toLowerCase().includes(q) ||
                (rev.class?.tutorRequest?.subject || '').toLowerCase().includes(q) ||
                (rev.comment || '').toLowerCase().includes(q);
              return matchStar && matchStatus && matchSearch;
            })
            .sort((a, b) => {
              const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
              const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
              const rA = Number(a.rating || 5);
              const rB = Number(b.rating || 5);
              if (reviewSortBy === 'OLDEST') return tA - tB;
              if (reviewSortBy === 'LOWEST') return rA - rB || tB - tA;
              if (reviewSortBy === 'HIGHEST') return rB - rA || tB - tA;
              return tB - tA;
            });

          const totalReviewPages = Math.max(1, Math.ceil(filteredReviews.length / pageSize));
          const safeReviewPage = Math.min(reviewPage, totalReviewPages);
          const pagedReviews = filteredReviews.slice((safeReviewPage - 1) * pageSize, safeReviewPage * pageSize);
          const hasReviewFilter =
            reviewStarFilter !== 'ALL' ||
            reviewStatusFilter !== 'ALL' ||
            reviewSortBy !== 'NEWEST' ||
            reviewSearch.trim() !== '';

          return (
            <div className="space-y-4">
              {reviewsList.length > 0 && (
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center gap-5">
                  <div className="flex items-center gap-4 lg:pr-5 lg:border-r border-slate-200 shrink-0">
                    <div className="text-center min-w-[82px]">
                      <div className="text-3xl font-black text-slate-900 font-mono leading-none">{avgRating}</div>
                      <div className="flex items-center justify-center gap-0.5 mt-1.5">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star
                            key={i}
                            size={12}
                            className={i <= Math.round(Number(avgRating)) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}
                          />
                        ))}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 mt-1">{reviewsList.length} đánh giá</div>
                    </div>
                    <div className="space-y-1 text-[11px] text-slate-600">
                      <div>Hài lòng (4–5★): <strong className="text-emerald-700">{positivePct}%</strong></div>
                      <div>Cần chú ý (1–2★): <strong className="text-rose-600">{starCounts[1] + starCounts[2]}</strong></div>
                      <div>Chưa phản hồi: <strong className="text-amber-700">{unrepliedCount}</strong></div>
                      <div>Đang ẩn: <strong className="text-slate-800">{hiddenCount}</strong></div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-1 min-w-0">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = starCounts[star] || 0;
                      const pct = reviewsList.length > 0 ? Math.round((count / reviewsList.length) * 100) : 0;
                      const key: '5' | '4' | '3' | 'LOW' = star <= 2 ? 'LOW' : (String(star) as '5' | '4' | '3');
                      const isActive = reviewStarFilter === key && (star > 2 || reviewStarFilter === 'LOW');
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => {
                            setReviewStarFilter((prev) => (prev === key ? 'ALL' : key));
                            setReviewPage(1);
                          }}
                          className={`w-full flex items-center gap-2 px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                            isActive ? 'bg-amber-100/80 ring-1 ring-amber-300' : 'hover:bg-white'
                          }`}
                        >
                          <span className="text-[11px] font-bold text-slate-600 w-8 flex items-center gap-0.5 shrink-0">
                            {star} <Star size={10} className="fill-amber-400 text-amber-400" />
                          </span>
                          <div className="flex-1 h-2 bg-slate-200/80 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${star >= 4 ? 'bg-amber-400' : star === 3 ? 'bg-sky-400' : 'bg-rose-400'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono text-slate-500 w-16 text-right shrink-0">
                            {count} ({pct}%)
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {reviewsList.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 bg-slate-50/80 p-3 rounded-xl border border-slate-200/80 text-xs">
                  <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={reviewSearch}
                      onChange={(e) => {
                        setReviewSearch(e.target.value);
                        setReviewPage(1);
                      }}
                      placeholder="Tìm phụ huynh, gia sư, môn học, nội dung..."
                      className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                    />
                  </div>

                  <select
                    value={reviewStarFilter}
                    onChange={(e) => {
                      setReviewStarFilter(e.target.value as any);
                      setReviewPage(1);
                    }}
                    className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 cursor-pointer"
                  >
                    <option value="ALL">Mọi số sao</option>
                    <option value="5">5 sao</option>
                    <option value="4">4 sao</option>
                    <option value="3">3 sao</option>
                    <option value="LOW">1–2 sao</option>
                  </select>

                  <select
                    value={reviewStatusFilter}
                    onChange={(e) => {
                      setReviewStatusFilter(e.target.value as any);
                      setReviewPage(1);
                    }}
                    className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 cursor-pointer"
                  >
                    <option value="ALL">Mọi trạng thái</option>
                    <option value="VISIBLE">Đang hiển thị</option>
                    <option value="FEATURED">Đang ghim Trang chủ</option>
                    <option value="HIDDEN">Đã ẩn</option>
                    <option value="UNREPLIED">Chưa phản hồi</option>
                    <option value="REPLIED">Đã phản hồi</option>
                  </select>

                  <select
                    value={reviewSortBy}
                    onChange={(e) => {
                      setReviewSortBy(e.target.value as any);
                      setReviewPage(1);
                    }}
                    className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 cursor-pointer"
                  >
                    <option value="NEWEST">Mới nhất</option>
                    <option value="OLDEST">Cũ nhất</option>
                    <option value="LOWEST">Sao thấp → cao</option>
                    <option value="HIGHEST">Sao cao → thấp</option>
                  </select>

                  {hasReviewFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewStarFilter('ALL');
                        setReviewStatusFilter('ALL');
                        setReviewSortBy('NEWEST');
                        setReviewSearch('');
                        setReviewPage(1);
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw size={12} /> Xóa lọc
                    </button>
                  )}
                </div>
              )}

              {reviewsList.length === 0 ? (
                <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  <Star size={36} className="mx-auto text-amber-400 mb-2 opacity-60" />
                  <h4 className="text-sm font-bold text-slate-700">Chưa có đánh giá nào từ phụ huynh!</h4>
                  <p className="text-xs text-slate-400">Các đánh giá chất lượng gia sư theo lớp học sẽ hiển thị tại đây.</p>
                </div>
              ) : pagedReviews.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  Không tìm thấy đánh giá nào phù hợp bộ lọc hiện tại.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs min-w-[820px]">
                      <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                        <tr>
                          <th className="px-4 py-3">Phụ Huynh / Lớp</th>
                          <th className="px-3 py-3">Gia Sư</th>
                          <th className="px-3 py-3 text-center">Số Sao</th>
                          <th className="px-3 py-3">Nhận Xét</th>
                          <th className="px-3 py-3 text-center">Trạng Thái</th>
                          <th className="px-4 py-3 text-right">Thao Tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {pagedReviews.map((rev) => {
                          const rating = Number(rev.rating || 5);
                          const isLow = rating <= 2;
                          return (
                            <tr
                              key={rev.id}
                              onClick={() => setReviewDetail(rev)}
                              className={`cursor-pointer transition-colors ${isLow ? 'bg-rose-50/35 hover:bg-rose-50/70' : 'hover:bg-slate-50/80'}`}
                            >
                              <td className="px-4 py-2.5">
                                <div className="font-bold text-slate-800 truncate max-w-[160px]">
                                  {rev.parent?.fullName || 'Phụ huynh'}
                                </div>
                                <div className="text-[11px] text-slate-400 truncate max-w-[160px]">
                                  {rev.class?.tutorRequest?.subject || 'Lớp'}
                                  {rev.class?.student?.fullName ? ` • ${rev.class.student.fullName}` : ''}
                                </div>
                              </td>
                              <td className="px-3 py-2.5">
                                <div className="font-semibold text-indigo-700 truncate max-w-[140px]">
                                  {rev.class?.tutor?.fullName || rev.tutor?.fullName || '—'}
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {rev.createdAt ? formatDate(rev.createdAt) : ''}
                                </div>
                              </td>
                              <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                                    rating >= 4
                                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                                      : rating === 3
                                        ? 'bg-sky-50 text-sky-700 border-sky-200'
                                        : 'bg-rose-50 text-rose-700 border-rose-200'
                                  }`}
                                >
                                  {rating.toFixed(1)} <Star size={11} className="fill-current" />
                                </span>
                              </td>
                              <td className="px-3 py-2.5 max-w-[260px]">
                                <p className="text-slate-600 line-clamp-1" title={rev.comment || ''}>
                                  {rev.comment || <span className="italic text-slate-400">Không có nhận xét</span>}
                                </p>
                                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                                  {rev.adminResponse && (
                                    <span className="text-[10px] font-semibold text-indigo-600">
                                      Đã có phản hồi Admin
                                    </span>
                                  )}
                                  {Array.isArray(rev.editHistory) && rev.editHistory.length > 0 && (
                                    <span className="text-[10px] font-semibold text-slate-400 inline-flex items-center gap-0.5">
                                      <History size={10} /> Đã sửa {rev.editHistory.length} lần
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                <div className="inline-flex flex-col items-center gap-1">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      rev.status !== 'HIDDEN'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-rose-100 text-rose-800'
                                    }`}
                                  >
                                    {rev.status !== 'HIDDEN' ? 'Hiển thị' : 'Đã ẩn'}
                                  </span>
                                  {rev.isFeatured && (
                                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                      <Pin size={9} /> Trang chủ
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-2.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    title="Xem chi tiết đánh giá"
                                    onClick={() => setReviewDetail(rev)}
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                  >
                                    <Eye size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={rev.status === 'HIDDEN' && !rev.isFeatured}
                                    title={
                                      rev.status === 'HIDDEN'
                                        ? 'Cần hiện đánh giá trước khi ghim lên Trang chủ'
                                        : rev.isFeatured
                                          ? 'Bỏ ghim khỏi Trang chủ'
                                          : 'Ghim lên Trang chủ'
                                    }
                                    onClick={() => handleToggleReviewFeatured(rev.id)}
                                    className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-colors ${
                                      rev.status === 'HIDDEN' && !rev.isFeatured
                                        ? 'text-slate-300 border-transparent cursor-not-allowed'
                                        : rev.isFeatured
                                          ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 cursor-pointer'
                                          : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border-transparent hover:border-indigo-200 cursor-pointer'
                                    }`}
                                  >
                                    <Pin size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    title={rev.status !== 'HIDDEN' ? 'Ẩn đánh giá' : 'Hiện lại đánh giá'}
                                    onClick={() => handleToggleReviewVisibility(rev.id)}
                                    className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border border-transparent transition-colors cursor-pointer ${
                                      rev.status !== 'HIDDEN'
                                        ? 'text-slate-500 hover:text-amber-700 hover:bg-amber-50 hover:border-amber-200'
                                        : 'text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200'
                                    }`}
                                  >
                                    {rev.status !== 'HIDDEN' ? <EyeOff size={15} /> : <CheckCircle2 size={15} />}
                                  </button>
                                  <button
                                    type="button"
                                    title="Phản hồi từ Admin"
                                    onClick={() => onOpenReviewReply(rev)}
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                  >
                                    <MessageSquareQuote size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {renderPagination(safeReviewPage, totalReviewPages, filteredReviews.length, setReviewPage)}
                </div>
              )}

              {/* Modal chi tiết đánh giá */}
              {reviewDetail && (
                <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden text-left">
                    <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-base font-extrabold text-slate-800">
                          Chi tiết đánh giá từ {reviewDetail.parent?.fullName || 'Phụ huynh'}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Gia sư: <strong>{reviewDetail.class?.tutor?.fullName || reviewDetail.tutor?.fullName || '—'}</strong>
                          {reviewDetail.class?.student?.fullName ? ` • HS: ${reviewDetail.class.student.fullName}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReviewDetail(null)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                      >
                        <X size={18} />
                      </button>
                    </div>
                    <div className="p-6 space-y-4 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star
                              key={i}
                              size={16}
                              className={i <= Math.round(Number(reviewDetail.rating || 5)) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
                            />
                          ))}
                          <span className="ml-1.5 font-black text-slate-800 font-mono">
                            {Number(reviewDetail.rating || 5).toFixed(1)} / 5.0
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {reviewDetail.createdAt ? formatDate(reviewDetail.createdAt) : ''}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 leading-relaxed whitespace-pre-line">
                        {reviewDetail.comment || 'Phụ huynh không để lại nhận xét chi tiết.'}
                      </div>

                      {reviewDetail.adminResponse && (
                        <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-900 space-y-1">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Phản hồi từ Admin</div>
                          <p className="leading-relaxed whitespace-pre-line">{reviewDetail.adminResponse}</p>
                        </div>
                      )}

                      {Array.isArray(reviewDetail.editHistory) && reviewDetail.editHistory.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                            <History size={12} className="text-slate-400" />
                            Lịch sử thay đổi đánh giá ({reviewDetail.editHistory.length} bản trước đó)
                          </div>
                          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {reviewDetail.editHistory.map((h: any, idx: number) => (
                              <div
                                key={idx}
                                className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                      <Star
                                        key={i}
                                        size={11}
                                        className={i <= Math.round(Number(h.rating || 0)) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
                                      />
                                    ))}
                                    <span className="ml-1 font-mono font-bold text-slate-700 text-[11px]">
                                      {Number(h.rating || 0).toFixed(1)}★
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-slate-400">
                                    {h.changedAt ? formatDateTime(h.changedAt) : '—'}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-line">
                                  {h.comment || <span className="italic text-slate-400">Không có nhận xét</span>}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap justify-end gap-2">
                      {reviewDetail.status !== 'HIDDEN' && (
                        <button
                          type="button"
                          onClick={() => handleToggleReviewFeatured(reviewDetail.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                            reviewDetail.isFeatured
                              ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                              : 'bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border-slate-200'
                          }`}
                        >
                          <Pin size={13} />
                          {reviewDetail.isFeatured ? 'Bỏ ghim Trang chủ' : 'Ghim lên Trang chủ'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          handleToggleReviewVisibility(reviewDetail.id);
                          setReviewDetail(null);
                        }}
                        className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        {reviewDetail.status !== 'HIDDEN' ? 'Ẩn đánh giá' : 'Hiện đánh giá'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const target = reviewDetail;
                          setReviewDetail(null);
                          onOpenReviewReply(target);
                        }}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Phản hồi Admin
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewDetail(null)}
                        className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Đóng
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

      {/* Khiếu nại buổi dạy */}
      {disputeSubTab === 'disputes' &&
        (() => {
          const q = (disputeSearch || searchQuery).trim().toLowerCase();
          const filteredDisputes = disputesList.filter((dis) => {
            if (!q) return true;
            const cls = dis.class || dis.session?.class;
            return (
              String(cls?.id || '').toLowerCase().includes(q) ||
              (dis.reason || dis.disputeReason || '').toLowerCase().includes(q) ||
              (cls?.student?.fullName || '').toLowerCase().includes(q) ||
              (cls?.parent?.fullName || '').toLowerCase().includes(q) ||
              (cls?.parent?.user?.phone || '').toLowerCase().includes(q) ||
              (cls?.tutor?.fullName || '').toLowerCase().includes(q) ||
              (cls?.tutor?.user?.phone || '').toLowerCase().includes(q) ||
              (cls?.tutorRequest?.subject || '').toLowerCase().includes(q)
            );
          });
          const totalDisputePages = Math.max(1, Math.ceil(filteredDisputes.length / pageSize));
          const safeDisputePage = Math.min(disputeListPage, totalDisputePages);
          const pagedDisputes = filteredDisputes.slice((safeDisputePage - 1) * pageSize, safeDisputePage * pageSize);

          return (
            <div className="space-y-4">
              {disputesList.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
                  <div className="relative flex-1 min-w-[220px] sm:max-w-sm">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={disputeSearch}
                      onChange={(e) => {
                        setDisputeSearch(e.target.value);
                        setDisputeListPage(1);
                      }}
                      placeholder="Tìm mã lớp, môn học, HS, PH, GS, lý do..."
                      className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  {disputeSearch.trim() !== '' && (
                    <button
                      type="button"
                      onClick={() => {
                        setDisputeSearch('');
                        setDisputeListPage(1);
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw size={12} /> Xóa lọc
                    </button>
                  )}
                </div>
              )}

              {disputesList.length === 0 ? (
                <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  <CheckCircle2 size={36} className="mx-auto text-emerald-500 mb-2 opacity-60" />
                  <h4 className="text-sm font-bold text-slate-700">Không có khiếu nại buổi dạy nào!</h4>
                  <p className="text-xs text-slate-400">Tất cả các ca dạy đều diễn ra bình thường.</p>
                </div>
              ) : pagedDisputes.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  Không tìm thấy khiếu nại nào khớp từ khóa tìm kiếm.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full text-left text-xs min-w-[960px] border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                          <th className="px-3.5 py-3 whitespace-nowrap">Lớp / Thời gian ca</th>
                          <th className="px-3 py-3 whitespace-nowrap">Học sinh</th>
                          <th className="px-3 py-3 whitespace-nowrap">Phụ huynh</th>
                          <th className="px-3 py-3 whitespace-nowrap">Gia sư</th>
                          <th className="px-3 py-3 min-w-[220px]">Lý do khiếu nại</th>
                          <th className="px-3 py-3 text-right whitespace-nowrap">Học phí ca</th>
                          <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {pagedDisputes.map((dis) => {
                          const cls = dis.class || dis.session?.class;
                          const subject = cls?.tutorRequest?.subject || 'Lớp học';
                          const grade = cls?.tutorRequest?.grade || cls?.student?.grade || '';
                          const studentName = cls?.student?.fullName || '—';
                          const parentName = cls?.parent?.fullName || dis.parent?.fullName || '—';
                          const parentPhone = cls?.parent?.user?.phone || dis.parent?.user?.phone || '';
                          const tutorName = cls?.tutor?.fullName || '—';
                          const tutorPhone = cls?.tutor?.user?.phone || '';
                          const fee = Number(cls?.tutorWageRate || cls?.hourlyRate || 0);
                          const reasonText = dis.reason || dis.disputeReason || '—';

                          return (
                            <tr
                              key={dis.id}
                              onClick={() => setSelectedDisputeDetail(dis)}
                              className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                            >
                              <td className="px-3.5 py-3 whitespace-nowrap">
                                <div className="font-bold text-slate-800">
                                  {subject}
                                  {grade ? <span className="font-normal text-slate-400"> ({grade})</span> : null}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {dis.scheduledTime ? formatDateTime(dis.scheduledTime) : formatDate(dis.createdAt)}
                                </div>
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                <div className="font-semibold text-slate-800 max-w-[140px] truncate" title={studentName}>
                                  {studentName}
                                </div>
                                {cls?.id && (
                                  <div className="text-[10px] font-mono text-indigo-600 mt-0.5">
                                    #{cls.id.slice(0, 8)}
                                  </div>
                                )}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                <div className="font-semibold text-slate-700 max-w-[140px] truncate" title={parentName}>
                                  {parentName}
                                </div>
                                <div className="text-[11px] font-mono text-slate-400">{parentPhone || '—'}</div>
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                <div className="font-semibold text-indigo-700 max-w-[140px] truncate" title={tutorName}>
                                  {tutorName}
                                </div>
                                <div className="text-[11px] font-mono text-slate-400">{tutorPhone || '—'}</div>
                              </td>
                              <td className="px-3 py-3 max-w-[260px]">
                                <p className="text-rose-700 line-clamp-2 leading-relaxed" title={reasonText}>
                                  {reasonText}
                                </p>
                              </td>
                              <td className="px-3 py-3 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                                {fee > 0 ? `${fee.toLocaleString('vi-VN')} đ` : '—'}
                              </td>
                              <td className="px-3.5 py-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    title="Xem chi tiết đối chất"
                                    onClick={() => setSelectedDisputeDetail(dis)}
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                  >
                                    <Eye size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    title="Công nhận buổi học hợp lệ"
                                    onClick={() =>
                                      setDisputeResolveModal({
                                        isOpen: true,
                                        dispute: dis,
                                        outcome: 'RESOLVED_CONFIRM',
                                        note: '',
                                        submitting: false,
                                      })
                                    }
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 transition-colors cursor-pointer"
                                  >
                                    <Check size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    title="Hủy ca dạy (Không tính buổi & trừ -10 điểm tín nhiệm GS)"
                                    onClick={() =>
                                      setDisputeResolveModal({
                                        isOpen: true,
                                        dispute: dis,
                                        outcome: 'RESOLVED_CANCEL',
                                        note: '',
                                        submitting: false,
                                      })
                                    }
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 transition-colors cursor-pointer"
                                  >
                                    <XCircle size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {renderPagination(safeDisputePage, totalDisputePages, filteredDisputes.length, setDisputeListPage)}
                </div>
              )}

              {/* Modal Chi tiết Khiếu nại Ca dạy */}
              {selectedDisputeDetail &&
                (() => {
                  const dis = selectedDisputeDetail;
                  const cls = dis.class || dis.session?.class;
                  const parentPhone = cls?.parent?.user?.phone || dis.parent?.user?.phone;
                  const tutorPhone = cls?.tutor?.user?.phone;
                  const fee = Number(cls?.tutorWageRate || cls?.hourlyRate || 0);
                  return (
                    <div
                      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
                      onClick={() => setSelectedDisputeDetail(null)}
                    >
                      <div
                        className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 text-left"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0">
                          <div>
                            <h4 className="text-base font-extrabold text-slate-900">Chi Tiết Khiếu Nại Ca Dạy</h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              <strong>{cls?.tutorRequest?.subject || 'Lớp học'}</strong>
                              {cls?.tutorRequest?.grade || cls?.student?.grade
                                ? ` (${cls?.tutorRequest?.grade || cls?.student?.grade})`
                                : ''}{' '}
                              • Ca học: <strong>{dis.scheduledTime ? formatDateTime(dis.scheduledTime) : '—'}</strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedDisputeDetail(null)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                          >
                            <X size={18} />
                          </button>
                        </div>

                        <div className="p-6 overflow-y-auto space-y-4 text-xs">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div>
                              <span className="text-[10px] font-bold uppercase text-slate-400 block">Học sinh</span>
                              <strong className="text-slate-800">{cls?.student?.fullName || '—'}</strong>
                              {fee > 0 && (
                                <div className="text-[11px] font-mono font-bold text-emerald-600 mt-0.5">
                                  {fee.toLocaleString('vi-VN')} đ/buổi
                                </div>
                              )}
                            </div>
                            <div>
                              <span className="text-[10px] font-bold uppercase text-slate-400 block">Phụ huynh</span>
                              <strong className="text-slate-800">{cls?.parent?.fullName || dis.parent?.fullName || '—'}</strong>
                              {parentPhone && (
                                <a href={`tel:${parentPhone}`} className="block text-[11px] font-mono font-semibold text-indigo-600 hover:underline mt-0.5">
                                  {parentPhone}
                                </a>
                              )}
                            </div>
                            <div>
                              <span className="text-[10px] font-bold uppercase text-slate-400 block">Gia sư</span>
                              <strong className="text-indigo-700">{cls?.tutor?.fullName || '—'}</strong>
                              {tutorPhone && (
                                <a href={`tel:${tutorPhone}`} className="block text-[11px] font-mono font-semibold text-indigo-600 hover:underline mt-0.5">
                                  {tutorPhone}
                                </a>
                              )}
                            </div>
                          </div>

                          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                              Lý do khiếu nại từ Phụ huynh
                            </div>
                            <p className="text-rose-900 leading-relaxed whitespace-pre-line">
                              {dis.reason || dis.disputeReason || '—'}
                            </p>
                          </div>

                          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Nhật ký điểm danh của Gia sư
                            </div>
                            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                              {dis.tutorNotes || 'Gia sư không để lại ghi chú bài dạy.'}
                            </p>
                            {(dis.actualStart || dis.actualEnd) && (
                              <div className="text-[11px] text-slate-400 pt-1">
                                Ghi nhận điểm danh: {dis.actualStart ? formatDateTime(dis.actualStart) : '—'}
                                {dis.actualEnd ? ` → ${formatDateTime(dis.actualEnd)}` : ''}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap justify-end gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSelectedDisputeDetail(null)}
                            className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer"
                          >
                            Đóng
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDisputeDetail(null);
                              setDisputeResolveModal({
                                isOpen: true,
                                dispute: dis,
                                outcome: 'RESOLVED_CANCEL',
                                note: '',
                                submitting: false,
                              });
                            }}
                            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                          >
                            Hủy Ca Dạy (Không tính buổi)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDisputeDetail(null);
                              setDisputeResolveModal({
                                isOpen: true,
                                dispute: dis,
                                outcome: 'RESOLVED_CONFIRM',
                                note: '',
                                submitting: false,
                              });
                            }}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                          >
                            Công Nhận Buổi Học Hợp Lệ
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

              {/* Modal Xác nhận Phân xử Khiếu nại Ca dạy */}
              {disputeResolveModal.isOpen &&
                disputeResolveModal.dispute &&
                (() => {
                  const dis = disputeResolveModal.dispute;
                  const cls = dis.class || dis.session?.class;
                  const isConfirm = disputeResolveModal.outcome === 'RESOLVED_CONFIRM';
                  return (
                    <div
                      className="fixed inset-0 z-[60] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
                      onClick={() => !disputeResolveModal.submitting && setDisputeResolveModal((p) => ({ ...p, isOpen: false }))}
                    >
                      <div
                        className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden text-left"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2">
                          <h4 className="text-base font-extrabold text-slate-900">
                            {isConfirm ? 'Công Nhận Buổi Học Hợp Lệ' : 'Hủy Ca Dạy (Không Tính Buổi)'}
                          </h4>
                          <button
                            type="button"
                            disabled={disputeResolveModal.submitting}
                            onClick={() => setDisputeResolveModal((p) => ({ ...p, isOpen: false }))}
                            className="text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            <X size={18} />
                          </button>
                        </div>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            setDisputeResolveModal((p) => ({ ...p, submitting: true }));
                            handleResolveSessionDispute(dis.id, disputeResolveModal.outcome, disputeResolveModal.note);
                          }}
                          className="p-6 space-y-4 text-xs"
                        >
                          <div
                            className={`p-3 rounded-xl border leading-relaxed ${
                              isConfirm
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-rose-50 border-rose-200 text-rose-900'
                            }`}
                          >
                            {isConfirm
                              ? `Buổi học môn ${cls?.tutorRequest?.subject || ''} (HS: ${cls?.student?.fullName || '—'}) sẽ được xác nhận hợp lệ và tính vào bảng đối soát học phí tháng.`
                              : `Buổi học môn ${cls?.tutorRequest?.subject || ''} (HS: ${cls?.student?.fullName || '—'}) sẽ bị hủy (không tính học phí cho phụ huynh) và trừ -10 điểm tín nhiệm của gia sư.`}
                          </div>

                          <div>
                            <label className="block font-bold text-slate-700 mb-1.5">
                              Ghi chú kết luận phân xử của Admin
                            </label>
                            <textarea
                              rows={3}
                              value={disputeResolveModal.note}
                              onChange={(e) =>
                                setDisputeResolveModal((p) => ({ ...p, note: e.target.value }))
                              }
                              placeholder={
                                isConfirm
                                  ? 'VD: Đã đối chiếu với gia sư và phụ huynh, gia sư dạy bù đủ 25 phút cuối giờ...'
                                  : 'VD: Đã xác minh gia sư đến muộn và dạy thiếu thời lượng, không tính buổi này...'
                              }
                              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                            />
                          </div>

                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              type="button"
                              disabled={disputeResolveModal.submitting}
                              onClick={() => setDisputeResolveModal((p) => ({ ...p, isOpen: false }))}
                              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                            >
                              Hủy
                            </button>
                            <button
                              type="submit"
                              disabled={disputeResolveModal.submitting}
                              className={`px-4 py-2 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50 ${
                                isConfirm ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                              }`}
                            >
                              {disputeResolveModal.submitting
                                ? 'Đang xử lý...'
                                : isConfirm
                                  ? 'Xác nhận hợp lệ'
                                  : 'Xác nhận hủy ca'}
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  );
                })()}
            </div>
          );
        })()}
    </div>
  );
}
