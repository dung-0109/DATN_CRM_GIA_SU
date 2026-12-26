import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Search,
  RotateCcw,
  RefreshCw,
  Eye,
  Calendar,
  Star,
  AlertTriangle,
  ShieldAlert,
  Phone,
  Loader,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
  CheckCircle2,
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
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
  TEACHING: { label: 'Đang học', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  OPEN: { label: 'Đang học', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  DEPOSIT: { label: 'Chờ gia sư cọc', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  TRIAL: { label: 'Đang dạy thử', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  CLOSED: { label: 'Đã kết thúc', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const formatGradeLabel = (grade?: string | null) => {
  if (!grade) return '';
  const trimmed = String(grade).trim();
  return trimmed.toLowerCase().startsWith('lớp') ? trimmed : `Lớp ${trimmed}`;
};

export default function ParentClasses() {
  const [classes, setClasses] = useState<any[]>([]);
  const [reviewedClassIds, setReviewedClassIds] = useState<Set<string>>(new Set());
  const [reviewByClassId, setReviewByClassId] = useState<Record<string, any>>({});
  const [closeStatusByClassId, setCloseStatusByClassId] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  // Bộ lọc & phân trang
  const [searchQuery, setSearchQuery] = useState('');
  const [studentFilter, setStudentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'TEACHING' | 'CLOSED'>('ALL');
  const [page, setPage] = useState(1);

  // Modal Đánh giá / Khiếu nại
  const [reviewModal, setReviewModal] = useState<{ open: boolean; cls: any | null; isComplaint: boolean }>({
    open: false,
    cls: null,
    isComplaint: false,
  });
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Modal Hủy lớp / Đổi gia sư
  const [supportModal, setSupportModal] = useState<{
    open: boolean;
    cls: any | null;
    requestType: 'CLOSE_CLASS' | 'REPLACE_TUTOR';
    reason: string;
    submitting: boolean;
  }>({
    open: false,
    cls: null,
    requestType: 'CLOSE_CLASS',
    reason: '',
    submitting: false,
  });

  // Modal Rút lại yêu cầu
  const [withdrawTarget, setWithdrawTarget] = useState<any | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const [res, revRes] = await Promise.all([
        api.get('/api/v1/crm/parent/classes'),
        api.get('/api/v1/crm/parent/reviews').catch(() => ({ data: [] })),
      ]);
      const list = Array.isArray(res.data) ? res.data : [];
      setClasses(list);
      const revList = Array.isArray(revRes.data) ? revRes.data : [];
      const revMap: Record<string, any> = {};
      revList.forEach((r: any) => {
        if (!r.isComplaint && r.classId && !revMap[r.classId]) {
          revMap[r.classId] = r;
        }
      });
      setReviewByClassId(revMap);
      setReviewedClassIds(new Set(Object.keys(revMap)));

      const activeClasses = list.filter((c: any) => c.status === 'TEACHING' || c.status === 'OPEN');
      if (activeClasses.length > 0) {
        const results = await Promise.allSettled(
          activeClasses.map((c: any) =>
            api
              .get(`/api/v1/finance/class/${c.id}/close-request-status`)
              .then((r) => ({ id: c.id, data: r.data }))
              .catch(() => ({ id: c.id, data: null })),
          ),
        );
        const map: Record<string, any> = {};
        results.forEach((r) => {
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

  const studentOptions = useMemo(() => {
    const map = new Map<string, string>();
    classes.forEach((c) => {
      if (c.student?.id && c.student?.fullName && !map.has(c.student.id)) {
        map.set(c.student.id, c.student.fullName);
      }
    });
    return Array.from(map.entries()).map(([id, fullName]) => ({ id, fullName }));
  }, [classes]);

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return classes.filter((cls) => {
      if (studentFilter !== 'ALL' && cls.student?.id !== studentFilter) return false;
      if (statusFilter === 'TEACHING' && cls.status !== 'TEACHING' && cls.status !== 'OPEN') return false;
      if (statusFilter === 'CLOSED' && cls.status !== 'CLOSED' && cls.status !== 'CANCELLED') return false;
      if (!q) return true;
      return (
        (cls.id || '').toLowerCase().includes(q) ||
        (cls.tutorRequest?.subject || '').toLowerCase().includes(q) ||
        (cls.student?.fullName || '').toLowerCase().includes(q) ||
        (cls.tutor?.fullName || '').toLowerCase().includes(q) ||
        (cls.tutor?.user?.phone || '').toLowerCase().includes(q)
      );
    });
  }, [classes, searchQuery, studentFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredClasses.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
  const pagedClasses = filteredClasses.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  const hasFilter = searchQuery.trim() !== '' || studentFilter !== 'ALL' || statusFilter !== 'ALL';

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewModal.cls) return;
    if (reviewModal.isComplaint && !reviewComment.trim()) {
      toast.error('Vui lòng nhập nội dung khiếu nại');
      return;
    }
    setReviewSubmitting(true);
    try {
      const res = await api.post('/api/v1/crm/parent/reviews', {
        classId: reviewModal.cls.id,
        rating: reviewModal.isComplaint ? 1 : reviewRating,
        comment: reviewComment.trim() || undefined,
        isComplaint: reviewModal.isComplaint,
      });
      toast.success(res.data?.message || (reviewModal.isComplaint ? 'Đã gửi khiếu nại tới trung tâm!' : 'Đã gửi đánh giá gia sư!'));
      setReviewModal({ open: false, cls: null, isComplaint: false });
      setReviewRating(5);
      setReviewComment('');
      await fetchClasses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi phản hồi thất bại');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportModal.cls) return;
    if (!supportModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do gửi yêu cầu');
      return;
    }
    setSupportModal((prev) => ({ ...prev, submitting: true }));
    try {
      const endpoint =
        supportModal.requestType === 'CLOSE_CLASS'
          ? `/api/v1/finance/class/${supportModal.cls.id}/request-close`
          : `/api/v1/finance/class/${supportModal.cls.id}/warranty-claim`;
      const res = await api.post(endpoint, { reason: supportModal.reason.trim() });
      toast.success(
        res.data?.message ||
          (supportModal.requestType === 'CLOSE_CLASS'
            ? 'Đã gửi yêu cầu hủy lớp tới gia sư xác nhận!'
            : 'Đã gửi yêu cầu đổi gia sư tới gia sư & trung tâm!'),
      );
      setSupportModal({ open: false, cls: null, requestType: 'CLOSE_CLASS', reason: '', submitting: false });
      await fetchClasses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi yêu cầu thất bại');
      setSupportModal((prev) => ({ ...prev, submitting: false }));
    }
  };

  const handleWithdrawConfirm = async () => {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    try {
      const res = await api.post(`/api/v1/finance/class/${withdrawTarget.id}/withdraw-close-request`);
      toast.success(res.data?.message || 'Đã rút lại yêu cầu!');
      setWithdrawTarget(null);
      await fetchClasses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể rút lại yêu cầu');
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <PageTemplate
      title="Danh Sách Lớp Học"
      subtitle="Quản lý toàn bộ lớp học chính thức của các con sau khi chốt lớp, theo dõi gia sư phụ trách và lịch sử lớp đã kết thúc"
      badge="Phụ Huynh"
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
          {/* Header trong card */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Danh Sách Lớp Học Của Con</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Quản lý lớp đang học và lớp đã kết thúc, xem thông tin gia sư, đánh giá hoặc gửi yêu cầu hủy / đổi gia sư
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
                  placeholder="Tìm mã lớp, môn học, con, gia sư..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {studentOptions.length > 1 && (
                <select
                  value={studentFilter}
                  onChange={(e) => {
                    setStudentFilter(e.target.value);
                    setPage(1);
                  }}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="ALL">Tất cả học sinh ({studentOptions.length})</option>
                  {studentOptions.map((st) => (
                    <option key={st.id} value={st.id}>
                      Bé {st.fullName}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as any);
                  setPage(1);
                }}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="TEACHING">Đang học</option>
                <option value="CLOSED">Đã kết thúc</option>
              </select>

              {hasFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStudentFilter('ALL');
                    setStatusFilter('ALL');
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
              <span>Đang tải danh sách lớp học...</span>
            </div>
          ) : classes.length === 0 ? (
            <div className="py-14 text-center space-y-2.5 border border-dashed border-slate-200 rounded-2xl">
              <BookOpen size={38} className="mx-auto text-slate-300" />
              <h4 className="text-sm font-bold text-slate-700">Chưa có lớp học chính thức nào</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Sau khi bạn đánh giá buổi dạy thử Đạt và chốt lịch học chính thức cùng gia sư, lớp học sẽ xuất hiện tại đây.
              </p>
              <div className="pt-1">
                <Link
                  to="/client/requests"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
                >
                  Xem Yêu cầu tìm gia sư <ArrowRight size={13} />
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
                <table className="w-full text-left text-xs min-w-[1020px] border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="px-3.5 py-3 whitespace-nowrap">Mã lớp / Môn học</th>
                      <th className="px-3 py-3 whitespace-nowrap">Học sinh</th>
                      <th className="px-3 py-3 whitespace-nowrap">Gia sư phụ trách</th>
                      <th className="px-3 py-3 whitespace-nowrap">Lịch cố định</th>
                      <th className="px-3 py-3 text-right whitespace-nowrap">Học phí / buổi</th>
                      <th className="px-3 py-3 text-center whitespace-nowrap">Tiến độ buổi</th>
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
                      const isReplace = closeSt?.requestType === 'REPLACE_TUTOR';
                      const tutorDec = closeSt?.claim?.tutorDecision || 'PENDING';
                      const sessionsList = Array.isArray(cls.sessions) ? cls.sessions : [];
                      const confirmedCount = sessionsList.filter((s: any) => s.status === 'CONFIRMED').length;
                      const attendedCount = sessionsList.filter((s: any) => s.status === 'ATTENDED').length;
                      const taughtCount = confirmedCount + attendedCount;
                      const totalSessions = sessionsList.length;
                      const remainSessions = cls.remainingSessions ?? 0;
                      const fee = Number(cls.hourlyRate || cls.tutorWageRate || 0);
                      const phone = cls.tutor?.user?.phone;
                      const isTeaching = cls.status === 'TEACHING' || cls.status === 'OPEN';
                      const isClosed = cls.status === 'CLOSED' || cls.status === 'CANCELLED';
                      const canReview = isTeaching || (isClosed && taughtCount > 0 && !reviewedClassIds.has(cls.id));

                      return (
                        <tr key={cls.id} className="hover:bg-slate-50/80 transition-colors">
                          {/* 1. Mã lớp / Môn học */}
                          <td className="px-3.5 py-3 whitespace-nowrap">
                            <Link
                              to={`/client/classes/${cls.id}`}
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

                          {/* 2. Học sinh */}
                          <td className="px-3 py-3 whitespace-nowrap">
                            <div className="font-semibold text-slate-800 max-w-[155px] truncate" title={cls.student?.fullName || ''}>
                              {cls.student?.fullName || '—'}
                            </div>
                            {cls.student?.school && (
                              <div className="text-[11px] text-slate-400 max-w-[155px] truncate" title={cls.student.school}>
                                {cls.student.school}
                              </div>
                            )}
                          </td>

                          {/* 3. Gia sư phụ trách */}
                          <td className="px-3 py-3 whitespace-nowrap">
                            <div className="font-semibold text-indigo-700 flex items-center gap-1.5">
                              <span className="max-w-[135px] truncate" title={cls.tutor?.fullName || ''}>
                                {cls.tutor?.fullName || 'Chưa rõ'}
                              </span>
                              {cls.tutor?.ratingAvg && (
                                <span className="text-[10px] font-bold text-amber-600 inline-flex items-center gap-0.5 shrink-0">
                                  <Star size={10} fill="#d97706" /> {Number(cls.tutor.ratingAvg).toFixed(1)}
                                </span>
                              )}
                            </div>
                            {phone && (
                              <a
                                href={`tel:${phone}`}
                                className="text-[11px] font-mono text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1 mt-0.5"
                              >
                                <Phone size={10} /> {phone}
                              </a>
                            )}
                          </td>

                          {/* 4. Lịch cố định */}
                          <td className="px-3 py-3">
                            <div className="text-[11px] font-medium text-slate-700 max-w-[180px] truncate" title={scheduleSummary}>
                              {scheduleSummary}
                            </div>
                            {cls.tutorRequest?.learningMode && (
                              <div className="text-[10px] text-slate-400 mt-0.5">{cls.tutorRequest.learningMode}</div>
                            )}
                          </td>

                          {/* 5. Học phí / buổi */}
                          <td className="px-3 py-3 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                            {fee.toLocaleString('vi-VN')} đ
                          </td>

                          {/* 6. Tiến độ buổi */}
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <div className="font-bold text-slate-800">
                              {confirmedCount}/{totalSessions} buổi
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {isTeaching ? `Còn ${remainSessions} buổi` : 'Đã chốt lịch sử'}
                            </div>
                          </td>

                          {/* 7. Trạng thái */}
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <div className="flex flex-col items-center gap-1">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.cls}`}>
                                {statusMeta.label}
                              </span>
                              {hasCloseReq && (
                                <div className="flex items-center gap-1">
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                      tutorDec === 'AGREED'
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : tutorDec === 'DISPUTED'
                                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                                          : 'bg-amber-50 text-amber-800 border-amber-200'
                                    }`}
                                  >
                                    {tutorDec === 'AGREED'
                                      ? 'GS đã đồng ý • Chờ Admin'
                                      : tutorDec === 'DISPUTED'
                                        ? 'GS phản đối • Chờ Admin'
                                        : isReplace
                                          ? 'Chờ GS xác nhận đổi GS'
                                          : 'Chờ GS xác nhận hủy lớp'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setWithdrawTarget(cls)}
                                    className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                                    title="Rút lại yêu cầu"
                                  >
                                    Rút lại
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>

                          {/* 8. Thao tác */}
                          <td className="px-3.5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <Link
                                to={`/client/classes/${cls.id}`}
                                title="Xem chi tiết lớp học"
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors"
                              >
                                <Eye size={15} />
                              </Link>
                              {isTeaching && (
                                <Link
                                  to={`/client/attendance?studentId=${cls.student?.id || ''}&classId=${cls.id}`}
                                  title="Xem lịch học & điểm danh"
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors"
                                >
                                  <Calendar size={15} />
                                </Link>
                              )}
                              {canReview && (() => {
                                const existingRev = reviewByClassId[cls.id];
                                return (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReviewRating(existingRev?.rating || 5);
                                      setReviewComment(existingRev?.comment || '');
                                      setReviewModal({ open: true, cls, isComplaint: false });
                                    }}
                                    title={existingRev ? 'Cập nhật đánh giá gia sư' : 'Đánh giá gia sư'}
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer"
                                  >
                                    <Star size={15} className={existingRev ? 'fill-amber-400 text-amber-500' : ''} />
                                  </button>
                                );
                              })()}
                              {isTeaching && !hasCloseReq && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSupportModal({
                                      open: true,
                                      cls,
                                      requestType: 'CLOSE_CLASS',
                                      reason: '',
                                      submitting: false,
                                    })
                                  }
                                  title="Yêu cầu Hủy lớp / Đổi gia sư"
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                >
                                  <AlertTriangle size={15} />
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

      {/* MODAL ĐÁNH GIÁ / KHIẾU NẠI */}
      {reviewModal.open &&
        reviewModal.cls &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !reviewSubmitting && setReviewModal({ open: false, cls: null, isComplaint: false })}
          >
            <div
              className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 pb-2 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-extrabold text-slate-800">
                    {reviewModal.isComplaint ? 'Gửi Khiếu Nại Lớp Học' : 'Đánh Giá Chất Lượng Gia Sư'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {reviewModal.cls.tutorRequest?.subject} • GS. {reviewModal.cls.tutor?.fullName}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={reviewSubmitting}
                  onClick={() => setReviewModal({ open: false, cls: null, isComplaint: false })}
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
                {!reviewModal.isComplaint && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-2">Mức độ hài lòng *</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 cursor-pointer transition-transform hover:scale-110"
                        >
                          <Star
                            size={26}
                            className={star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
                          />
                        </button>
                      ))}
                      <span className="ml-1 font-bold text-amber-600">{reviewRating}/5 sao</span>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    {reviewModal.isComplaint ? 'Nội dung khiếu nại *' : 'Nhận xét chi tiết (tùy chọn)'}
                  </label>
                  <textarea
                    rows={4}
                    required={reviewModal.isComplaint}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder={
                      reviewModal.isComplaint
                        ? 'Mô tả rõ sự việc cần trung tâm hỗ trợ xử lý...'
                        : 'Chia sẻ nhận xét về thái độ, phương pháp giảng dạy và sự tiến bộ của con...'
                    }
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    disabled={reviewSubmitting}
                    onClick={() => setReviewModal({ open: false, cls: null, isComplaint: false })}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className={`px-5 py-2 text-white rounded-xl font-bold cursor-pointer disabled:opacity-50 ${
                      reviewModal.isComplaint ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {reviewSubmitting ? 'Đang gửi...' : reviewModal.isComplaint ? 'Gửi khiếu nại' : 'Gửi đánh giá'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* MODAL 3: YÊU CẦU HỦY LỚP / ĐỔI GIA SƯ */}
      {supportModal.open &&
        supportModal.cls &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !supportModal.submitting && setSupportModal((prev) => ({ ...prev, open: false }))}
          >
            <div
              className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-100 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 pb-2 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-extrabold text-slate-800">Yêu Cầu Hủy Lớp / Đổi Gia Sư</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {supportModal.cls.tutorRequest?.subject} — Bé {supportModal.cls.student?.fullName} • GS.{' '}
                    {supportModal.cls.tutor?.fullName}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={supportModal.submitting}
                  onClick={() => setSupportModal((prev) => ({ ...prev, open: false }))}
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSupportSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSupportModal((prev) => ({ ...prev, requestType: 'CLOSE_CLASS' }))}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      supportModal.requestType === 'CLOSE_CLASS'
                        ? 'bg-rose-50 border-rose-400 text-rose-950 ring-2 ring-rose-100'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold">Hủy / Ngừng lớp học</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">Kết thúc lớp, gia sư xác nhận đối soát và Admin chốt đóng lớp.</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSupportModal((prev) => ({ ...prev, requestType: 'REPLACE_TUTOR' }))}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      supportModal.requestType === 'REPLACE_TUTOR'
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-950 ring-2 ring-indigo-100'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold">Đổi gia sư mới</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">Đóng lớp cũ sau khi đối soát và tự động mở yêu cầu ghép gia sư mới.</p>
                  </button>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Lý do yêu cầu *</label>
                  <textarea
                    rows={3}
                    required
                    value={supportModal.reason}
                    onChange={(e) => setSupportModal((prev) => ({ ...prev, reason: e.target.value }))}
                    placeholder="Nhập lý do cụ thể để gia sư và trung tâm đối soát minh bạch..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed flex items-start gap-2">
                  <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    Quy trình 3 bước minh bạch: <strong>Phụ huynh gửi yêu cầu</strong> → <strong>Gia sư xác nhận đối soát</strong> →{' '}
                    <strong>Admin chốt chính thức</strong>. Toàn bộ buổi đã học vẫn được giữ nguyên lịch sử.
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    disabled={supportModal.submitting}
                    onClick={() => setSupportModal((prev) => ({ ...prev, open: false }))}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={supportModal.submitting}
                    className={`px-5 py-2 text-white rounded-xl font-bold cursor-pointer disabled:opacity-50 ${
                      supportModal.requestType === 'CLOSE_CLASS'
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {supportModal.submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* MODAL 4: XÁC NHẬN RÚT LẠI YÊU CẦU */}
      {withdrawTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !withdrawing && setWithdrawTarget(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-100 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <h4 className="text-base font-extrabold text-slate-800">Rút lại yêu cầu?</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Bạn muốn rút lại yêu cầu hủy lớp / đổi gia sư cho môn{' '}
                <strong>{withdrawTarget.tutorRequest?.subject}</strong> (Bé {withdrawTarget.student?.fullName}) để tiếp tục lớp học bình thường?
              </p>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={withdrawing}
                  onClick={() => setWithdrawTarget(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  disabled={withdrawing}
                  onClick={handleWithdrawConfirm}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {withdrawing ? 'Đang xử lý...' : 'Xác nhận rút lại'}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </PageTemplate>
  );
}
