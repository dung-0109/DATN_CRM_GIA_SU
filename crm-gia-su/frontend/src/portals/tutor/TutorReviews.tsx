import { useState, useEffect, useMemo } from 'react';
import {
  Star,
  MessageSquareQuote,
  Search,
  RotateCcw,
  RefreshCw,
  Loader,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  BookOpen,
  List,
  LayoutGrid,
  Eye,
  X,
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import { formatDate } from '../../utils/date';

const formatGradeLabel = (grade?: string | null) => {
  if (!grade) return '';
  return String(grade).trim().toLowerCase().startsWith('lớp')
    ? String(grade).trim()
    : `Lớp ${String(grade).trim()}`;
};

const getInitials = (name?: string | null) => {
  if (!name) return 'PH';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getRatingLabel = (rating: number) => {
  if (rating >= 4.8) return 'Xuất sắc';
  if (rating >= 4.0) return 'Rất tốt';
  if (rating >= 3.0) return 'Khá';
  if (rating > 0) return 'Cần cải thiện';
  return 'Chưa có đánh giá';
};

interface TutorReviewsContentProps {
  reviews: any[];
  loading: boolean;
  error?: string | null;
  onRefresh?: () => void;
}

export function TutorReviewsContent({
  reviews,
  loading,
  error,
  onRefresh,
}: TutorReviewsContentProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [starFilter, setStarFilter] = useState<'ALL' | '5' | '4' | '3' | 'LOW'>('ALL');
  const [sortBy, setSortBy] = useState<'NEWEST' | 'OLDEST' | 'HIGHEST' | 'LOWEST'>('NEWEST');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [detailReview, setDetailReview] = useState<any | null>(null);

  const stats = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    reviews.forEach((r) => {
      const val = Math.max(1, Math.min(5, Math.round(Number(r.rating || 0))));
      counts[val] = (counts[val] || 0) + 1;
      sum += Number(r.rating || 0);
    });
    const avg = reviews.length > 0 ? sum / reviews.length : 0;
    const positivePct =
      reviews.length > 0 ? Math.round(((counts[5] + counts[4]) / reviews.length) * 100) : 0;
    return { counts, avg, positivePct };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = reviews.filter((r) => {
      const rating = Number(r.rating || 0);
      const matchStar =
        starFilter === 'ALL' ||
        (starFilter === 'LOW' ? rating <= 2 : Math.round(rating) === Number(starFilter));
      const matchSearch =
        !q ||
        (r.parent?.fullName || '').toLowerCase().includes(q) ||
        (r.class?.student?.fullName || '').toLowerCase().includes(q) ||
        (r.class?.tutorRequest?.subject || '').toLowerCase().includes(q) ||
        (r.comment || '').toLowerCase().includes(q);
      return matchStar && matchSearch;
    });

    return [...list].sort((a, b) => {
      const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      const rA = Number(a.rating || 0);
      const rB = Number(b.rating || 0);
      if (sortBy === 'OLDEST') return tA - tB;
      if (sortBy === 'HIGHEST') return rB - rA || tB - tA;
      if (sortBy === 'LOWEST') return rA - rB || tB - tA;
      return tB - tA;
    });
  }, [reviews, searchQuery, starFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pagedReviews = filteredReviews.slice(startIdx, startIdx + pageSize);
  const hasFilter = searchQuery.trim() !== '' || starFilter !== 'ALL' || sortBy !== 'NEWEST';

  const maxPageBtns = 7;
  let btnStart = Math.max(1, safePage - 3);
  const btnEnd = Math.min(totalPages, btnStart + maxPageBtns - 1);
  if (btnEnd - btnStart + 1 < maxPageBtns) btnStart = Math.max(1, btnEnd - maxPageBtns + 1);
  const pageNumbers = Array.from({ length: btnEnd - btnStart + 1 }, (_, i) => btnStart + i);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs py-16 text-center text-slate-400 text-xs flex flex-col items-center gap-3">
        <Loader size={26} className="animate-spin text-indigo-600" />
        <span>Đang tải đánh giá từ phụ huynh...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-3">
        <AlertCircle size={28} className="mx-auto text-rose-500" />
        <p className="text-xs font-semibold text-rose-700">{error}</p>
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            className="px-4 py-1.5 bg-white border border-rose-200 text-rose-700 rounded-lg text-xs font-bold hover:bg-rose-100 cursor-pointer"
          >
            Thử lại
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 text-left font-sans text-slate-700">
      {/* Khối tổng quan điểm đánh giá & phân bố sao */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
        <div className="pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-800">Đánh Giá Từ Phụ Huynh</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Tổng hợp điểm đánh giá, nhận xét chất lượng giảng dạy và phản hồi từ các gia đình
          </p>
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center gap-6">
          <div className="flex items-center gap-5 lg:pr-6 lg:border-r border-slate-100 shrink-0">
            <div className="text-center min-w-[92px]">
              <div className="text-4xl font-black text-slate-800 tracking-tight leading-none font-mono">
                {reviews.length > 0 ? stats.avg.toFixed(1) : '0.0'}
              </div>
              <div className="flex items-center justify-center gap-0.5 mt-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    size={13}
                    className={
                      i <= Math.round(stats.avg)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200'
                    }
                  />
                ))}
              </div>
              <div className="text-[11px] font-semibold text-slate-400 mt-1">
                {reviews.length} lượt đánh giá
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  stats.avg >= 4
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : stats.avg >= 3
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {getRatingLabel(stats.avg)}
              </span>
              <p className="text-[11px] text-slate-500 max-w-[170px]">
                {reviews.length > 0 ? (
                  <>
                    <strong className="text-emerald-600">{stats.positivePct}%</strong> phụ huynh đánh giá 4–5 sao.
                  </>
                ) : (
                  'Hoàn thành buổi học tốt để nhận đánh giá 5 sao đầu tiên.'
                )}
              </p>
            </div>
          </div>

          <div className="flex-1 space-y-1 min-w-0">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = stats.counts[star] || 0;
              const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
              const filterKey: '5' | '4' | '3' | 'LOW' =
                star <= 2 ? 'LOW' : (String(star) as '5' | '4' | '3');
              const isActive =
                starFilter === filterKey && (star > 2 || starFilter === 'LOW');

              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => {
                    setStarFilter((prev) => (prev === filterKey ? 'ALL' : filterKey));
                    setPage(1);
                  }}
                  title={`Lọc đánh giá ${star <= 2 ? '1–2' : star} sao`}
                  className={`w-full flex items-center gap-2.5 px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                    isActive ? 'bg-amber-50 ring-1 ring-amber-200' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="text-[11px] font-bold text-slate-600 w-9 flex items-center gap-0.5 shrink-0">
                    {star} <Star size={11} className="fill-amber-400 text-amber-400" />
                  </span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        star >= 4 ? 'bg-amber-400' : star === 3 ? 'bg-sky-400' : 'bg-rose-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 w-16 text-right shrink-0 tabular-nums font-mono">
                    {count} ({pct}%)
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Thanh tìm kiếm, lọc, sắp xếp & chuyển chế độ Bảng / Thẻ */}
      {reviews.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3 flex flex-col lg:flex-row lg:items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm tên phụ huynh, học sinh, môn học, nội dung nhận xét..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={starFilter}
              onChange={(e) => {
                setStarFilter(e.target.value as any);
                setPage(1);
              }}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="ALL">Tất cả số sao ({reviews.length})</option>
              <option value="5">5 sao ({stats.counts[5]})</option>
              <option value="4">4 sao ({stats.counts[4]})</option>
              <option value="3">3 sao ({stats.counts[3]})</option>
              <option value="LOW">1–2 sao ({stats.counts[1] + stats.counts[2]})</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as any);
                setPage(1);
              }}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="NEWEST">Mới nhất</option>
              <option value="OLDEST">Cũ nhất</option>
              <option value="HIGHEST">Sao cao → thấp</option>
              <option value="LOWEST">Sao thấp → cao</option>
            </select>

            <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
                }`}
              >
                <List size={12} /> Bảng
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                  viewMode === 'cards' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
                }`}
              >
                <LayoutGrid size={12} /> Thẻ
              </button>
            </div>

            {hasFilter && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStarFilter('ALL');
                  setSortBy('NEWEST');
                  setPage(1);
                }}
                className="px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={13} /> Xóa lọc
              </button>
            )}

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                title="Làm mới"
                className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 cursor-pointer"
              >
                <RefreshCw size={14} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Danh sách đánh giá */}
      {reviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 py-16 px-4 text-center space-y-2">
          <MessageSquareQuote size={42} className="mx-auto text-slate-300" />
          <h4 className="text-sm font-bold text-slate-700">Chưa có đánh giá nào từ phụ huynh</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Các lượt chấm sao và phản hồi sau quá trình giảng dạy sẽ hiển thị tại đây để tăng độ uy tín cho hồ sơ của bạn.
          </p>
        </div>
      ) : pagedReviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 py-12 text-center text-xs text-slate-400">
          Không tìm thấy đánh giá nào phù hợp bộ lọc hiện tại.
        </div>
      ) : (
        <div className="space-y-3">
          {viewMode === 'table' ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[740px]">
                  <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100">
                    <tr>
                      <th className="px-4 py-3">Phụ Huynh / Học Sinh</th>
                      <th className="px-3 py-3">Môn / Khối</th>
                      <th className="px-3 py-3 text-center">Số Sao</th>
                      <th className="px-3 py-3">Nhận Xét</th>
                      <th className="px-3 py-3 whitespace-nowrap">Ngày</th>
                      <th className="px-4 py-3 text-right">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagedReviews.map((review) => {
                      const rating = Number(review.rating || 0);
                      const subject = review.class?.tutorRequest?.subject;
                      const grade = formatGradeLabel(review.class?.tutorRequest?.grade);
                      const comment = (review.comment || '').trim();

                      return (
                        <tr
                          key={review.id}
                          onClick={() => setDetailReview(review)}
                          className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                        >
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-700 font-bold text-[10px] flex items-center justify-center shrink-0 border border-indigo-100">
                                {getInitials(review.parent?.fullName)}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-slate-800 truncate max-w-[150px]">
                                  {review.parent?.fullName || 'Phụ huynh'}
                                </div>
                                <div className="text-[11px] text-slate-400 truncate max-w-[150px]">
                                  HS: {review.class?.student?.fullName || '—'}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="px-3 py-2.5 whitespace-nowrap">
                            {subject ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-semibold">
                                <BookOpen size={11} />
                                {subject}
                                {grade ? ` • ${grade}` : ''}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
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

                          <td className="px-3 py-2.5 max-w-[280px]">
                            <p className="text-slate-600 line-clamp-1" title={comment}>
                              {comment || (
                                <span className="italic text-slate-400">Chưa có nhận xét chi tiết</span>
                              )}
                            </p>
                          </td>

                          <td className="px-3 py-2.5 whitespace-nowrap text-[11px] text-slate-500">
                            {review.createdAt ? formatDate(review.createdAt) : '—'}
                          </td>

                          <td className="px-4 py-2.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              title="Xem chi tiết đánh giá"
                              onClick={() => setDetailReview(review)}
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                            >
                              <Eye size={15} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pagedReviews.map((review) => {
                const rating = Number(review.rating || 0);
                const subject = review.class?.tutorRequest?.subject;
                const grade = formatGradeLabel(review.class?.tutorRequest?.grade);
                const comment = (review.comment || '').trim();

                return (
                  <article
                    key={review.id}
                    onClick={() => setDetailReview(review)}
                    className="bg-white border border-slate-200/80 hover:border-indigo-200 rounded-2xl p-5 shadow-xs transition-all flex flex-col justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0 border border-indigo-100">
                          {getInitials(review.parent?.fullName)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800 truncate">
                            {review.parent?.fullName || 'Phụ huynh'}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate mt-0.5">
                            Học sinh:{' '}
                            <span className="font-semibold text-slate-600">
                              {review.class?.student?.fullName || 'Không rõ'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            rating >= 4
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : rating === 3
                              ? 'bg-sky-50 text-sky-700 border-sky-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {rating.toFixed(1)} <Star size={11} className="fill-current" />
                        </span>
                      </div>
                    </div>

                    {comment ? (
                      <p className="text-xs leading-relaxed text-slate-600 bg-slate-50/80 border border-slate-100 rounded-xl p-3 line-clamp-3">
                        “{comment}”
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 italic bg-slate-50/50 border border-dashed border-slate-200 rounded-xl p-3">
                        Phụ huynh chưa để lại nhận xét chi tiết.
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {subject ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold truncate">
                            <BookOpen size={11} className="shrink-0" />
                            {subject}
                            {grade ? ` • ${grade}` : ''}
                          </span>
                        ) : (
                          <span />
                        )}
                      </div>
                      <span className="shrink-0 font-medium">
                        {review.createdAt ? formatDate(review.createdAt) : 'Gần đây'}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Phân trang hỗ trợ 100+ đánh giá */}
          <div className="bg-white rounded-xl border border-slate-200/80 px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <div className="flex items-center gap-3 flex-wrap">
              <span>
                Hiển thị{' '}
                <strong>
                  {startIdx + 1}–{Math.min(startIdx + pageSize, filteredReviews.length)}
                </strong>{' '}
                / <strong>{filteredReviews.length}</strong> đánh giá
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
                  className={`min-w-[26px] h-[26px] px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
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
        </div>
      )}

      {/* Modal xem chi tiết đánh giá căn giữa */}
      {detailReview && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden text-left">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-start justify-between gap-3">
              <div>
                <h4 className="text-base font-extrabold text-slate-800">
                  Đánh giá từ {detailReview.parent?.fullName || 'Phụ huynh'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  HS: <strong>{detailReview.class?.student?.fullName || '—'}</strong>
                  {detailReview.class?.tutorRequest?.subject
                    ? ` • ${detailReview.class.tutorRequest.subject}`
                    : ''}
                  {detailReview.class?.tutorRequest?.grade
                    ? ` (${formatGradeLabel(detailReview.class.tutorRequest.grade)})`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailReview(null)}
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
                      className={
                        i <= Math.round(Number(detailReview.rating || 0))
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200'
                      }
                    />
                  ))}
                  <span className="ml-1.5 font-black text-slate-800 font-mono">
                    {Number(detailReview.rating || 0).toFixed(1)} / 5.0
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  {detailReview.createdAt ? formatDate(detailReview.createdAt) : ''}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 leading-relaxed whitespace-pre-line">
                {(detailReview.comment || '').trim() || 'Phụ huynh chưa để lại nhận xét chi tiết.'}
              </div>

              {detailReview.adminResponse && (
                <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-900 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    Phản hồi từ trung tâm
                  </div>
                  <p className="leading-relaxed whitespace-pre-line">{detailReview.adminResponse}</p>
                </div>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailReview(null)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TutorReviews() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/v1/crm/tutor/reviews');
      setReviews(Array.isArray(res.data) ? res.data : []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể tải danh sách đánh giá. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  return (
    <PageTemplate
      title="Đánh giá từ Phụ Huynh"
      subtitle="Xem thống kê số sao, phân tích phản hồi và nhận xét thực tế từ phụ huynh trong quá trình giảng dạy"
      badge="Đánh giá"
    >
      <TutorReviewsContent
        reviews={reviews}
        loading={loading}
        error={error}
        onRefresh={fetchReviews}
      />
    </PageTemplate>
  );
}
