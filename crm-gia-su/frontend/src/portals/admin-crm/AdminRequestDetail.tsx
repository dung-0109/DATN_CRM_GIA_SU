import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  MapPin,
  Users,
  Wallet,
  CheckCircle2,
  XCircle,
  RefreshCw,
  User,
  Phone,
  Star,
  Sparkles,
  Clock,
  AlertTriangle,
  X,
  Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';
import SecureImage from '../../components/SecureImage';
import { formatDate, formatDateTime } from '../../utils/date';
import { calculateDepositAmount } from '../../utils/deposit';

const REQUEST_STATUS_META: Record<string, { label: string; cls: string }> = {
  NEW: { label: 'Chờ duyệt đăng', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  PUBLISHED: { label: 'Đã đăng bảng tin', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  CONSULTING: { label: 'Đang ghép / Dạy thử', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  MATCHED: { label: 'Đã thành lớp', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CANCELLED: { label: 'Đã hủy / Từ chối', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export default function AdminRequestDetail({
  requestId,
  onBack,
  onChanged,
}: {
  requestId: string;
  onBack: () => void;
  onChanged?: () => void;
}) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState<any | null>(null);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [rejectModal, setRejectModal] = useState({ isOpen: false, reason: '', loading: false });
  const [verdictModal, setVerdictModal] = useState<{
    isOpen: boolean;
    verdict: 'FAILED_NO_FAULT' | 'FAILED_TUTOR_FAULT';
    note: string;
    loading: boolean;
  }>({ isOpen: false, verdict: 'FAILED_NO_FAULT', note: '', loading: false });
  const [confirmDepositOpen, setConfirmDepositOpen] = useState(false);
  const [confirmingDeposit, setConfirmingDeposit] = useState(false);
  const [rejectDepositModal, setRejectDepositModal] = useState({ isOpen: false, reason: '', loading: false });
  const [previewBillUrl, setPreviewBillUrl] = useState<string | null>(null);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/v1/matching/requests/${requestId}`);
      setRequest(res.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Không thể tải chi tiết yêu cầu tìm gia sư');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [requestId]);

  const handlePublish = async () => {
    if (!request) return;
    setPublishing(true);
    try {
      await api.post(`/api/v1/matching/requests/${request.id}/publish`);
      toast.success('Đã duyệt đăng yêu cầu lên Bảng tin lớp tuyển!');
      setConfirmPublishOpen(false);
      await fetchDetail();
      onChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Duyệt đăng thất bại');
    } finally {
      setPublishing(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !rejectModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do từ chối!');
      return;
    }
    setRejectModal((p) => ({ ...p, loading: true }));
    try {
      await api.post(`/api/v1/matching/requests/${request.id}/reject`, {
        reason: rejectModal.reason.trim(),
      });
      toast.success('Đã từ chối yêu cầu tìm gia sư!');
      setRejectModal({ isOpen: false, reason: '', loading: false });
      await fetchDetail();
      onChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Từ chối yêu cầu thất bại');
      setRejectModal((p) => ({ ...p, loading: false }));
    }
  };

  const handleVerdictSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;
    setVerdictModal((p) => ({ ...p, loading: true }));
    try {
      await api.post(`/api/v1/matching/requests/${request.id}/verdict-trial`, {
        verdict: verdictModal.verdict,
        note: verdictModal.note.trim() || undefined,
      });
      toast.success(
        verdictModal.verdict === 'FAILED_NO_FAULT'
          ? 'Đã tạo phiếu hoàn cọc 100% và mở lại bảng tin!'
          : 'Đã tịch thu cọc (-15 Karma) và mở lại bảng tin!',
      );
      setVerdictModal({ isOpen: false, verdict: 'FAILED_NO_FAULT', note: '', loading: false });
      await fetchDetail();
      onChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Phân xử thất bại');
      setVerdictModal((p) => ({ ...p, loading: false }));
    }
  };

  const handleConfirmDeposit = async () => {
    if (!request || confirmingDeposit) return;
    setConfirmingDeposit(true);
    try {
      const res = await api.post(`/api/v1/matching/requests/${request.id}/confirm-deposit`);
      toast.success(res.data?.message || 'Đã xác nhận tiền cọc và mở khóa liên hệ phụ huynh!');
      setConfirmDepositOpen(false);
      await fetchDetail();
      onChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Xác nhận tiền cọc thất bại');
    } finally {
      setConfirmingDeposit(false);
    }
  };

  const handleRejectDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !rejectDepositModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do từ chối biên lai cọc!');
      return;
    }
    setRejectDepositModal((p) => ({ ...p, loading: true }));
    try {
      const res = await api.post(`/api/v1/matching/requests/${request.id}/reject-deposit`, {
        reason: rejectDepositModal.reason.trim(),
      });
      toast.success(res.data?.message || 'Đã từ chối bill nộp cọc.');
      setRejectDepositModal({ isOpen: false, reason: '', loading: false });
      await fetchDetail();
      onChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Từ chối bill thất bại');
      setRejectDepositModal((p) => ({ ...p, loading: false }));
    }
  };

  const r = request;
  const apps: any[] = Array.isArray(r?.classApplications) ? r.classApplications : [];
  const activeApps = apps.filter((a) => a.status !== 'REJECTED');
  const trialHistory: any[] = Array.isArray(r?.trialAssignments) ? r.trialAssignments : [];
  const canVerdictTrial = Boolean(
    r &&
      r.status === 'CONSULTING' &&
      r.depositPaid &&
      (r.clientTrialPassed === false || r.tutorOfficialAccepted === false),
  );
  const statusMeta = REQUEST_STATUS_META[r?.status] || {
    label: r?.status || '—',
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  const depositValue = Number(r?.depositAmount || calculateDepositAmount(r?.budgetPerSession, r?.sessionsPerWeek));

  return (
    <div className="space-y-4 text-left">
      {/* Sticky Top Action Bar */}
      <div className="sticky -top-4 sm:-top-6 z-20 -mt-1 pt-2 pb-2 bg-[#f8fafc]/95 backdrop-blur-sm">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <ArrowLeft size={14} /> Quay lại
            </button>
            {r && (
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                    Yêu cầu #{r.id.slice(0, 8)} — {r.subject} ({r.grade})
                  </h1>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.cls}`}>
                    {statusMeta.label}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2 mt-0.5">
                  <span>Tạo lúc: {r.createdAt ? formatDate(r.createdAt) : '—'}</span>
                  <span>• {r.learningMode === 'ONLINE' ? 'Học trực tuyến (Online)' : 'Học tại nhà (Offline)'}</span>
                  <span>• {activeApps.length} ứng viên khả dụng</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={fetchDetail}
              className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer"
              title="Làm mới"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
            {r && r.status === 'NEW' && !r.proposedTutorId && (
              <>
                <button
                  type="button"
                  onClick={() => setRejectModal({ isOpen: true, reason: '', loading: false })}
                  className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                >
                  <XCircle size={14} /> Từ chối
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmPublishOpen(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 size={14} /> Duyệt đăng bảng tin
                </button>
              </>
            )}
            {canVerdictTrial && (
              <button
                type="button"
                onClick={() => setVerdictModal({ isOpen: true, verdict: 'FAILED_NO_FAULT', note: '', loading: false })}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
              >
                <AlertTriangle size={14} />{' '}
                {r?.tutorOfficialAccepted === false ? 'Phân xử cọc (GS từ chối lớp)' : 'Phân xử dạy thử'}
              </button>
            )}
            {r && r.status !== 'MATCHED' && r.status !== 'CANCELLED' && !r.clientApprovedAt && !r.depositPaid && !r.depositReceiptUrl && activeApps.length > 0 && (
              <button
                type="button"
                onClick={() => navigate(`/admin/requests/${r.id}/candidates`)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
              >
                <Users size={14} /> Chọn ứng viên ({activeApps.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-sm text-slate-400">
          Đang tải chi tiết yêu cầu...
        </div>
      ) : !r ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center space-y-3">
          <AlertTriangle size={34} className="mx-auto text-rose-400" />
          <div className="text-sm font-bold text-slate-700">Không tìm thấy yêu cầu tìm gia sư</div>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Về Điều phối ghép lớp
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Pending Deposit Bill Verification Card */}
          {!r.depositPaid && r.depositReceiptUrl && (
            <section className="rounded-2xl border-2 border-amber-300 bg-amber-50/60 p-5 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-amber-600" />
                  <h2 className="text-sm font-extrabold text-amber-900">
                    Biên lai nộp cọc đang chờ đối soát
                  </h2>
                </div>
                <span className="text-xs text-amber-800/80">
                  Gửi lúc: {r.depositSubmittedAt ? formatDateTime(r.depositSubmittedAt) : '—'}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <button
                  type="button"
                  onClick={() => setPreviewBillUrl(r.depositReceiptUrl)}
                  className="w-40 h-40 rounded-xl overflow-hidden bg-white border border-amber-200 hover:border-indigo-400 shrink-0 cursor-pointer transition-colors"
                  title="Bấm để phóng to biên lai"
                >
                  <SecureImage src={r.depositReceiptUrl} alt="Biên lai nộp cọc" className="w-full h-full object-contain" />
                </button>
                <div className="space-y-2 text-xs flex-1 min-w-0">
                  <div>
                    Gia sư: <strong className="text-slate-900">{r.proposedTutor?.fullName || '—'}</strong>
                  </div>
                  <div>
                    Số tiền cọc cần nhận:{' '}
                    <strong className="text-amber-700 font-mono text-sm">
                      {depositValue.toLocaleString('vi-VN')} đ
                    </strong>
                  </div>
                  <div>
                    Nội dung chuyển khoản chuẩn:{' '}
                    <strong className="font-mono text-slate-900">COC {r.id.slice(0, 8).toUpperCase()}</strong>
                  </div>
                  <p className="text-[11px] text-amber-800/90">
                    Chỉ sau khi bấm <strong>Xác nhận đã nhận cọc</strong>, SĐT & địa chỉ phụ huynh mới được mở khóa cho gia sư.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setRejectDepositModal({ isOpen: true, reason: '', loading: false })}
                      className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <XCircle size={14} /> Từ chối bill
                    </button>
                    <button
                      type="button"
                      disabled={confirmingDeposit}
                      onClick={() => setConfirmDepositOpen(true)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <CheckCircle2 size={14} /> Xác nhận đã nhận cọc
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Hero KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4">
              <div className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
                <Wallet size={13} className="text-emerald-500" /> Học phí / buổi
              </div>
              <div className="text-base font-extrabold text-emerald-600 font-mono mt-1">
                {Number(r.budgetPerSession || 0).toLocaleString('vi-VN')} đ
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4">
              <div className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
                <Calendar size={13} className="text-indigo-500" /> Tần suất học
              </div>
              <div className="text-base font-extrabold text-slate-800 mt-1">
                {r.sessionsPerWeek} buổi / tuần
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4">
              <div className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
                <Clock size={13} className="text-amber-500" /> Cọc giữ lớp (40%/tháng)
              </div>
              <div className="text-base font-extrabold text-amber-600 font-mono mt-1">
                {depositValue.toLocaleString('vi-VN')} đ
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4">
              <div className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
                <Users size={13} className="text-purple-500" /> Gia sư ứng tuyển
              </div>
              <div className="text-base font-extrabold text-slate-800 mt-1">
                {activeApps.length} khả dụng{apps.length > activeApps.length ? ` (${apps.length - activeApps.length} đã loại)` : ''}
              </div>
            </div>
          </div>

          {/* Main 2-column detail grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 space-y-4">
              <section className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <BookOpen size={14} className="text-indigo-500" /> Thông tin lớp học & tiêu chí
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="text-[11px] text-slate-400">Môn học</div>
                    <div className="font-bold text-slate-800 mt-0.5">{r.subject}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Khối lớp</div>
                    <div className="font-bold text-slate-800 mt-0.5">{r.grade}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Hình thức</div>
                    <div className="font-bold text-slate-800 mt-0.5">
                      {r.learningMode === 'ONLINE' ? 'Online' : 'Tại nhà (Offline)'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Giới tính GS ưu tiên</div>
                    <div className="font-bold text-slate-800 mt-0.5">
                      {r.tutorGenderPref === 'MALE' ? 'Nam' : r.tutorGenderPref === 'FEMALE' ? 'Nữ' : 'Không yêu cầu'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Loại gia sư ưu tiên</div>
                    <div className="font-bold text-slate-800 mt-0.5">
                      {r.tutorTypePref === 'TEACHER' ? 'Giáo viên' : r.tutorTypePref === 'STUDENT' ? 'Sinh viên' : 'Mọi đối tượng'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Khu vực</div>
                    <div className="font-bold text-slate-800 mt-0.5">
                      {[r.district, r.province].filter(Boolean).join(', ') || r.parent?.province || '—'}
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3 text-xs">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <MapPin size={14} className="text-indigo-500" /> Lịch dự kiến, địa chỉ & ghi chú
                </h2>
                <div className="space-y-2.5">
                  <div>
                    <div className="text-[11px] text-slate-400">Lịch rảnh dự kiến</div>
                    <div className="font-semibold text-slate-800 mt-0.5">{r.scheduleNotes || 'Thỏa thuận'}</div>
                  </div>
                  {r.address && (
                    <div>
                      <div className="text-[11px] text-slate-400">Địa chỉ học</div>
                      <div className="font-semibold text-slate-800 mt-0.5">{r.address}</div>
                    </div>
                  )}
                  <div>
                    <div className="text-[11px] text-slate-400">Yêu cầu / Ghi chú bổ sung</div>
                    <div className="p-3 mt-1 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 whitespace-pre-line">
                      {r.requirements || 'Không có ghi chú thêm'}
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <section className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3 text-xs">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <User size={14} className="text-indigo-500" /> Phụ huynh & học sinh
                </h2>
                <div className="space-y-2">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Học sinh</span>
                    <strong className="text-slate-800">{r.student?.fullName || '—'} ({r.student?.grade || r.grade})</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Phụ huynh</span>
                    <strong className="text-slate-800">{r.parent?.fullName || '—'}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400 flex items-center gap-1"><Phone size={12} /> SĐT liên hệ</span>
                    <strong className="text-slate-800 font-mono">{r.parent?.user?.phone || '—'}</strong>
                  </div>
                </div>
              </section>

              {r.proposedTutor && (
                <section className="bg-indigo-50/70 rounded-2xl border border-indigo-200/80 p-5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                      Gia sư đang ghép / dạy thử
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/tutors/${r.proposedTutor.id}`)}
                      className="text-[11px] font-bold text-indigo-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye size={12} /> Hồ sơ
                    </button>
                  </div>
                  <div className="font-extrabold text-sm text-slate-900">{r.proposedTutor.fullName}</div>
                  <div className="text-slate-600">{r.proposedTutor.qualification || 'Đã duyệt KYC'}</div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-white border border-indigo-200 font-semibold text-slate-700">
                      Cọc: <strong>{r.depositPaid ? 'Đã nộp' : 'Chưa nộp'}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-indigo-200 font-semibold text-slate-700">
                      Dạy thử: <strong>{r.trialCompleted ? 'Hoàn thành' : 'Chưa xong'}</strong>
                    </span>
                  </div>
                  {r.trialDate && (
                    <div className="text-slate-700">
                      Lịch thử:{' '}
                      <strong>
                        {r.trialStartTime ? `${r.trialStartTime}${r.trialEndTime ? ` - ${r.trialEndTime}` : ''} • ` : ''}
                        {formatDate(r.trialDate)}
                      </strong>
                    </div>
                  )}
                  {r.tutorTrialNotes && <div className="italic text-slate-600">NX gia sư: “{r.tutorTrialNotes}”</div>}
                  {r.clientTrialFeedback && <div className="italic text-slate-600">NX phụ huynh: “{r.clientTrialFeedback}”</div>}
                </section>
              )}
            </div>
          </div>

          {/* Applicant list */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Users size={14} className="text-indigo-500" /> Gia sư đã ứng tuyển ({activeApps.length}/{apps.length})
              </h2>
              {r.status !== 'MATCHED' && r.status !== 'CANCELLED' && !r.clientApprovedAt && !r.depositPaid && !r.depositReceiptUrl && activeApps.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigate(`/admin/requests/${r.id}/candidates`)}
                  className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Chấm điểm & chọn ứng viên →
                </button>
              )}
            </div>

            {apps.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                Chưa có gia sư nào ứng tuyển vào yêu cầu này.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Gia sư</th>
                      <th className="px-4 py-2.5">Trình độ</th>
                      <th className="px-4 py-2.5">Đánh giá / Karma</th>
                      <th className="px-4 py-2.5">Lời nhắn</th>
                      <th className="px-4 py-2.5 text-center">Trạng thái</th>
                      <th className="px-4 py-2.5 text-right">Hồ sơ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {apps.map((a: any) => (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-bold text-slate-800">{a.tutor?.fullName || 'Gia sư'}</td>
                        <td className="px-4 py-3 text-slate-600">{a.tutor?.qualification || 'Đã duyệt'}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold mr-2">
                            <Star size={11} fill="#d97706" /> {Number(a.tutor?.ratingAvg || 5).toFixed(1)}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-indigo-600 font-semibold">
                            <Sparkles size={11} /> {a.tutor?.karmaScore ?? 100}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 max-w-xs truncate" title={a.coverLetter || ''}>
                          {a.coverLetter || '—'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              a.status === 'REJECTED'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {a.status === 'REJECTED' ? 'Đã từ chối / Loại' : 'Đang chờ'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/tutors/${a.tutorId}`)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                            title="Xem hồ sơ gia sư"
                          >
                            <Eye size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Trial history */}
          {trialHistory.length > 0 && (
            <section className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Clock size={14} className="text-amber-500" /> Lịch sử các lần dạy thử ({trialHistory.length})
              </h2>
              <div className="space-y-2.5">
                {trialHistory.map((ta: any) => (
                  <div key={ta.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/tutors/${ta.tutorId}`)}
                        className="font-bold text-slate-800 hover:text-indigo-600 cursor-pointer"
                      >
                        {ta.tutor?.fullName || 'Gia sư'} ({ta.tutor?.qualification || 'Đã duyệt'})
                      </button>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          ta.clientPassed === true && !ta.adminVerdict
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : ta.adminVerdict === 'FAILED_TUTOR_FAULT'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-sky-50 text-sky-700 border-sky-200'
                        }`}
                      >
                        {ta.clientPassed === true && !ta.adminVerdict
                          ? 'Dạy thử đạt — Đã chốt lớp'
                          : ta.adminVerdict === 'FAILED_TUTOR_FAULT'
                            ? 'Lỗi gia sư (Giữ cọc, -15 Karma)'
                            : 'Không lỗi gia sư (Hoàn 100% cọc)'}
                      </span>
                    </div>
                    {ta.clientFeedback && <div className="text-slate-600 italic">NX phụ huynh: “{ta.clientFeedback}”</div>}
                    {ta.adminNote && <div className="text-slate-600">Ghi chú Admin: {ta.adminNote}</div>}
                    <div className="text-[11px] text-slate-400">
                      Cọc: {Number(ta.depositAmount || 0).toLocaleString('vi-VN')} đ • Ghi nhận: {ta.createdAt ? formatDate(ta.createdAt) : '—'}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={confirmPublishOpen}
        onCancel={() => setConfirmPublishOpen(false)}
        onConfirm={handlePublish}
        title="Duyệt đăng bảng tin lớp tuyển?"
        confirmText={publishing ? 'Đang xử lý...' : 'Xác nhận duyệt đăng'}
        message={
          r
            ? `Yêu cầu ${r.subject} (${r.grade}) của phụ huynh ${r.parent?.fullName || ''} sẽ hiển thị công khai trên bảng tin để gia sư ứng tuyển.`
            : ''
        }
      />

      {verdictModal.isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="text-sm font-extrabold text-slate-800">Phân xử kết quả dạy thử không đạt</h4>
                <button
                  type="button"
                  onClick={() => setVerdictModal((p) => ({ ...p, isOpen: false }))}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleVerdictSubmit} className="space-y-4 text-xs">
                <div className="space-y-2">
                  <label
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer ${
                      verdictModal.verdict === 'FAILED_NO_FAULT'
                        ? 'bg-sky-50 border-sky-300 text-sky-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      checked={verdictModal.verdict === 'FAILED_NO_FAULT'}
                      onChange={() => setVerdictModal((p) => ({ ...p, verdict: 'FAILED_NO_FAULT' }))}
                      className="mt-0.5 accent-sky-600"
                    />
                    <div>
                      <div className="font-bold">Không do lỗi gia sư (Hoàn cọc 100%)</div>
                      <div className="text-[11px] opacity-80">Tự động tạo phiếu hoàn cọc, không trừ điểm Karma và mở lại bảng tin.</div>
                    </div>
                  </label>
                  <label
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer ${
                      verdictModal.verdict === 'FAILED_TUTOR_FAULT'
                        ? 'bg-rose-50 border-rose-300 text-rose-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      checked={verdictModal.verdict === 'FAILED_TUTOR_FAULT'}
                      onChange={() => setVerdictModal((p) => ({ ...p, verdict: 'FAILED_TUTOR_FAULT' }))}
                      className="mt-0.5 accent-rose-600"
                    />
                    <div>
                      <div className="font-bold">Do lỗi gia sư (Giữ cọc & trừ 15 Karma)</div>
                      <div className="text-[11px] opacity-80">Tịch thu cọc, trừ 15 Karma, loại đơn ứng tuyển của gia sư này và mở lại bảng tin.</div>
                    </div>
                  </label>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Ghi chú phân xử</label>
                  <textarea
                    rows={3}
                    value={verdictModal.note}
                    onChange={(e) => setVerdictModal((p) => ({ ...p, note: e.target.value }))}
                    placeholder="Ghi rõ nguyên nhân để lưu lịch sử và đối soát..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-indigo-500 resize-none"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setVerdictModal((p) => ({ ...p, isOpen: false }))}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={verdictModal.loading}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {verdictModal.loading ? 'Đang xử lý...' : 'Xác nhận phân xử'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      <ConfirmModal
        isOpen={confirmDepositOpen}
        loading={confirmingDeposit}
        onCancel={() => !confirmingDeposit && setConfirmDepositOpen(false)}
        onConfirm={handleConfirmDeposit}
        title="Xác nhận đã nhận tiền cọc?"
        confirmText={confirmingDeposit ? 'Đang xử lý...' : 'Xác nhận đã nhận cọc'}
        message={`Xác nhận đã nhận đủ ${depositValue.toLocaleString('vi-VN')} đ từ gia sư ${r?.proposedTutor?.fullName || ''}? Hệ thống sẽ mở khóa SĐT & địa chỉ phụ huynh và thông báo cho hai bên hẹn lịch dạy thử.`}
      />

      {rejectDepositModal.isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="text-sm font-extrabold text-slate-800">Từ chối biên lai nộp cọc</h4>
                <button
                  type="button"
                  onClick={() => setRejectDepositModal({ isOpen: false, reason: '', loading: false })}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleRejectDeposit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Lý do từ chối <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={rejectDepositModal.reason}
                    onChange={(e) => setRejectDepositModal((p) => ({ ...p, reason: e.target.value }))}
                    placeholder="VD: Ảnh bill mờ, sai số tiền, chưa nhận được chuyển khoản..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-indigo-500 resize-none"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRejectDepositModal({ isOpen: false, reason: '', loading: false })}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={rejectDepositModal.loading}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {rejectDepositModal.loading ? 'Đang xử lý...' : 'Xác nhận từ chối'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {previewBillUrl &&
        createPortal(
          <div
            onClick={() => setPreviewBillUrl(null)}
            className="fixed inset-0 z-[80] bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl max-w-3xl w-full p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="text-sm font-bold text-slate-800">Biên lai nộp cọc — COC {r?.id?.slice(0, 8).toUpperCase()}</h4>
                <button
                  type="button"
                  onClick={() => setPreviewBillUrl(null)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="max-h-[75vh] flex items-center justify-center overflow-hidden bg-slate-50 rounded-xl p-2">
                <SecureImage src={previewBillUrl} alt="Biên lai nộp cọc" className="max-h-[70vh] object-contain" />
              </div>
            </div>
          </div>,
          document.body,
        )}

      {rejectModal.isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="text-sm font-extrabold text-slate-800">Từ chối yêu cầu tìm gia sư</h4>
                <button
                  type="button"
                  onClick={() => setRejectModal({ isOpen: false, reason: '', loading: false })}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleReject} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Lý do từ chối <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={rejectModal.reason}
                    onChange={(e) => setRejectModal((p) => ({ ...p, reason: e.target.value }))}
                    placeholder="Nhập rõ lý do từ chối để thông báo cho phụ huynh..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-indigo-500 resize-none"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRejectModal({ isOpen: false, reason: '', loading: false })}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={rejectModal.loading}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {rejectModal.loading ? 'Đang xử lý...' : 'Xác nhận từ chối'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
