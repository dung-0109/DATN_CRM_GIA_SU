import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link } from 'react-router-dom';
import {
  BookOpen,
  User,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  Clock,
  Sparkles,
  DollarSign,
  Phone,
  ShieldCheck,
  Loader,
  X,
  MessageSquare,
  AlertCircle,
  RefreshCw,
  MapPin,
  FileText,
  Star,
  Upload,
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import SecureImage from '../../components/SecureImage';
import { calculateDepositAmount } from '../../utils/deposit';
import {
  buildVietQrUrl,
  type DepositBankConfig,
} from '../../utils/vietqr';
import toast from 'react-hot-toast';
import { formatDate, formatDateWithWeekday } from '../../utils/date';
import { VN_DAY_LABELS as DAY_FULL } from '../../constants/weekdays';
import { formatGradeLabel } from '../../constants/grades';
import { CLASS_STATUS_META, SESSION_STATUS_META } from '../../constants/statusMeta';

const getInitials = (name?: string) => {
  if (!name) return 'PH';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase() || 'PH';
};

export default function TutorClassDetails() {
  const { id } = useParams<{ id: string }>();
  const [classData, setClassData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sessionFilter, setSessionFilter] = useState<'ALL' | 'CONFIRMED' | 'ATTENDED' | 'SCHEDULED'>('ALL');
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositReceiptUrl, setDepositReceiptUrl] = useState('');
  const [uploadingDepositBill, setUploadingDepositBill] = useState(false);
  const [submittingDeposit, setSubmittingDeposit] = useState(false);
  const [closeStatus, setCloseStatus] = useState<any>(null);
  const [depositBankConfig, setDepositBankConfig] = useState<DepositBankConfig | null>(null);
  const [bankConfigError, setBankConfigError] = useState(false);
  const [tutorCloseModal, setTutorCloseModal] = useState<{ open: boolean; agree: boolean; note: string }>({
    open: false,
    agree: true,
    note: '',
  });
  const [submittingTutorClose, setSubmittingTutorClose] = useState(false);

  const fetchClassDetails = async () => {
    setLoading(true);
    setBankConfigError(false);
    try {
      const [res, closeRes, bankCfgRes] = await Promise.all([
        api.get(`/api/v1/classes/${id}`),
        api.get(`/api/v1/finance/class/${id}/close-request-status`).catch(() => ({ data: null })),
        api.get('/api/v1/crm/deposit-bank-config').catch(() => null),
      ]);
      setClassData(res.data);
      setCloseStatus(closeRes.data || null);
      if (bankCfgRes?.data?.accountNumber) {
        setDepositBankConfig(bankCfgRes.data);
        setBankConfigError(false);
      } else {
        setDepositBankConfig(null);
        setBankConfigError(true);
      }
    } catch (err) {
      console.error('Lỗi khi tải thông tin chi tiết lớp', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchClassDetails();
  }, [id]);

  const sessionsList: any[] = useMemo(() => {
    const raw = Array.isArray(classData?.sessions) ? classData.sessions : [];
    return [...raw].sort(
      (a, b) =>
        new Date(b.scheduledTime || b.createdAt || 0).getTime() -
        new Date(a.scheduledTime || a.createdAt || 0).getTime(),
    );
  }, [classData]);

  const stats = useMemo(() => {
    let confirmed = 0;
    let attended = 0;
    let scheduled = 0;
    sessionsList.forEach((s: any) => {
      if (s.status === 'CONFIRMED') confirmed++;
      else if (s.status === 'ATTENDED') attended++;
      else if (s.status === 'SCHEDULED') scheduled++;
    });
    const fee = Number(classData?.tutorWageRate || classData?.hourlyRate || classData?.tutorRequest?.budgetPerSession || 0);
    return {
      total: sessionsList.length,
      confirmed,
      attended,
      scheduled,
      fee,
      confirmedTotalFee: confirmed * fee,
    };
  }, [sessionsList, classData]);

  const filteredSessions = useMemo(() => {
    if (sessionFilter === 'ALL') return sessionsList;
    return sessionsList.filter((s: any) => s.status === sessionFilter);
  }, [sessionsList, sessionFilter]);

  const handleUploadDepositBill = async (file: File) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Chỉ chấp nhận ảnh biên lai JPG, PNG hoặc WEBP');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Dung lượng ảnh biên lai tối đa 5MB');
      return;
    }
    setUploadingDepositBill(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/api/v1/uploads/deposit-receipt', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDepositReceiptUrl(res.data.url);
      toast.success('Đã tải ảnh biên lai nộp cọc!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Tải ảnh biên lai thất bại');
    } finally {
      setUploadingDepositBill(false);
    }
  };

  const handleDepositSubmit = async () => {
    if (!classData || submittingDeposit || uploadingDepositBill) return;
    if (!depositReceiptUrl) {
      toast.error('Vui lòng tải lên ảnh biên lai chuyển khoản trước khi gửi xác nhận.');
      return;
    }
    setSubmittingDeposit(true);
    try {
      const reqObj = classData.tutorRequest;
      if (!reqObj?.id) {
        toast.error('Không tìm thấy yêu cầu ghép lớp tương ứng để nộp cọc.');
        return;
      }
      const res = await api.post(`/api/v1/tutor-requests/${reqObj.id}/accept-deposit`, {
        receiptUrl: depositReceiptUrl,
      });
      toast.success(res.data?.message || 'Đã gửi biên lai nộp cọc! Chờ trung tâm đối soát.');
      setShowDepositModal(false);
      setDepositReceiptUrl('');
      await fetchClassDetails();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi xử lý nộp cọc');
    } finally {
      setSubmittingDeposit(false);
    }
  };

  if (loading) {
    return (
      <PageTemplate title="Chi Tiết Lớp Giảng Dạy" badge="Gia Sư">
        <div className="bg-white rounded-2xl border border-slate-200/80 py-20 text-center text-slate-400 text-xs flex flex-col items-center gap-3">
          <Loader size={26} className="animate-spin text-indigo-600" />
          <span>Đang tải chi tiết lớp học...</span>
        </div>
      </PageTemplate>
    );
  }

  if (!classData) {
    return (
      <PageTemplate title="Chi Tiết Lớp Giảng Dạy" badge="Gia Sư">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
          <BookOpen size={40} className="mx-auto text-slate-300" />
          <h4 className="text-sm font-bold text-slate-800">Không tìm thấy thông tin lớp học</h4>
          <p className="text-xs text-slate-400">Lớp học không tồn tại hoặc bạn không có quyền truy cập.</p>
          <Link
            to="/tutor/classes"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl"
          >
            <ArrowLeft size={14} /> Quay lại danh sách lớp dạy
          </Link>
        </div>
      </PageTemplate>
    );
  }

  const req = classData.tutorRequest;
  const student = classData.student;
  const parent = classData.parent;
  const parentPhone = parent?.user?.phone;
  const schedules = Array.isArray(classData.classSchedules) ? classData.classSchedules : [];
  const isTeaching = classData.status === 'TEACHING' || classData.status === 'OPEN';
  const isClosed = classData.status === 'CLOSED' || classData.status === 'CANCELLED';
  const statusMeta = CLASS_STATUS_META[classData.status] || {
    label: classData.status,
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  const depositAmount = Number(
    req?.depositAmount || calculateDepositAmount(req?.budgetPerSession, req?.sessionsPerWeek || 2),
  );
  const qrTransferContent = `COC ${(req?.id || classData.id).slice(0, 8).toUpperCase()}`;
  const vietQrUrl = depositBankConfig
    ? buildVietQrUrl({
        bankCode: depositBankConfig.bankCode,
        bankName: depositBankConfig.bankName,
        accountNumber: depositBankConfig.accountNumber,
        accountHolder: depositBankConfig.accountHolder,
        amount: depositAmount,
        addInfo: qrTransferContent,
      })
    : null;

  return (
    <PageTemplate title="Chi Tiết Lớp Giảng Dạy" badge="Gia Sư">
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {/* Thanh điều hướng quay lại & hành động nhanh */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            to="/tutor/classes"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:text-indigo-600 transition-colors shadow-2xs"
          >
            <ArrowLeft size={14} /> Quay lại danh sách lớp dạy
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={fetchClassDetails}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={13} /> Làm mới
            </button>
            {isTeaching && (
              <Link
                to={`/tutor/attendance?classId=${classData.id}`}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <Calendar size={13} /> Mở lịch dạy &amp; Điểm danh
              </Link>
            )}
            {classData.status === 'DEPOSIT' && (
              <button
                type="button"
                onClick={() => setShowDepositModal(true)}
                className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <DollarSign size={13} /> Nộp cọc ({depositAmount.toLocaleString('vi-VN')} đ)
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
                    Mở lớp:{' '}
                    <strong className="text-slate-700">
                      {classData.createdAt ? formatDate(classData.createdAt) : '—'}
                    </strong>
                  </span>
                  <span>
                    Hình thức:{' '}
                    <strong className="text-slate-700">
                      {req?.learningMode === 'ONLINE' ? 'Trực tuyến (Online)' : 'Tại nhà (Offline)'}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} className="text-slate-400" />
                    <span className="truncate max-w-xs">
                      {classData.status === 'DEPOSIT'
                        ? `Khu vực: ${req?.district || parent?.district || 'Hà Nội'} (Mở địa chỉ chi tiết sau khi nộp cọc)`
                        : req?.address || parent?.address || 'Theo địa chỉ phụ huynh'}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl px-4 py-2.5 shrink-0 text-left md:text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Thù lao mỗi buổi
              </div>
              <div className="text-lg font-mono font-black text-emerald-700 mt-0.5">
                {stats.fee.toLocaleString('vi-VN')} đ
                <span className="text-xs font-semibold text-emerald-600"> / buổi</span>
              </div>
            </div>
          </div>

          {/* Banner trạng thái DEPOSIT / TRIAL / CLOSED */}
          {classData.status === 'DEPOSIT' && (
            <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="font-extrabold text-amber-900 flex items-center gap-1.5">
                  <Sparkles size={15} className="text-amber-600" />
                  Phụ huynh đã chọn bạn dạy thử — Chờ nộp cọc {depositAmount.toLocaleString('vi-VN')} đ
                </div>
                <p className="text-amber-800/90 leading-relaxed">
                  Hoàn tất nộp cọc để mở khóa SĐT và địa chỉ chi tiết của phụ huynh.
                  {classData.cancelReason ? ` Lịch dạy thử: ${classData.cancelReason}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDepositModal(true)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shrink-0 cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
              >
                <DollarSign size={14} /> Quét VietQR Nộp Cọc
              </button>
            </div>
          )}

          {classData.status === 'TRIAL' && (
            <div className="p-3.5 rounded-xl bg-sky-50/80 border border-sky-200 text-xs text-sky-900">
              <span className="font-bold">Giai đoạn Dạy thử — Đã mở khóa liên hệ phụ huynh.</span>{' '}
              Vui lòng chủ động liên hệ phụ huynh trước 24h để xác nhận tài liệu chuẩn bị cho buổi dạy thử.
              {classData.cancelReason ? ` (${classData.cancelReason})` : ''}
            </div>
          )}

          {isClosed && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-800">Lớp học này đã kết thúc.</span>{' '}
                {classData.cancelReason
                  ? `Ghi chú chốt lớp: ${classData.cancelReason}`
                  : 'Toàn bộ lịch sử buổi dạy và thù lao đã được khóa đối soát.'}
              </div>
              {classData.updatedAt && (
                <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                  Cập nhật: {formatDate(classData.updatedAt)}
                </span>
              )}
            </div>
          )}

          {/* Banner Xác nhận Hủy lớp / Đổi gia sư từ Phụ huynh */}
          {closeStatus?.hasPending && (() => {
            const isReplace = closeStatus.requestType === 'REPLACE_TUTOR';
            const reqTitle = isReplace ? 'Phụ huynh gửi yêu cầu đổi gia sư mới' : 'Phụ huynh gửi yêu cầu hủy lớp';
            const agreeLabel = isReplace ? 'Đồng ý bàn giao lớp' : 'Đồng ý hủy lớp';
            const agreedStatus = isReplace
              ? 'Bạn đã đồng ý — Chờ Admin chốt đổi GS'
              : 'Bạn đã đồng ý — Chờ Admin đóng lớp';
            return (
              <div
                className={`p-4 rounded-xl border space-y-3 text-xs ${
                  closeStatus.claim?.tutorDecision === 'AGREED'
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : closeStatus.claim?.tutorDecision === 'DISPUTED'
                      ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-extrabold text-sm flex items-center gap-1.5">
                    <AlertCircle size={16} />
                    {reqTitle}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      closeStatus.claim?.tutorDecision === 'AGREED'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : closeStatus.claim?.tutorDecision === 'DISPUTED'
                          ? 'bg-rose-100 text-rose-800 border-rose-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}
                  >
                    {closeStatus.claim?.tutorDecision === 'AGREED'
                      ? agreedStatus
                      : closeStatus.claim?.tutorDecision === 'DISPUTED'
                        ? 'Bạn đã phản đối — Chờ Admin xử lý'
                        : 'Chờ bạn xác nhận đối soát'}
                  </span>
                </div>

                <p className="leading-relaxed">
                  <strong>Lý do phụ huynh:</strong> {closeStatus.claim?.reason}
                </p>

                {closeStatus.reconciliation && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="bg-white/80 rounded-xl p-2 border border-black/5">
                      <div className="text-[10px] text-slate-500">Buổi đã xác nhận</div>
                      <div className="font-extrabold text-slate-800">{closeStatus.reconciliation.confirmedCount} buổi</div>
                    </div>
                    <div className="bg-white/80 rounded-xl p-2 border border-black/5">
                      <div className="text-[10px] text-slate-500">Chờ PH duyệt</div>
                      <div className="font-extrabold text-amber-700">{closeStatus.reconciliation.attendedCount} buổi</div>
                    </div>
                    <div className="bg-white/80 rounded-xl p-2 border border-black/5">
                      <div className="text-[10px] text-slate-500">Buổi sắp tới sẽ hủy</div>
                      <div className="font-extrabold text-rose-700">{closeStatus.reconciliation.scheduledFutureCount} buổi</div>
                    </div>
                    <div className="bg-white/80 rounded-xl p-2 border border-black/5">
                      <div className="text-[10px] text-slate-500">Học phí đã xác nhận</div>
                      <div className="font-extrabold text-emerald-700">
                        {Number(closeStatus.reconciliation.estimatedConfirmedFee || 0).toLocaleString('vi-VN')} đ
                      </div>
                    </div>
                  </div>
                )}

                {closeStatus.claim?.tutorDecision === 'PENDING' ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setTutorCloseModal({ open: true, agree: true, note: '' })}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={14} /> {agreeLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTutorCloseModal({ open: true, agree: false, note: '' })}
                      className="px-3.5 py-2 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <AlertCircle size={14} /> Phản đối / Báo Admin
                    </button>
                  </div>
                ) : (
                  closeStatus.claim?.tutorNote && (
                    <p className="italic opacity-90">
                      <strong>Phản hồi của bạn:</strong> “{closeStatus.claim.tutorNote}”
                    </p>
                  )
                )}
              </div>
            );
          })()}
        </div>

        {/* 4 thẻ KPI tiến độ lớp dạy */}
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
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">PH đã xác nhận</span>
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
            <div className="text-[11px] text-slate-400 mt-0.5">Bạn đã điểm danh</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Buổi sắp tới</span>
              <Calendar size={15} className="text-sky-500" />
            </div>
            <div className="text-xl font-black text-sky-700 mt-1.5">{stats.scheduled} buổi</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {isClosed ? 'Đã hủy lịch tương lai' : 'Theo thời khóa biểu'}
            </div>
          </div>
        </div>

        {/* Bố cục 2 cột cân đối: Trái (5/12) Thông tin HS + Liên hệ PH + Lịch cố định | Phải (7/12) Nhật ký buổi dạy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* CỘT TRÁI (5/12) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Thông tin Học sinh & Mục tiêu */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-3.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <User size={14} className="text-indigo-500" /> Học Sinh &amp; Mục Tiêu Học Tập
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Họ và tên</span>
                  <span className="font-bold text-slate-800">{student?.fullName || '—'}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Khối lớp</span>
                  <span className="font-semibold text-slate-700">
                    {formatGradeLabel(student?.grade || req?.grade) || '—'}
                  </span>
                </div>
                {student?.school && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Trường học</span>
                    <span className="font-semibold text-slate-700 text-right">{student.school}</span>
                  </div>
                )}
                {student?.personalityTraits && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Tính cách</span>
                    <span className="font-medium text-slate-700 text-right">{student.personalityTraits}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 pt-2 border-t border-slate-100 text-xs">
                <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block mb-0.5">
                    Học lực hiện tại
                  </span>
                  <p className="text-slate-700 leading-relaxed">
                    {student?.academicLevel || 'Chưa đánh giá chi tiết'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/70">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block mb-0.5">
                    Mục tiêu mong muốn
                  </span>
                  <p className="text-slate-700 leading-relaxed">
                    {student?.targetGoal || req?.studentNeeds || 'Củng cố kiến thức căn bản & cải thiện điểm số'}
                  </p>
                </div>
              </div>
            </div>

            {/* Liên hệ Phụ huynh */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-3.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <Phone size={14} className="text-indigo-500" /> Liên Hệ Phụ Huynh
              </h3>

              {classData.status === 'DEPOSIT' ? (
                <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-2.5">
                  <div className="text-amber-800 font-bold flex items-center gap-1.5">
                    <AlertCircle size={15} /> Số điện thoại đang được bảo mật
                  </div>
                  <p className="text-[11px] text-amber-900/80 leading-relaxed">
                    Hoàn tất nộp cọc {depositAmount.toLocaleString('vi-VN')} đ để mở khóa SĐT và địa chỉ liên hệ trực tiếp với phụ huynh.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowDepositModal(true)}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                  >
                    Nộp cọc ngay
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {getInitials(parent?.fullName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-extrabold text-sm text-slate-900 truncate">
                        {parent?.fullName || 'Phụ huynh'}
                      </div>
                      <div className="text-xs font-mono font-bold text-indigo-600 mt-0.5">
                        {parentPhone || 'Chưa cập nhật SĐT'}
                      </div>
                    </div>
                  </div>
                  {parentPhone && (
                    <div className="flex gap-2 pt-1">
                      <a
                        href={`tel:${parentPhone}`}
                        className="flex-1 py-2 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200/80 font-bold text-xs rounded-xl transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <Phone size={13} /> Gọi điện
                      </a>
                      <a
                        href={`https://zalo.me/${parentPhone}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 py-2 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200/80 font-bold text-xs rounded-xl transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare size={13} /> Nhắn Zalo
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Lịch học cố định trong tuần */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <Calendar size={14} className="text-indigo-500" /> Lịch Dạy Cố Định Hàng Tuần
              </h3>
              {schedules.length > 0 ? (
                <div className="space-y-2">
                  {schedules.map((sched: any, idx: number) => (
                    <div
                      key={sched.id || idx}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-50/60 border border-indigo-100 text-xs"
                    >
                      <span className="font-bold text-indigo-900">
                        {DAY_FULL[sched.dayOfWeek] || `Thứ ${sched.dayOfWeek}`}
                      </span>
                      <span className="font-mono font-bold text-indigo-700">
                        {sched.slotStart} – {sched.slotEnd}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 leading-relaxed">
                  {req?.scheduleNotes || 'Chưa thiết lập khung giờ cố định (theo thỏa thuận với phụ huynh).'}
                </p>
              )}
            </div>
          </div>

          {/* CỘT PHẢI (7/12): NHẬT KÝ & DANH SÁCH BUỔI DẠY */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <FileText size={15} className="text-indigo-500" />
                    Nhật Ký &amp; Danh Sách Buổi Dạy ({sessionsList.length})
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Lịch sử điểm danh, nội dung bài giảng và phản hồi từ phụ huynh từng buổi
                  </p>
                </div>

                {sessionsList.length > 0 && (
                  <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[11px] font-bold self-start sm:self-center">
                    {[
                      { k: 'ALL', l: 'Tất cả' },
                      { k: 'CONFIRMED', l: 'Đã XN' },
                      { k: 'ATTENDED', l: 'Chờ duyệt' },
                      { k: 'SCHEDULED', l: 'Sắp dạy' },
                    ].map((t) => (
                      <button
                        key={t.k}
                        type="button"
                        onClick={() => setSessionFilter(t.k as any)}
                        className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                          sessionFilter === t.k
                            ? 'bg-white text-indigo-700 shadow-2xs'
                            : 'text-slate-500 hover:text-slate-700'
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
                      ? 'Chưa có buổi học nào được lên lịch'
                      : 'Không có buổi học nào ở trạng thái này'}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
                  {filteredSessions.map((sess: any, idx: number) => {
                    const sDate = sess.scheduledTime ? new Date(sess.scheduledTime) : null;
                    const dateStr = sDate ? formatDateWithWeekday(sDate) : '—';
                    const timeStr = sDate
                      ? sDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
                      : '';
                    const meta = SESSION_STATUS_META[sess.status] || {
                      label: sess.status,
                      cls: 'bg-slate-100 text-slate-600 border-slate-200',
                    };
                    const isMakeup = Boolean(
                      sess.isMakeup || sess.tutorNotes?.includes('Dạy bù'),
                    );

                    return (
                      <div
                        key={sess.id || idx}
                        className="p-3.5 rounded-xl bg-slate-50/70 hover:bg-slate-50 border border-slate-200/70 space-y-2 transition-colors text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-800">
                              {dateStr}
                              {timeStr ? ` • ${timeStr}` : ''}
                            </span>
                            {isMakeup && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                Dạy bù
                              </span>
                            )}
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.cls}`}>
                            {meta.label}
                          </span>
                        </div>

                        {sess.tutorNotes ? (
                          <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                            {sess.tutorNotes}
                          </p>
                        ) : (
                          <p className="text-slate-400 italic text-[11px]">
                            Chưa có ghi chú nội dung bài dạy.
                          </p>
                        )}

                        {(sess.parentRating || sess.parentFeedback) && (
                          <div className="pt-1.5 border-t border-slate-200/70 flex flex-wrap items-center gap-2 text-[11px] text-emerald-700">
                            {sess.parentRating && (
                              <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                                <Star size={11} className="fill-amber-400 text-amber-400" />
                                {sess.parentRating}/5
                              </span>
                            )}
                            {sess.parentFeedback && <span>“{sess.parentFeedback}”</span>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Quét Mã VietQR Nộp Cọc */}
      {showDepositModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm font-sans"
            onClick={() => !submittingDeposit && setShowDepositModal(false)}
          >
            <div
              className="bg-white rounded-2xl max-w-md w-full p-6 text-left shadow-2xl relative space-y-4 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                disabled={submittingDeposit || uploadingDepositBill}
                onClick={() => {
                  setShowDepositModal(false);
                  setDepositReceiptUrl('');
                }}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer disabled:opacity-50"
              >
                <X size={18} />
              </button>

              <div className="text-center pb-2 border-b border-slate-100">
                <span className="text-[11px] font-extrabold uppercase text-amber-600 tracking-wider block mb-1">
                  Thanh Toán Tiền Cọc Nhận Lớp (40% học phí tháng đầu)
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {depositAmount.toLocaleString('vi-VN')} VNĐ
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Lớp: {req?.subject} - Bé {student?.fullName}
                </p>
              </div>

              {!depositBankConfig || bankConfigError ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-2 text-center">
                  <p className="font-bold">Không tải được thông tin tài khoản nhận cọc của trung tâm.</p>
                  <p className="text-[11px]">Vui lòng tải lại trước khi chuyển khoản để tránh chuyển nhầm tài khoản.</p>
                  <button
                    type="button"
                    onClick={fetchClassDetails}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] cursor-pointer"
                  >
                    Tải lại thông tin ngân hàng
                  </button>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center text-center space-y-3">
                  {vietQrUrl ? (
                    <img
                      src={vietQrUrl}
                      alt="Mã VietQR nộp cọc"
                      className="w-48 h-48 object-contain rounded-xl shadow-sm border border-slate-100 bg-white p-2"
                    />
                  ) : (
                    <div className="w-full p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                      Không tạo được mã QR tự động cho ngân hàng này. Vui lòng chuyển khoản thủ công theo đúng STK bên dưới.
                    </div>
                  )}
                  <div className="space-y-1 text-xs w-full">
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-400">Ngân hàng:</span>
                      <strong className="text-slate-800">{depositBankConfig.bankName}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-400">Số tài khoản:</span>
                      <strong className="text-indigo-600 font-mono font-bold">{depositBankConfig.accountNumber}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-400">Chủ tài khoản:</span>
                      <strong className="text-slate-800 uppercase">{depositBankConfig.accountHolder}</strong>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-400">Nội dung CK:</span>
                      <strong className="text-amber-600 font-mono font-bold">{qrTransferContent}</strong>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2 text-xs">
                <div className="font-bold text-slate-700 flex items-center justify-between">
                  <span>Ảnh bill chuyển khoản <span className="text-rose-500">*</span></span>
                  <span className="text-[10px] font-normal text-slate-400">JPG / PNG / WEBP ≤ 5MB</span>
                </div>
                {depositReceiptUrl ? (
                  <div className="relative rounded-xl border border-emerald-200 bg-emerald-50/40 p-2 flex items-center gap-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0">
                      <SecureImage src={depositReceiptUrl} alt="Bill nộp cọc" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 text-[11px]">
                      <div className="font-bold text-emerald-700">Đã tải ảnh bill lên</div>
                      <label className="text-indigo-600 hover:underline font-semibold cursor-pointer inline-block mt-1">
                        Đổi ảnh khác
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleUploadDepositBill(e.target.files[0]);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDepositReceiptUrl('')}
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 cursor-pointer"
                      title="Xóa ảnh bill"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="w-full py-3.5 px-3 rounded-xl border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50 hover:bg-indigo-50/30 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors">
                    {uploadingDepositBill ? (
                      <>
                        <Loader size={18} className="animate-spin text-indigo-600" />
                        <span className="text-[11px] font-semibold text-indigo-600">Đang tải ảnh bill...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={18} className="text-indigo-500" />
                        <span className="text-[11px] font-bold text-slate-700">Bấm để tải ảnh biên lai chuyển khoản</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingDepositBill}
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleUploadDepositBill(e.target.files[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                )}
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck size={15} /> Chính Sách Cọc &amp; Bảo Chứng Minh Bạch:
                </div>
                <p className="text-[11px] text-emerald-900/80 leading-relaxed">
                  Tiền cọc bằng 40% học phí tháng đầu (4 tuần) được giữ bảo chứng tại trung tâm trong giai đoạn dạy thử. Khi mở lớp chính thức, khoản này chuyển thành phí môi giới 1 lần; nếu dạy thử không đạt không do lỗi gia sư, trung tâm hoàn cọc 100%.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={submittingDeposit || uploadingDepositBill}
                  onClick={() => {
                    setShowDepositModal(false);
                    setDepositReceiptUrl('');
                  }}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 font-bold text-xs rounded-xl cursor-pointer transition-all"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={handleDepositSubmit}
                  disabled={submittingDeposit || uploadingDepositBill || !depositReceiptUrl || !depositBankConfig}
                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  {submittingDeposit ? (
                    <Loader size={14} className="animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 size={15} /> Gửi bill xác nhận cọc
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Modal Gia sư xác nhận / phản đối yêu cầu hủy lớp */}
      {tutorCloseModal.open &&
        createPortal(
          <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100 text-left font-sans">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-base font-bold text-slate-800">
                  {tutorCloseModal.agree
                    ? closeStatus?.requestType === 'REPLACE_TUTOR'
                      ? 'Xác Nhận Đồng Ý Bàn Giao Lớp'
                      : 'Xác Nhận Đồng Ý Hủy Lớp'
                    : closeStatus?.requestType === 'REPLACE_TUTOR'
                      ? 'Phản Đối / Giải Trình Đổi Gia Sư'
                      : 'Phản Đối Yêu Cầu Hủy Lớp'}
                </h4>
                <button
                  type="button"
                  onClick={() => setTutorCloseModal((prev) => ({ ...prev, open: false }))}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!tutorCloseModal.agree && !tutorCloseModal.note.trim()) {
                    toast.error('Vui lòng nhập lý do phản đối');
                    return;
                  }
                  setSubmittingTutorClose(true);
                  try {
                    const res = await api.post(`/api/v1/finance/class/${classData.id}/tutor-confirm-close`, {
                      agree: tutorCloseModal.agree,
                      note: tutorCloseModal.note.trim() || undefined,
                    });
                    toast.success(res.data?.message || 'Đã gửi phản hồi!');
                    setTutorCloseModal({ open: false, agree: true, note: '' });
                    await fetchClassDetails();
                  } catch (err: any) {
                    toast.error(err.response?.data?.message || 'Không thể gửi phản hồi');
                  } finally {
                    setSubmittingTutorClose(false);
                  }
                }}
                className="space-y-3 text-xs"
              >
                <p className="text-slate-600 leading-relaxed">
                  {tutorCloseModal.agree
                    ? 'Xác nhận bạn đã nắm thông tin và đồng ý để Admin đối soát, chốt đóng lớp. Lịch sử các buổi đã dạy vẫn giữ nguyên.'
                    : 'Gửi phản đối tới Admin (VD: phụ huynh bấm nhầm, hoặc còn buổi đã dạy chưa điểm danh / chưa thanh toán).'}
                </p>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {tutorCloseModal.agree ? 'Ghi chú đối soát (tùy chọn)' : 'Lý do phản đối (bắt buộc) *'}
                  </label>
                  <textarea
                    rows={3}
                    required={!tutorCloseModal.agree}
                    value={tutorCloseModal.note}
                    onChange={(e) => setTutorCloseModal((prev) => ({ ...prev, note: e.target.value }))}
                    placeholder={
                      tutorCloseModal.agree
                        ? 'VD: Đã dạy đủ 2 buổi, đồng ý kết thúc lớp.'
                        : 'VD: Phụ huynh báo bấm nhầm, hoặc còn 1 buổi chưa xác nhận...'
                    }
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setTutorCloseModal((prev) => ({ ...prev, open: false }))}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={submittingTutorClose}
                    className={`px-4 py-2 text-white font-semibold rounded-xl cursor-pointer disabled:opacity-50 ${
                      tutorCloseModal.agree ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                    }`}
                  >
                    {submittingTutorClose
                      ? 'Đang gửi...'
                      : tutorCloseModal.agree
                        ? closeStatus?.requestType === 'REPLACE_TUTOR'
                          ? 'Xác nhận bàn giao lớp'
                          : 'Xác nhận đồng ý hủy'
                        : 'Gửi phản đối tới Admin'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </PageTemplate>
  );
}
