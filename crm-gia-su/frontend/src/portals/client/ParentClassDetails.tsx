import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Star,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Loader,
  X,
  User,
  DollarSign,
  FileText,
  RefreshCw,
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
import { formatDate, formatDateTime, formatDateWithWeekday } from '../../utils/date';

const DAY_FULL: Record<number, string> = {
  0: 'Chủ nhật',
  2: 'Thứ 2',
  3: 'Thứ 3',
  4: 'Thứ 4',
  5: 'Thứ 5',
  6: 'Thứ 6',
  7: 'Thứ 7',
  8: 'Chủ nhật',
};

const CLASS_STATUS_META: Record<string, { label: string; cls: string }> = {
  TEACHING: { label: 'Đang học', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  OPEN: { label: 'Đang học', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  DEPOSIT: { label: 'Chờ gia sư cọc', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  TRIAL: { label: 'Đang dạy thử', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  CLOSED: { label: 'Đã kết thúc', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const SESSION_STATUS_META: Record<string, { label: string; cls: string }> = {
  SCHEDULED: { label: 'Sắp học', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  ATTENDED: { label: 'Chờ PH xác nhận', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  CONFIRMED: { label: 'Đã xác nhận', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  DISPUTED: { label: 'Đang khiếu nại', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
};

const formatGradeLabel = (grade?: string | null) => {
  if (!grade) return '';
  const trimmed = String(grade).trim();
  return trimmed.toLowerCase().startsWith('lớp') ? trimmed : `Lớp ${trimmed}`;
};

const getInitials = (name?: string | null) => {
  if (!name) return 'GS';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function ParentClassDetails() {
  const { id } = useParams<{ id: string }>();
  const [classData, setClassData] = useState<any | null>(null);
  const [closeStatus, setCloseStatus] = useState<any | null>(null);
  const [classReviews, setClassReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sessionFilter, setSessionFilter] = useState<'ALL' | 'CONFIRMED' | 'ATTENDED' | 'SCHEDULED'>('ALL');

  // Modal Đánh giá / Khiếu nại
  const [reviewModal, setReviewModal] = useState<{ open: boolean; isComplaint: boolean }>({
    open: false,
    isComplaint: false,
  });
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [expandedHistoryIds, setExpandedHistoryIds] = useState<Record<string, boolean>>({});

  // Modal Hủy lớp / Đổi gia sư
  const [supportModal, setSupportModal] = useState<{
    open: boolean;
    requestType: 'CLOSE_CLASS' | 'REPLACE_TUTOR';
    reason: string;
    submitting: boolean;
  }>({
    open: false,
    requestType: 'CLOSE_CLASS',
    reason: '',
    submitting: false,
  });

  // Modal Rút lại yêu cầu
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [clsRes, closeRes, revRes] = await Promise.allSettled([
        api.get(`/api/v1/classes/${id}`),
        api.get(`/api/v1/finance/class/${id}/close-request-status`),
        api.get('/api/v1/crm/parent/reviews'),
      ]);
      if (clsRes.status === 'fulfilled') {
        setClassData(clsRes.value.data || null);
      } else {
        setClassData(null);
      }
      setCloseStatus(closeRes.status === 'fulfilled' ? closeRes.value.data || null : null);
      if (revRes.status === 'fulfilled' && Array.isArray(revRes.value.data)) {
        setClassReviews(revRes.value.data.filter((r: any) => r.classId === id));
      } else {
        setClassReviews([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const sessionsList = useMemo(
    () => (Array.isArray(classData?.sessions) ? classData.sessions : []),
    [classData],
  );

  const stats = useMemo(() => {
    let confirmed = 0;
    let attended = 0;
    let scheduled = 0;
    sessionsList.forEach((s: any) => {
      if (s.status === 'CONFIRMED') confirmed++;
      else if (s.status === 'ATTENDED') attended++;
      else if (s.status === 'SCHEDULED') scheduled++;
    });
    const fee = Number(classData?.hourlyRate || classData?.tutorWageRate || 0);
    return {
      total: sessionsList.length,
      confirmed,
      attended,
      scheduled,
      taught: confirmed + attended,
      fee,
      confirmedTotalFee: confirmed * fee,
    };
  }, [sessionsList, classData]);

  const filteredSessions = useMemo(() => {
    if (sessionFilter === 'ALL') return sessionsList;
    return sessionsList.filter((s: any) => s.status === sessionFilter);
  }, [sessionsList, sessionFilter]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classData) return;
    if (reviewModal.isComplaint && !reviewComment.trim()) {
      toast.error('Vui lòng nhập nội dung khiếu nại');
      return;
    }
    setReviewSubmitting(true);
    try {
      const res = await api.post('/api/v1/crm/parent/reviews', {
        classId: classData.id,
        rating: reviewModal.isComplaint ? 1 : reviewRating,
        comment: reviewComment.trim() || undefined,
        isComplaint: reviewModal.isComplaint,
      });
      toast.success(res.data?.message || (reviewModal.isComplaint ? 'Đã gửi khiếu nại tới trung tâm!' : 'Đã gửi đánh giá gia sư!'));
      setReviewModal({ open: false, isComplaint: false });
      setReviewRating(5);
      setReviewComment('');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi phản hồi thất bại');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classData) return;
    if (!supportModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do gửi yêu cầu');
      return;
    }
    setSupportModal((prev) => ({ ...prev, submitting: true }));
    try {
      const endpoint =
        supportModal.requestType === 'CLOSE_CLASS'
          ? `/api/v1/finance/class/${classData.id}/request-close`
          : `/api/v1/finance/class/${classData.id}/warranty-claim`;
      const res = await api.post(endpoint, { reason: supportModal.reason.trim() });
      toast.success(
        res.data?.message ||
          (supportModal.requestType === 'CLOSE_CLASS'
            ? 'Đã gửi yêu cầu hủy lớp tới gia sư xác nhận!'
            : 'Đã gửi yêu cầu đổi gia sư tới gia sư & trung tâm!'),
      );
      setSupportModal({ open: false, requestType: 'CLOSE_CLASS', reason: '', submitting: false });
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi yêu cầu thất bại');
      setSupportModal((prev) => ({ ...prev, submitting: false }));
    }
  };

  const handleWithdrawConfirm = async () => {
    if (!classData) return;
    setWithdrawing(true);
    try {
      const res = await api.post(`/api/v1/finance/class/${classData.id}/withdraw-close-request`);
      toast.success(res.data?.message || 'Đã rút lại yêu cầu!');
      setWithdrawOpen(false);
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể rút lại yêu cầu');
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) {
    return (
      <PageTemplate title="Chi Tiết Lớp Học" badge="Phụ Huynh">
        <div className="bg-white rounded-2xl border border-slate-200/80 py-20 text-center text-slate-400 text-xs flex flex-col items-center gap-3">
          <Loader size={26} className="animate-spin text-indigo-600" />
          <span>Đang tải thông tin chi tiết lớp học...</span>
        </div>
      </PageTemplate>
    );
  }

  if (!classData) {
    return (
      <PageTemplate title="Chi Tiết Lớp Học" badge="Phụ Huynh">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
          <BookOpen size={40} className="mx-auto text-slate-300" />
          <h4 className="text-sm font-bold text-slate-800">Không tìm thấy thông tin lớp học</h4>
          <p className="text-xs text-slate-400">Lớp học không tồn tại hoặc bạn không có quyền truy cập.</p>
          <Link
            to="/client/classes"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl"
          >
            <ArrowLeft size={14} /> Quay lại danh sách lớp học
          </Link>
        </div>
      </PageTemplate>
    );
  }

  const isTeaching = classData.status === 'TEACHING' || classData.status === 'OPEN';
  const isClosed = classData.status === 'CLOSED' || classData.status === 'CANCELLED';
  const hasReviewed = classReviews.some((r) => !r.isComplaint);
  const canReview = isTeaching || (isClosed && stats.taught > 0 && !hasReviewed);
  const statusMeta = CLASS_STATUS_META[classData.status] || {
    label: classData.status,
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  const schedules = Array.isArray(classData.classSchedules) ? classData.classSchedules : [];
  const hasPendingClose = Boolean(closeStatus?.hasPending);
  const isReplaceReq = closeStatus?.requestType === 'REPLACE_TUTOR';
  const tutorDec = closeStatus?.claim?.tutorDecision || 'PENDING';
  const req = classData.tutorRequest;
  const student = classData.student;
  const tutor = classData.tutor;

  return (
    <PageTemplate title="Chi Tiết Lớp Học" badge="Phụ Huynh">
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {/* Thanh điều hướng quay lại & hành động ngữ cảnh */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            to="/client/classes"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:text-indigo-600 transition-colors shadow-2xs"
          >
            <ArrowLeft size={14} /> Quay lại danh sách lớp học
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={fetchData}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={13} /> Làm mới
            </button>
            {isTeaching && (
              <Link
                to={`/client/attendance?studentId=${student?.id || ''}&classId=${classData.id}`}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <Calendar size={13} /> Mở thời khóa biểu
              </Link>
            )}
            {canReview && (() => {
              const existingRev = classReviews.find((r) => !r.isComplaint);
              return (
                <button
                  type="button"
                  onClick={() => {
                    setReviewRating(existingRev?.rating || 5);
                    setReviewComment(existingRev?.comment || '');
                    setReviewModal({ open: true, isComplaint: false });
                  }}
                  className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Star size={13} className={existingRev ? 'fill-amber-400 text-amber-500' : ''} />{' '}
                  {existingRev ? 'Cập nhật đánh giá' : 'Đánh giá gia sư'}
                </button>
              );
            })()}
            {isTeaching && !hasPendingClose && (
              <button
                type="button"
                onClick={() =>
                  setSupportModal({ open: true, requestType: 'CLOSE_CLASS', reason: '', submitting: false })
                }
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <AlertTriangle size={13} /> Hủy lớp / Đổi GS
              </button>
            )}
          </div>
        </div>

        {/* Khối Header tổng quan lớp học */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                <BookOpen size={22} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {req?.subject || 'Lớp học'} ({formatGradeLabel(req?.grade || student?.grade) || '—'})
                  </h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusMeta.cls}`}>
                    {statusMeta.label}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1.5">
                  <span>
                    Mã lớp: <strong className="font-mono text-indigo-600">#{classData.id.slice(0, 8)}</strong>
                  </span>
                  <span>
                    Mở lớp: <strong className="text-slate-700">{classData.createdAt ? formatDate(classData.createdAt) : '—'}</strong>
                  </span>
                  <span>
                    Hình thức:{' '}
                    <strong className="text-slate-700">
                      {req?.learningMode === 'ONLINE' ? 'Trực tuyến (Online)' : 'Tại nhà (Offline)'}
                    </strong>
                  </span>
                  {req?.address && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} className="text-slate-400" />
                      <span className="truncate max-w-xs">{req.address}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl px-4 py-2.5 shrink-0 text-left md:text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Học phí thỏa thuận</div>
              <div className="text-lg font-mono font-black text-emerald-700 mt-0.5">
                {stats.fee.toLocaleString('vi-VN')} đ
                <span className="text-xs font-semibold text-emerald-600"> / buổi</span>
              </div>
            </div>
          </div>

          {/* Thông tin kết thúc nếu lớp đã CLOSED */}
          {isClosed && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-800">Lớp học này đã kết thúc.</span>{' '}
                {classData.cancelReason
                  ? `Ghi chú chốt lớp: ${classData.cancelReason}`
                  : 'Toàn bộ lịch sử buổi học và học phí đã được khóa đối soát.'}
              </div>
              {classData.updatedAt && (
                <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                  Cập nhật: {formatDate(classData.updatedAt)}
                </span>
              )}
            </div>
          )}

          {/* Tiến trình xử lý nếu đang có yêu cầu Hủy lớp / Đổi GS */}
          {isTeaching && hasPendingClose && (
            <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-extrabold text-amber-950">
                  <AlertTriangle size={15} className="text-amber-600" />
                  <span>
                    {isReplaceReq ? 'Đang có yêu cầu Đổi gia sư mới' : 'Đang có yêu cầu Hủy / Ngừng lớp học'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      tutorDec === 'AGREED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : tutorDec === 'DISPUTED'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-white text-amber-800 border-amber-300'
                    }`}
                  >
                    {tutorDec === 'AGREED'
                      ? 'GS đã đồng ý • Chờ Admin chốt'
                      : tutorDec === 'DISPUTED'
                        ? 'GS phản đối • Chờ Admin phân xử'
                        : 'Chờ gia sư xác nhận'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setWithdrawOpen(true)}
                  className="px-3 py-1 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-bold cursor-pointer"
                >
                  Rút lại yêu cầu
                </button>
              </div>
              {closeStatus?.claim?.reason && (
                <div className="text-amber-900">
                  <strong>Lý do bạn gửi:</strong> {closeStatus.claim.reason}
                </div>
              )}
              {closeStatus?.claim?.tutorNote && (
                <div className="text-amber-900 italic">
                  <strong>Phản hồi gia sư:</strong> “{closeStatus.claim.tutorNote}”
                </div>
              )}
            </div>
          )}
        </div>

        {/* 4 thẻ KPI tiến độ lớp học */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Tổng số buổi</span>
              <BookOpen size={15} className="text-indigo-500" />
            </div>
            <div className="text-xl font-black text-slate-800 mt-1.5">{stats.total} buổi</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {schedules.length > 0 ? `${schedules.length} buổi cố định / tuần` : 'Chưa xếp lịch cố định'}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Đã xác nhận</span>
              <CheckCircle2 size={15} className="text-emerald-500" />
            </div>
            <div className="text-xl font-black text-emerald-700 mt-1.5">{stats.confirmed} buổi</div>
            <div className="text-[11px] font-mono font-semibold text-emerald-600 mt-0.5">
              {stats.confirmedTotalFee.toLocaleString('vi-VN')} đ
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Chờ PH duyệt</span>
              <Clock size={15} className="text-amber-500" />
            </div>
            <div className="text-xl font-black text-amber-700 mt-1.5">{stats.attended} buổi</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Gia sư đã điểm danh</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Buổi sắp tới</span>
              <DollarSign size={15} className="text-sky-500" />
            </div>
            <div className="text-xl font-black text-sky-700 mt-1.5">{stats.scheduled} buổi</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {isClosed ? 'Đã hủy lịch tương lai' : 'Theo thời khóa biểu'}
            </div>
          </div>
        </div>

        {/* Bố cục 2 cột chi tiết: Trái (Học sinh + Gia sư + Lịch cố định) | Phải (Nhật ký buổi học + Đánh giá) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* CỘT TRÁI (5/12) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Thông tin Học sinh */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <User size={14} className="text-indigo-500" /> Thông Tin Học Sinh
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Họ và tên</span>
                  <span className="font-bold text-slate-800">{student?.fullName || '—'}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Khối lớp</span>
                  <span className="font-semibold text-slate-700">{formatGradeLabel(student?.grade || req?.grade) || '—'}</span>
                </div>
                {student?.school && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Trường học</span>
                    <span className="font-semibold text-slate-700 text-right">{student.school}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Thông tin Gia sư phụ trách */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-3.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <GraduationCap size={14} className="text-indigo-500" /> Gia Sư Phụ Trách
              </h3>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                  {getInitials(tutor?.fullName)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-sm text-slate-900 truncate">{tutor?.fullName || 'Chưa rõ'}</div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    {tutor?.ratingAvg && (
                      <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                        <Star size={12} fill="#d97706" /> {Number(tutor.ratingAvg).toFixed(1)}
                      </span>
                    )}
                    {tutor?.qualification && <span className="truncate">• {tutor.qualification}</span>}
                  </div>
                </div>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                {tutor?.user?.phone && (
                  <a
                    href={`tel:${tutor.user.phone}`}
                    className="flex items-center justify-between gap-2 text-slate-600 hover:text-indigo-600"
                  >
                    <span className="inline-flex items-center gap-1.5 text-slate-400">
                      <Phone size={12} /> Điện thoại
                    </span>
                    <span className="font-mono font-bold">{tutor.user.phone}</span>
                  </a>
                )}
                {tutor?.user?.email && (
                  <div className="flex items-center justify-between gap-2 text-slate-600">
                    <span className="inline-flex items-center gap-1.5 text-slate-400">
                      <Mail size={12} /> Email
                    </span>
                    <span className="truncate">{tutor.user.email}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Lịch học cố định trong tuần */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <Calendar size={14} className="text-indigo-500" /> Lịch Học Cố Định Hàng Tuần
              </h3>
              {schedules.length === 0 ? (
                <p className="text-xs text-slate-400">Chưa thiết lập khung giờ học cố định.</p>
              ) : (
                <div className="space-y-2">
                  {schedules.map((s: any, idx: number) => (
                    <div
                      key={s.id || idx}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-50/60 border border-indigo-100 text-xs"
                    >
                      <span className="font-bold text-indigo-900">
                        {DAY_FULL[s.dayOfWeek] || `Thứ ${s.dayOfWeek}`}
                      </span>
                      <span className="font-mono font-bold text-indigo-700">
                        {s.slotStart} – {s.slotEnd}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* CỘT PHẢI (7/12): NHẬT KÝ BUỔI HỌC & ĐÁNH GIÁ */}
          <div className="lg:col-span-7 space-y-5">
            {/* Nhật ký buổi học */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <FileText size={15} className="text-indigo-500" />
                    Nhật Ký &amp; Danh Sách Buổi Học ({sessionsList.length})
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Toàn bộ lịch sử điểm danh, nội dung bài dạy và nhận xét từng buổi của gia sư
                  </p>
                </div>
                {sessionsList.length > 0 && (
                  <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[11px] font-bold self-start sm:self-center">
                    {[
                      { k: 'ALL', l: 'Tất cả' },
                      { k: 'CONFIRMED', l: 'Đã XN' },
                      { k: 'ATTENDED', l: 'Chờ duyệt' },
                      { k: 'SCHEDULED', l: 'Sắp học' },
                    ].map((t) => (
                      <button
                        key={t.k}
                        type="button"
                        onClick={() => setSessionFilter(t.k as any)}
                        className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                          sessionFilter === t.k ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        {t.l}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {filteredSessions.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl space-y-1.5">
                  <Calendar size={28} className="mx-auto text-slate-300" />
                  <p className="text-xs font-semibold text-slate-600">
                    {sessionsList.length === 0
                      ? 'Chưa có buổi học nào được ghi nhận'
                      : 'Không có buổi học nào ở trạng thái này'}
                  </p>
                  {isClosed && sessionsList.length === 0 && (
                    <p className="text-[11px] text-slate-400">
                      Lớp đã kết thúc trước khi diễn ra buổi học chính thức đầu tiên.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {filteredSessions.map((s: any, idx: number) => {
                    const sMeta = SESSION_STATUS_META[s.status] || {
                      label: s.status,
                      cls: 'bg-slate-100 text-slate-600 border-slate-200',
                    };
                    const timeStr = s.scheduledTime
                      ? new Date(s.scheduledTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
                      : '';
                    return (
                      <div
                        key={s.id}
                        className="p-3.5 rounded-xl border border-slate-200/90 bg-slate-50/40 hover:bg-white transition-colors space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-bold text-slate-800">
                            Buổi #{filteredSessions.length - idx} •{' '}
                            {s.scheduledTime ? formatDateWithWeekday(s.scheduledTime) : '—'}
                            {timeStr ? ` (${timeStr})` : ''}
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${sMeta.cls}`}>
                            {sMeta.label}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 leading-relaxed">
                          {s.lessonSummary || s.tutorNotes || (
                            <span className="text-slate-400 italic">Chưa có ghi chú nội dung bài học</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Đánh giá / Phản hồi đã gửi cho lớp này */}
            {classReviews.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2 pb-2.5 border-b border-slate-100">
                  <Star size={14} className="text-amber-500" /> Đánh Giá &amp; Phản Hồi Đã Gửi ({classReviews.length})
                </h3>
                <div className="space-y-2.5">
                  {classReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                        rev.isComplaint ? 'bg-rose-50/50 border-rose-200' : 'bg-slate-50/70 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {rev.isComplaint ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                              Khiếu nại
                            </span>
                          ) : (
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <Star
                                  key={n}
                                  size={12}
                                  className={n <= Number(rev.rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {rev.createdAt ? formatDate(rev.createdAt) : ''}
                        </span>
                      </div>
                      {rev.comment && <p className="text-slate-700 leading-relaxed">{rev.comment}</p>}
                      {rev.adminResponse && (
                        <div className="mt-2 p-3 rounded-xl bg-indigo-50/70 border border-indigo-200/80 space-y-0.5">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                            Phản hồi từ Trung tâm
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                            {rev.adminResponse}
                          </p>
                        </div>
                      )}
                      {rev.isComplaint && rev.complaintResolution && (
                        <div className="mt-2 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-0.5">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            Kết quả xử lý khiếu nại
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                            {rev.complaintResolution}
                          </p>
                        </div>
                      )}
                      {Array.isArray(rev.editHistory) && rev.editHistory.length > 0 && (
                        <div className="pt-2 mt-2 border-t border-slate-200/70">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedHistoryIds((prev) => ({ ...prev, [rev.id]: !prev[rev.id] }))
                            }
                            className="text-[11px] font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Clock size={11} />
                            {expandedHistoryIds[rev.id]
                              ? 'Ẩn lịch sử chỉnh sửa'
                              : `Xem lịch sử chỉnh sửa (${rev.editHistory.length} lần trước đó)`}
                          </button>
                          {expandedHistoryIds[rev.id] && (
                            <div className="mt-2 space-y-2">
                              {rev.editHistory.map((h: any, idx: number) => (
                                <div
                                  key={idx}
                                  className="p-2.5 rounded-lg bg-white border border-slate-200/80 space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-0.5">
                                      {[1, 2, 3, 4, 5].map((n) => (
                                        <Star
                                          key={n}
                                          size={10}
                                          className={n <= Number(h.rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
                                        />
                                      ))}
                                      <span className="ml-1 font-mono font-bold text-slate-600 text-[10px]">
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
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL ĐÁNH GIÁ / KHIẾU NẠI */}
      {reviewModal.open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !reviewSubmitting && setReviewModal({ open: false, isComplaint: false })}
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
                    {req?.subject} • GS. {tutor?.fullName}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={reviewSubmitting}
                  onClick={() => setReviewModal({ open: false, isComplaint: false })}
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
                    onClick={() => setReviewModal({ open: false, isComplaint: false })}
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

      {/* MODAL HỦY LỚP / ĐỔI GIA SƯ */}
      {supportModal.open &&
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
                    {req?.subject} — Bé {student?.fullName} • GS. {tutor?.fullName}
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

      {/* MODAL RÚT LẠI YÊU CẦU */}
      {withdrawOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !withdrawing && setWithdrawOpen(false)}
          >
            <div
              className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-100 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <h4 className="text-base font-extrabold text-slate-800">Rút lại yêu cầu?</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Bạn muốn rút lại yêu cầu hủy lớp / đổi gia sư cho môn <strong>{req?.subject}</strong> (Bé {student?.fullName}) để tiếp tục lớp học bình thường?
              </p>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={withdrawing}
                  onClick={() => setWithdrawOpen(false)}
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
