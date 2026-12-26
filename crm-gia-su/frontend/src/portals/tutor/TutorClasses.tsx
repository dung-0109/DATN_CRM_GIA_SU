import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Search,
  RotateCcw,
  RefreshCw,
  Eye,
  Calendar,
  Loader,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import { formatDate } from '../../utils/date';

const ITEMS_PER_PAGE = 10;

const DAY_SHORT: Record<number, string> = {
  0: 'CN',
  2: 'T2',
  3: 'T3',
  4: 'T4',
  5: 'T5',
  6: 'T6',
  7: 'T7',
  8: 'CN',
};

const CLASS_STATUS_META: Record<string, { label: string; cls: string }> = {
  TEACHING: { label: 'Đang giảng dạy', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  OPEN: { label: 'Đang hoạt động', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  DEPOSIT: { label: 'Chờ nộp cọc', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  CLOSED: { label: 'Đã kết thúc', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const formatGradeLabel = (grade?: string | null) => {
  if (!grade) return '';
  const trimmed = String(grade).trim();
  return trimmed.toLowerCase().startsWith('lớp') ? trimmed : `Lớp ${trimmed}`;
};

export default function TutorClasses() {
  const [classes, setClasses] = useState<any[]>([]);
  const [closeStatusByClassId, setCloseStatusByClassId] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'TEACHING' | 'DEPOSIT' | 'CLOSED'>('ALL');
  const [requestFilter, setRequestFilter] = useState<'ALL' | 'HAS_REQUEST' | 'NEED_CONFIRM'>('ALL');
  const [page, setPage] = useState(1);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/crm/tutor/classes');
      const list = Array.isArray(res.data) ? res.data : [];
      setClasses(list);

      const activeClasses = list.filter((c: any) => c.status === 'TEACHING' || c.status === 'OPEN');
      if (activeClasses.length > 0) {
        const statusResults = await Promise.allSettled(
          activeClasses.map((c: any) =>
            api
              .get(`/api/v1/finance/class/${c.id}/close-request-status`)
              .then((r) => ({ id: c.id, data: r.data }))
              .catch(() => ({ id: c.id, data: null })),
          ),
        );
        const map: Record<string, any> = {};
        statusResults.forEach((r) => {
          if (r.status === 'fulfilled' && r.value?.id && r.value?.data) {
            map[r.value.id] = r.value.data;
          }
        });
        setCloseStatusByClassId(map);
      } else {
        setCloseStatusByClassId({});
      }
    } catch {
      setClasses([]);
      setCloseStatusByClassId({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return classes.filter((cls) => {
      if (statusFilter === 'TEACHING' && cls.status !== 'TEACHING' && cls.status !== 'OPEN') return false;
      if (statusFilter === 'DEPOSIT' && cls.status !== 'DEPOSIT') return false;
      if (statusFilter === 'CLOSED' && cls.status !== 'CLOSED' && cls.status !== 'CANCELLED') return false;

      const closeSt = closeStatusByClassId[cls.id];
      if (requestFilter === 'HAS_REQUEST' && !closeSt?.hasPending) return false;
      if (
        requestFilter === 'NEED_CONFIRM' &&
        !(closeSt?.hasPending && (!closeSt?.claim?.tutorDecision || closeSt?.claim?.tutorDecision === 'PENDING'))
      ) {
        return false;
      }

      if (!q) return true;
      return (
        (cls.id || '').toLowerCase().includes(q) ||
        (cls.tutorRequest?.subject || '').toLowerCase().includes(q) ||
        (cls.student?.fullName || '').toLowerCase().includes(q) ||
        (cls.parent?.fullName || '').toLowerCase().includes(q) ||
        (cls.parent?.user?.phone || '').toLowerCase().includes(q)
      );
    });
  }, [classes, closeStatusByClassId, searchQuery, statusFilter, requestFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredClasses.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
  const pagedClasses = filteredClasses.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  const hasFilter = searchQuery.trim() !== '' || statusFilter !== 'ALL' || requestFilter !== 'ALL';

  return (
    <PageTemplate
      title="Lớp Đang Giảng Dạy"
      subtitle="Theo dõi toàn bộ lớp học chính thức, lịch cố định và xác nhận yêu cầu hủy lớp / đổi gia sư từ phụ huynh"
      badge="Quản lý giảng dạy"
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {/* Khung bảng quản lý */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Danh Sách Lớp Học</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Bấm vào mã lớp hoặc nút xem chi tiết để mở sổ lớp, đối soát buổi và xử lý yêu cầu từ phụ huynh
              </p>
            </div>
            <button
              type="button"
              onClick={fetchClasses}
              disabled={loading}
              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-center disabled:opacity-60"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới
            </button>
          </div>

          {/* Thanh lọc chuẩn quản lý sát trái */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px] sm:max-w-[260px]">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm mã lớp, môn, học sinh, PH..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as any);
                  setPage(1);
                }}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="TEACHING">Đang giảng dạy</option>
                <option value="DEPOSIT">Chờ nộp cọc</option>
                <option value="CLOSED">Đã kết thúc</option>
              </select>
              <select
                value={requestFilter}
                onChange={(e) => {
                  setRequestFilter(e.target.value as any);
                  setPage(1);
                }}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="ALL">Tất cả yêu cầu PH</option>
                <option value="NEED_CONFIRM">Chờ bạn xác nhận Hủy/Đổi GS</option>
                <option value="HAS_REQUEST">Đang có yêu cầu Hủy/Đổi GS</option>
              </select>
              {hasFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                    setRequestFilter('ALL');
                    setPage(1);
                  }}
                  className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={12} /> Xóa lọc
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-400 text-xs flex flex-col items-center gap-2.5">
              <Loader size={24} className="animate-spin text-indigo-600" />
              <span>Đang tải danh sách lớp giảng dạy...</span>
            </div>
          ) : classes.length === 0 ? (
            <div className="py-14 text-center space-y-2.5 border border-dashed border-slate-200 rounded-2xl">
              <BookOpen size={38} className="mx-auto text-slate-300" />
              <h4 className="text-sm font-bold text-slate-700">Bạn chưa có lớp học chính thức nào</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Sau khi dạy thử đạt và chốt lịch chính thức với phụ huynh, lớp học sẽ hiển thị tại đây.
              </p>
              <div className="pt-1">
                <Link
                  to="/tutor/jobs"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
                >
                  Xem danh sách lớp tuyển <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ) : pagedClasses.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
              Không tìm thấy lớp học nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-xs min-w-[960px] border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="px-3.5 py-3 whitespace-nowrap">Mã lớp / Môn học</th>
                      <th className="px-3 py-3 whitespace-nowrap">Học sinh / Phụ huynh</th>
                      <th className="px-3 py-3 whitespace-nowrap">Lịch cố định</th>
                      <th className="px-3 py-3 text-right whitespace-nowrap">Thù lao / buổi</th>
                      <th className="px-3 py-3 text-center whitespace-nowrap">Buổi học</th>
                      <th className="px-3 py-3 text-center whitespace-nowrap">Trạng thái</th>
                      <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagedClasses.map((cls) => {
                      const schedules = Array.isArray(cls.classSchedules) ? cls.classSchedules : [];
                      const scheduleSummary =
                        schedules.length > 0
                          ? schedules.map((s: any) => `${DAY_SHORT[s.dayOfWeek] || `T${s.dayOfWeek}`} (${s.slotStart})`).join(', ')
                          : 'Chưa xếp lịch';
                      const statusMeta = CLASS_STATUS_META[cls.status] || {
                        label: cls.status,
                        cls: 'bg-slate-100 text-slate-600 border-slate-200',
                      };
                      const closeSt = closeStatusByClassId[cls.id];
                      const hasCloseReq = Boolean(closeSt?.hasPending);
                      const isCloseType = closeSt?.requestType === 'CLOSE_CLASS';
                      const tutorDec = closeSt?.claim?.tutorDecision || 'PENDING';
                      const needConfirm = hasCloseReq && tutorDec === 'PENDING';
                      const totalSessions = cls._count?.sessions ?? cls.sessions?.length ?? 0;
                      const remainSessions = cls.remainingSessions ?? 0;

                      return (
                        <tr
                          key={cls.id}
                          className={`transition-colors ${
                            needConfirm ? 'bg-amber-50/40 hover:bg-amber-50/70' : 'hover:bg-slate-50/80'
                          }`}
                        >
                          {/* 1. Mã lớp / Môn học */}
                          <td className="px-3.5 py-3 whitespace-nowrap">
                            <Link
                              to={`/tutor/classes/${cls.id}`}
                              className="font-mono font-bold text-indigo-600 hover:underline"
                            >
                              #{cls.id.slice(0, 8)}
                            </Link>
                            <div className="font-bold text-slate-800 mt-0.5">
                              {cls.tutorRequest?.subject || 'Lớp học'}
                              <span className="font-normal text-slate-400">
                                {' '}({formatGradeLabel(cls.tutorRequest?.grade || cls.student?.grade) || '—'})
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {cls.createdAt ? `Mở lớp ${formatDate(cls.createdAt)}` : '—'}
                            </div>
                          </td>

                          {/* 2. Học sinh / Phụ huynh */}
                          <td className="px-3 py-3 whitespace-nowrap">
                            <div className="font-semibold text-slate-800 max-w-[170px] truncate" title={cls.student?.fullName || ''}>
                              {cls.student?.fullName || '—'}
                            </div>
                            <div className="text-[11px] text-slate-500 max-w-[170px] truncate" title={cls.parent?.fullName || ''}>
                              PH: {cls.parent?.fullName || '—'}
                            </div>
                            {cls.parent?.user?.phone && (
                              <div className="text-[11px] font-mono text-slate-400">{cls.parent.user.phone}</div>
                            )}
                          </td>

                          {/* 3. Lịch cố định */}
                          <td className="px-3 py-3">
                            <div className="text-[11px] font-medium text-slate-700 max-w-[190px] truncate" title={scheduleSummary}>
                              {scheduleSummary}
                            </div>
                            {cls.tutorRequest?.learningMode && (
                              <div className="text-[10px] text-slate-400 mt-0.5">{cls.tutorRequest.learningMode}</div>
                            )}
                          </td>

                          {/* 4. Thù lao / buổi */}
                          <td className="px-3 py-3 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                            {Number(cls.tutorWageRate || cls.hourlyRate || 0).toLocaleString('vi-VN')} đ
                          </td>

                          {/* 5. Buổi học */}
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <div className="font-bold text-slate-800">{totalSessions} buổi</div>
                            <div className="text-[10px] text-slate-400">Còn {remainSessions} buổi</div>
                          </td>

                          {/* 6. Trạng thái */}
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <div className="flex flex-col items-center gap-1">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.cls}`}>
                                {statusMeta.label}
                              </span>
                              {hasCloseReq && (
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    tutorDec === 'AGREED'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : tutorDec === 'DISPUTED'
                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                        : 'bg-amber-100 text-amber-900 border-amber-300'
                                  }`}
                                >
                                  {tutorDec === 'AGREED' ? (
                                    <>
                                      <CheckCircle2 size={10} /> Đã đồng ý — Chờ Admin
                                    </>
                                  ) : tutorDec === 'DISPUTED' ? (
                                    'Đã phản đối — Chờ Admin'
                                  ) : isCloseType ? (
                                    'Chờ xác nhận hủy lớp'
                                  ) : (
                                    'Chờ xác nhận đổi GS'
                                  )}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* 7. Thao tác */}
                          <td className="px-3.5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              {needConfirm && (
                                <Link
                                  to={`/tutor/classes/${cls.id}`}
                                  title="Xem & Xác nhận yêu cầu Hủy lớp / Đổi gia sư"
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-amber-100 hover:bg-amber-600 text-amber-800 hover:text-white border border-amber-300 transition-colors"
                                >
                                  <CheckCircle2 size={15} />
                                </Link>
                              )}
                              <Link
                                to={`/tutor/classes/${cls.id}`}
                                title="Xem chi tiết lớp học"
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors"
                              >
                                <Eye size={15} />
                              </Link>
                              {(cls.status === 'TEACHING' || cls.status === 'OPEN') && (
                                <Link
                                  to={`/tutor/attendance?classId=${cls.id}`}
                                  title="Xem lịch dạy & điểm danh lớp này"
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors"
                                >
                                  <Calendar size={15} />
                                </Link>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-xs text-slate-500">
                <span>
                  Hiển thị <strong className="text-slate-800">{startIdx + 1}–{Math.min(startIdx + ITEMS_PER_PAGE, filteredClasses.length)}</strong> / {filteredClasses.length} lớp
                </span>
                {totalPages > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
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
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </PageTemplate>
  );
}
