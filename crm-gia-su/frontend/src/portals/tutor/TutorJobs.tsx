import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { 
  Briefcase, Calendar, DollarSign, Loader, Send, X, 
  CheckCircle, ShieldAlert, Phone, MapPin, Clock, Star, AlertCircle, 
  Check, QrCode, RefreshCw, FileText, UserCheck, MessageSquare,
  Search, Eye, ChevronLeft, ChevronRight, RotateCcw, Upload
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import LocationSelector from '../../components/LocationSelector';
import SecureImage from '../../components/SecureImage';
import { isSameAreaText, normalizeProvinceName } from '../../data/vietnamLocations';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/date';
import { calculateDepositAmount } from '../../utils/deposit';
import {
  buildVietQrUrl,
  type DepositBankConfig,
} from '../../utils/vietqr';

export default function TutorJobs({
  mode,
  initialAppsView,
}: {
  mode?: 'assigned' | 'public';
  initialAppsView?: 'submitted' | 'assigned';
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get('tab');
  const [activeTabState, setActiveTabState] = useState<'assigned' | 'public'>(() =>
    mode || (queryTab === 'public' ? 'public' : 'assigned'),
  );
  const activeTab = mode || activeTabState;

  const setActiveTab = (tab: 'assigned' | 'public') => {
    if (mode) return;
    setActiveTabState(tab);
    const next = new URLSearchParams(searchParams);
    if (tab !== 'assigned') {
      next.set('tab', tab);
      next.delete('detailId');
    } else {
      next.delete('tab');
    }
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    if (!mode) {
      setActiveTabState(queryTab === 'public' ? 'public' : 'assigned');
    }
  }, [queryTab, mode]);
  
  // Lớp được đề xuất riêng
  const [assignedRequests, setAssignedRequests] = useState<any[]>([]);
  // Đơn ứng tuyển đã gửi
  const [myApplications, setMyApplications] = useState<any[]>([]);
  const queryView = searchParams.get('view');
  const resolvedDefaultView: 'assigned' | 'submitted' =
    queryView === 'assigned'
      ? 'assigned'
      : queryView === 'submitted'
        ? 'submitted'
        : initialAppsView || 'submitted';
  const [appsSubTab, setAppsSubTab] = useState<'assigned' | 'submitted'>(resolvedDefaultView);
  useEffect(() => {
    setAppsSubTab(
      queryView === 'assigned'
        ? 'assigned'
        : queryView === 'submitted'
          ? 'submitted'
          : initialAppsView || 'submitted',
    );
  }, [queryView, initialAppsView]);
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [submittedStatusFilter, setSubmittedStatusFilter] = useState<'ALL' | 'PENDING' | 'SELECTED' | 'OFFICIAL' | 'REJECTED'>('ALL');
  // Lớp công khai tham khảo
  const [publicRequests, setPublicRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Bộ lọc thông minh cho Sàn Lớp Tuyển & Tiến trình nhận lớp
  const [jobSearch, setJobSearch] = useState('');
  const [jobSubjectFilter, setJobSubjectFilter] = useState('ALL');
  const [jobModeFilter, setJobModeFilter] = useState('ALL');
  const [jobMinRate, setJobMinRate] = useState('');
  const [jobProvinceFilter, setJobProvinceFilter] = useState('ALL');
  const [jobDistrictFilter, setJobDistrictFilter] = useState('ALL');
  const [onlyMyArea, setOnlyMyArea] = useState(false);
  const [tutorArea, setTutorArea] = useState<{ province: string; teachingAreas: string[] }>({
    province: '',
    teachingAreas: [],
  });
  const [depositBankConfig, setDepositBankConfig] = useState<DepositBankConfig | null>(null);
  const [bankConfigError, setBankConfigError] = useState(false);
  const [agreeingTrialId, setAgreeingTrialId] = useState<string | null>(null);
  const [completingTrialId, setCompletingTrialId] = useState<string | null>(null);
  const [assignedSearch, setAssignedSearch] = useState('');
  const [assignedStatusFilter, setAssignedStatusFilter] = useState<'ALL' | 'AWAITING_PARENT' | 'PENDING_DEPOSIT' | 'DEPOSIT_REVIEW' | 'AWAITING_TRIAL_SCHEDULE' | 'TRIALING' | 'TRIAL_DONE' | 'AWAITING_OFFICIAL' | 'MATCHED' | 'CANCELLED'>('ALL');
  const [publicPage, setPublicPage] = useState(1);
  const [assignedPage, setAssignedPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const queryDetailId = searchParams.get('detailId');
  const setDetailRequestId = (id: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (id) next.set('detailId', id);
    else next.delete('detailId');
    setSearchParams(next);
  };

  // Modal nộp cọc
  const [depositingRequest, setDepositingRequest] = useState<any | null>(null);
  const [depositReceiptUrl, setDepositReceiptUrl] = useState('');
  const [uploadingDepositBill, setUploadingDepositBill] = useState(false);
  const [submittingDeposit, setSubmittingDeposit] = useState(false);

  // Modal phản hồi lịch dạy thử
  const [reschedulingRequest, setReschedulingRequest] = useState<any | null>(null);
  const [counterSchedule, setCounterSchedule] = useState('');
  const [submittingReschedule, setSubmittingReschedule] = useState(false);

  // Modal đánh giá buổi dạy thử
  const [evaluatingRequest, setEvaluatingRequest] = useState<any | null>(null);
  const [tutorTrialNotes, setTutorTrialNotes] = useState('');
  const [submittingTrialEval, setSubmittingTrialEval] = useState(false);

  // Modal ứng tuyển công khai
  const [applyingRequest, setApplyingRequest] = useState<any | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submittingApply, setSubmittingApply] = useState(false);

  // Modal từ chối nhận lớp có lý do
  const [rejectModal, setRejectModal] = useState<{ isOpen: boolean; requestId: string | null; reason: string }>({
    isOpen: false,
    requestId: null,
    reason: '',
  });
  const [submittingReject, setSubmittingReject] = useState(false);

  // Modal xác nhận đồng ý nhận lớp chính thức (thay thế window.confirm)
  const [acceptOfficialReq, setAcceptOfficialReq] = useState<any | null>(null);

  // Modal xác nhận từ chối nhận lớp chính thức (chốt lớp 2 chiều)
  const [declineOfficialModal, setDeclineOfficialModal] = useState<{ isOpen: boolean; requestId: string | null; note: string }>({
    isOpen: false,
    requestId: null,
    note: '',
  });
  const [submittingOfficial, setSubmittingOfficial] = useState(false);

  // Kiểm tra buổi dạy thử đã đủ điều kiện xác nhận hoàn thành chưa (#4)
  const canCompleteTrial = (req: any) => {
    if (!req?.depositPaid || req?.trialCompleted) return { ok: false, reason: 'Chưa đủ điều kiện' };
    if (!req.trialScheduleClient && !req.trialDate) {
      return { ok: false, reason: 'Đang chờ phụ huynh đề xuất lịch dạy thử' };
    }
    if (req.trialScheduleTutor !== 'Đồng ý') {
      return { ok: false, reason: 'Vui lòng bấm Đồng ý lịch dạy thử trước khi xác nhận hoàn thành' };
    }
    if (req.trialDate) {
      const trialTime = new Date(req.trialDate).getTime();
      if (!isNaN(trialTime) && Date.now() < trialTime) {
        const label = req.trialStartTime
          ? `${req.trialStartTime} ngày ${formatDate(req.trialDate)}`
          : `ngày ${formatDate(req.trialDate)}`;
        return { ok: false, reason: `Chỉ mở xác nhận từ ${label}` };
      }
    }
    return { ok: true, reason: '' };
  };

  // Xác nhận đồng ý dạy tiếp & mở lớp chính thức (chốt lớp 2 chiều)
  const handleConfirmAcceptOfficialClass = async () => {
    if (!acceptOfficialReq) return;
    setSubmittingOfficial(true);
    try {
      const res = await api.post(`/api/v1/tutor-requests/${acceptOfficialReq.id}/respond-official-class`, { accept: true });
      toast.success(res.data?.message || 'Đã xác nhận nhận lớp chính thức!');
      setAcceptOfficialReq(null);
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể xác nhận nhận lớp chính thức');
    } finally {
      setSubmittingOfficial(false);
    }
  };

  const handleDeclineOfficialClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!declineOfficialModal.requestId || !declineOfficialModal.note.trim()) return;
    setSubmittingOfficial(true);
    try {
      const res = await api.post(
        `/api/v1/tutor-requests/${declineOfficialModal.requestId}/respond-official-class`,
        { accept: false, note: declineOfficialModal.note.trim() },
      );
      toast.success(res.data?.message || 'Đã gửi phản hồi chưa thể nhận lớp.');
      setDeclineOfficialModal({ isOpen: false, requestId: null, note: '' });
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi phản hồi');
    } finally {
      setSubmittingOfficial(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [assignedRes, publicRes, appsRes, profRes, bankCfgRes] = await Promise.all([
        api.get('/api/v1/tutor-requests/assigned').catch(() => ({ data: [] })),
        api.get('/api/v1/tutor-requests').catch(() => ({ data: [] })),
        api.get('/api/v1/tutor-requests/my-applications').catch(() => ({ data: [] })),
        api.get('/api/v1/crm/tutor/profile').catch(() => ({ data: null })),
        api.get('/api/v1/crm/deposit-bank-config').catch(() => ({ data: null })),
      ]);
      setAssignedRequests(assignedRes.data || []);
      setPublicRequests(publicRes.data || []);
      setMyApplications(appsRes.data || []);
      if (bankCfgRes.data && bankCfgRes.data.accountNumber) {
        setDepositBankConfig(bankCfgRes.data);
        setBankConfigError(false);
      } else {
        setDepositBankConfig(null);
        setBankConfigError(true);
      }
      const pub = profRes.data?.publicProfile || {};
      setTutorArea({
        province: normalizeProvinceName(pub.province || ''),
        teachingAreas: Array.isArray(pub.teachingAreas) ? pub.teachingAreas : [],
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể tải dữ liệu lớp học');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUploadDepositBill = async (file: File) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Dung lượng tối đa 5MB mỗi ảnh');
      return;
    }
    setUploadingDepositBill(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/api/v1/uploads/deposit-receipt', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDepositReceiptUrl(res.data?.url || '');
      toast.success('Đã tải ảnh bill chuyển khoản lên!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Tải ảnh bill thất bại');
    } finally {
      setUploadingDepositBill(false);
    }
  };

  // 1. Gia sư nộp bill cọc nhận lớp (chờ Admin đối soát -> mở khóa SĐT phụ huynh)
  const handleConfirmDeposit = async () => {
    if (!depositingRequest) return;
    if (!depositReceiptUrl) {
      toast.error('Vui lòng tải lên ảnh bill chuyển khoản trước khi gửi xác nhận');
      return;
    }
    setSubmittingDeposit(true);
    try {
      const res = await api.post(`/api/v1/tutor-requests/${depositingRequest.id}/accept-deposit`, {
        receiptUrl: depositReceiptUrl,
      });
      toast.success(res.data?.message || 'Đã gửi bill nộp cọc chờ Admin đối soát!');
      setDepositingRequest(null);
      setDepositReceiptUrl('');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi bill nộp cọc thất bại');
    } finally {
      setSubmittingDeposit(false);
    }
  };

  // 2. Gia sư từ chối nhận lớp (kèm lý do)
  const handleRejectAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModal.requestId || !rejectModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do từ chối nhận lớp');
      return;
    }
    setSubmittingReject(true);
    try {
      const res = await api.post(`/api/v1/tutor-requests/${rejectModal.requestId}/reject-assignment`, {
        reason: rejectModal.reason.trim(),
      });
      toast.success(res.data?.message || 'Đã từ chối nhận lớp');
      setRejectModal({ isOpen: false, requestId: null, reason: '' });
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể từ chối lớp');
    } finally {
      setSubmittingReject(false);
    }
  };

  // 3. Gia sư đồng ý lịch dạy thử
  const handleAgreeTrialSchedule = async (requestId: string) => {
    if (agreeingTrialId) return;
    setAgreeingTrialId(requestId);
    try {
      await api.post(`/api/v1/tutor-requests/${requestId}/respond-trial-schedule`, {
        agree: true,
      });
      toast.success('Đã xác nhận đồng ý lịch dạy thử!');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thao tác thất bại');
    } finally {
      setAgreeingTrialId(null);
    }
  };

  // 4. Gia sư đề xuất lại lịch dạy thử khác
  const handleSubmitReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedulingRequest) return;
    if (!counterSchedule.trim()) {
      toast.error('Vui lòng nhập khung giờ đề xuất dạy thử mới');
      return;
    }
    setSubmittingReschedule(true);
    try {
      await api.post(`/api/v1/tutor-requests/${reschedulingRequest.id}/respond-trial-schedule`, {
        agree: false,
        counterSchedule: counterSchedule.trim(),
      });
      toast.success('Đã gửi đề xuất lịch dạy thử mới cho phụ huynh!');
      setReschedulingRequest(null);
      setCounterSchedule('');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi đề xuất');
    } finally {
      setSubmittingReschedule(false);
    }
  };

  // 5. Gia sư bấm xác nhận đã hoàn thành buổi dạy thử
  const handleCompleteTrial = async (requestId: string) => {
    if (completingTrialId) return;
    if (!window.confirm('Xác nhận bạn đã hoàn thành buổi dạy thử thực tế với học sinh?')) return;
    setCompletingTrialId(requestId);
    try {
      await api.post(`/api/v1/tutor-requests/${requestId}/complete-trial`);
      toast.success('Đã xác nhận hoàn thành buổi dạy thử! Vui lòng viết nhận xét đánh giá buổi học.');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể xác nhận hoàn thành');
    } finally {
      setCompletingTrialId(null);
    }
  };

  // 6. Gia sư gửi nhận xét đánh giá buổi dạy thử
  const handleSubmitTrialEval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evaluatingRequest) return;
    if (!tutorTrialNotes.trim()) {
      toast.error('Vui lòng nhập nhận xét đánh giá buổi dạy thử');
      return;
    }
    setSubmittingTrialEval(true);
    try {
      await api.post(`/api/v1/tutor-requests/${evaluatingRequest.id}/evaluate-trial-tutor`, {
        notes: tutorTrialNotes.trim(),
      });
      toast.success('Đã lưu nhận xét đánh giá buổi dạy thử thành công!');
      setEvaluatingRequest(null);
      setTutorTrialNotes('');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi nhận xét');
    } finally {
      setSubmittingTrialEval(false);
    }
  };

  // 7. Ứng tuyển lớp công khai
  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingRequest) return;
    setSubmittingApply(true);
    try {
      await api.post(`/api/v1/tutor-requests/${applyingRequest.id}/apply`, { coverLetter });
      toast.success('Ứng tuyển thành công! Theo dõi tiến trình tại mục "Lớp đã ứng tuyển".');
      setApplyingRequest(null);
      setCoverLetter('');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Ứng tuyển thất bại');
    } finally {
      setSubmittingApply(false);
    }
  };

  const assignedRequestIds = new Set(assignedRequests.map((r) => r.id));
  const assignedRequestById = new Map(assignedRequests.map((r) => [r.id, r]));
  // Giữ lại toàn bộ đơn ứng tuyển trong tab "Đơn đã ứng tuyển" (không ẩn khi được chọn)
  const allSubmittedApps = myApplications;

  const effectiveAppsView: 'assigned' | 'submitted' =
    queryView === 'assigned' || queryView === 'submitted'
      ? queryView
      : initialAppsView || appsSubTab;

  return (
    <PageTemplate
      title={
        activeTab === 'public'
          ? 'Danh sách lớp cần gia sư'
          : effectiveAppsView === 'assigned'
            ? 'Lớp được chọn & Dạy thử'
            : 'Đơn đã ứng tuyển'
      }
      subtitle={
        activeTab === 'public'
          ? 'Tìm kiếm các lớp tuyển đã được trung tâm kiểm duyệt và gửi đơn ứng tuyển phù hợp'
          : effectiveAppsView === 'assigned'
            ? 'Nộp cọc VietQR, xác nhận lịch dạy thử và chốt lớp chính thức với phụ huynh'
            : 'Theo dõi các lớp bạn đã gửi đơn ứng tuyển và trạng thái xét duyệt từ trung tâm'
      }
      badge={
        activeTab === 'public'
          ? 'Nhận lớp'
          : effectiveAppsView === 'assigned'
            ? 'Dạy thử & Chốt lớp'
            : 'Đơn ứng tuyển'
      }
    >
      <div className="w-full space-y-5 text-left font-sans text-[#566a7f]">
        {/* Navigation Bar (chỉ hiện nếu truy cập chế độ không có mode từ route cũ) */}
        {!mode && (
        <div className="flex flex-wrap justify-end items-center gap-2">
          <div className="flex bg-[#f5f5f9] p-1 rounded-xl border border-gray-200">
            <button
              onClick={() => setActiveTab('assigned')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'assigned'
                  ? 'bg-white text-[#696cff] shadow-sm'
                  : 'text-[#697a8d] hover:text-[#566a7f]'
              }`}
            >
              <Briefcase size={14} />
              Tiến Trình Ứng Tuyển & Dạy Thử
            </button>
            <button
              onClick={() => setActiveTab('public')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'public'
                  ? 'bg-white text-[#696cff] shadow-sm'
                  : 'text-[#697a8d] hover:text-[#566a7f]'
              }`}
            >
              <Calendar size={14} />
              Bảng Tin Lớp Cần Gia Sư
            </button>
          </div>
        </div>
        )}

        {loading ? (
          <div className="text-center py-20 text-[#a1acb8] text-sm flex flex-col items-center gap-3">
            <Loader size={32} className="animate-spin text-[#696cff]" />
            Đang tải dữ liệu lớp học...
          </div>
        ) : error ? (
          <div className="p-4 bg-[#ffe0db] border border-[#ff3e1d]/40 rounded-xl text-center text-[#ff3e1d] text-xs font-semibold">
            {error}
          </div>
        ) : activeTab === 'assigned' ? (
          /* TRANG: LỚP ĐÃ ỨNG TUYỂN & TIẾN TRÌNH DẠY THỬ */
          assignedRequests.length === 0 && allSubmittedApps.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-16 text-center text-[#a1acb8] space-y-3">
              <Briefcase size={40} className="mx-auto text-gray-300" />
              <p className="text-sm font-semibold text-[#566a7f]">Bạn chưa ứng tuyển lớp nào.</p>
              <p className="text-xs text-gray-400">
                Hãy khám phá danh sách lớp cần gia sư để gửi đơn ứng tuyển phù hợp với lịch rảnh của bạn!
              </p>
              <div className="pt-1">
                <Link
                  to="/tutor/jobs"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#696cff] hover:bg-[#5f61e6] text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                >
                  <Search size={13} /> Xem danh sách lớp tuyển
                </Link>
              </div>
            </div>
          ) : (() => {
            type SubmittedAppStage = 'PENDING' | 'SELECTED' | 'OFFICIAL' | 'REJECTED';

            const getSubmittedAppStage = (app: any): SubmittedAppStage => {
              const req = app.tutorRequest || {};
              const assignedReq = assignedRequestById.get(app.tutorRequestId);
              const effectiveStatus = assignedReq?.status || req.status;
              const isSelectedForMe =
                assignedRequestIds.has(app.tutorRequestId) ||
                app.status === 'SELECTED_FOR_TRIAL' ||
                app.status === 'ACCEPTED';

              if (isSelectedForMe && effectiveStatus === 'MATCHED') return 'OFFICIAL';
              if (app.status === 'REJECTED' || effectiveStatus === 'CANCELLED') return 'REJECTED';
              if (isSelectedForMe) return 'SELECTED';
              return 'PENDING';
            };

            const SUBMITTED_STAGE_META: Record<SubmittedAppStage, { label: string; cls: string }> = {
              PENDING: { label: 'Chờ duyệt', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
              SELECTED: { label: 'Đã chọn / Chờ dạy thử', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
              OFFICIAL: { label: 'Đã chốt chính thức', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
              REJECTED: { label: 'Chưa phù hợp', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
            };

            const submittedCounts = allSubmittedApps.reduce(
              (acc, app) => {
                acc[getSubmittedAppStage(app)] += 1;
                return acc;
              },
              { PENDING: 0, SELECTED: 0, OFFICIAL: 0, REJECTED: 0 } as Record<SubmittedAppStage, number>,
            );

            type AssignedStage =
              | 'AWAITING_PARENT'
              | 'PENDING_DEPOSIT'
              | 'DEPOSIT_REVIEW'
              | 'AWAITING_TRIAL_SCHEDULE'
              | 'TRIALING'
              | 'TRIAL_DONE'
              | 'AWAITING_OFFICIAL'
              | 'MATCHED'
              | 'CANCELLED';

            const getAssignedStatus = (req: any): AssignedStage => {
              if (req.status === 'CANCELLED') return 'CANCELLED';
              if (req.status === 'MATCHED') return 'MATCHED';
              if (!req.depositPaid && !req.clientApprovedAt) return 'AWAITING_PARENT';
              if (!req.depositPaid && req.depositReceiptUrl) return 'DEPOSIT_REVIEW';
              if (!req.depositPaid && req.clientApprovedAt && req.status === 'CONSULTING') return 'PENDING_DEPOSIT';
              if (!req.depositPaid) return 'AWAITING_PARENT';
              if (req.trialCompleted && req.clientTrialPassed === true) return 'AWAITING_OFFICIAL';
              if (req.trialCompleted || req.clientTrialPassed === false) return 'TRIAL_DONE';
              // Không tự chuyển sang "Đang dạy thử" khi chưa tạo lịch dạy thử hoặc chưa chốt lịch dạy thử
              if (!req.trialScheduleClient && !req.trialDate) return 'AWAITING_TRIAL_SCHEDULE';
              if (req.trialScheduleTutor !== 'Đồng ý') return 'AWAITING_TRIAL_SCHEDULE';
              return 'TRIALING';
            };

            const statusCounts = assignedRequests.reduce(
              (acc, r) => {
                acc[getAssignedStatus(r)] += 1;
                return acc;
              },
              {
                AWAITING_PARENT: 0,
                PENDING_DEPOSIT: 0,
                DEPOSIT_REVIEW: 0,
                AWAITING_TRIAL_SCHEDULE: 0,
                TRIALING: 0,
                TRIAL_DONE: 0,
                AWAITING_OFFICIAL: 0,
                MATCHED: 0,
                CANCELLED: 0,
              } as Record<AssignedStage, number>,
            );

            const filteredAssigned = assignedRequests.filter((req) => {
              const q = assignedSearch.trim().toLowerCase();
              const matchSearch =
                !q ||
                (req.subject || '').toLowerCase().includes(q) ||
                (req.grade || '').toLowerCase().includes(q) ||
                (req.student?.fullName || '').toLowerCase().includes(q) ||
                (req.parent?.fullName || '').toLowerCase().includes(q) ||
                (req.parent?.district || '').toLowerCase().includes(q) ||
                (req.parent?.province || '').toLowerCase().includes(q) ||
                (req.scheduleNotes || '').toLowerCase().includes(q);
              const matchStatus = assignedStatusFilter === 'ALL' || getAssignedStatus(req) === assignedStatusFilter;
              return matchSearch && matchStatus;
            });

            const totalAssignedPages = Math.max(1, Math.ceil(filteredAssigned.length / pageSize));
            const safeAssignedPage = Math.min(assignedPage, totalAssignedPages);
            const assignedStart = (safeAssignedPage - 1) * pageSize;
            const pagedAssigned = filteredAssigned.slice(assignedStart, assignedStart + pageSize);
            const hasAssignedFilter = assignedSearch.trim() !== '' || assignedStatusFilter !== 'ALL';
            const cleanPart = (v?: string | null) => {
              const s = String(v || '').trim();
              if (!s || s.toLowerCase() === 'chưa cập nhật' || s.toLowerCase() === 'chưa rõ') return '';
              return s;
            };
            const formatReqArea = (req: any) =>
              [
                cleanPart(req?.district) || cleanPart(req?.parent?.district),
                cleanPart(req?.province) || cleanPart(req?.parent?.province),
              ]
                .filter(Boolean)
                .join(', ');

            const effectiveAppsTab: 'assigned' | 'submitted' =
              queryView === 'assigned' || queryView === 'submitted'
                ? queryView
                : initialAppsView
                  ? initialAppsView
                  : appsSubTab === 'submitted' && allSubmittedApps.length === 0 && assignedRequests.length > 0
                    ? 'assigned'
                    : appsSubTab;

            const filteredSubmitted = allSubmittedApps.filter((app) => {
              const stage = getSubmittedAppStage(app);
              if (submittedStatusFilter !== 'ALL' && stage !== submittedStatusFilter) return false;
              const q = submittedSearch.trim().toLowerCase();
              if (!q) return true;
              const req = app.tutorRequest || {};
              const area = formatReqArea(req).toLowerCase();
              return (
                (req.subject || '').toLowerCase().includes(q) ||
                (req.grade || '').toLowerCase().includes(q) ||
                (req.student?.grade || '').toLowerCase().includes(q) ||
                area.includes(q) ||
                (req.scheduleNotes || '').toLowerCase().includes(q)
              );
            });

            return (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-5 text-left">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {effectiveAppsTab === 'assigned'
                        ? 'Danh sách lớp được chọn ghép & dạy thử'
                        : 'Danh sách đơn ứng tuyển đã gửi'}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {effectiveAppsTab === 'assigned'
                        ? 'Nộp cọc VietQR, xác nhận lịch dạy thử và chốt lớp chính thức'
                        : 'Theo dõi các lớp bạn đã ứng tuyển và đang chờ trung tâm xét ghép'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchData}
                    disabled={loading}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-center disabled:opacity-60"
                  >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới
                  </button>
                </div>

                {effectiveAppsTab === 'assigned' ? (
                  <div className="space-y-4">
                    {/* Thanh lọc gọn sát trái */}
                    <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                        <div className="relative flex-1 min-w-[210px] max-w-sm">
                          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Tìm môn học, học sinh, phụ huynh, khu vực..."
                            value={assignedSearch}
                            onChange={(e) => {
                              setAssignedSearch(e.target.value);
                              setAssignedPage(1);
                            }}
                            className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                          />
                        </div>
                        <select
                          value={assignedStatusFilter}
                          onChange={(e) => {
                            setAssignedStatusFilter(e.target.value as any);
                            setAssignedPage(1);
                          }}
                          className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
                        >
                          <option value="ALL">Tất cả trạng thái ({assignedRequests.length})</option>
                          {statusCounts.AWAITING_PARENT > 0 && (
                            <option value="AWAITING_PARENT">Chờ PH duyệt hồ sơ ({statusCounts.AWAITING_PARENT})</option>
                          )}
                          <option value="PENDING_DEPOSIT">Chờ nộp cọc ({statusCounts.PENDING_DEPOSIT})</option>
                          <option value="DEPOSIT_REVIEW">Chờ duyệt bill cọc ({statusCounts.DEPOSIT_REVIEW})</option>
                          <option value="AWAITING_TRIAL_SCHEDULE">Chờ lên / chốt lịch dạy thử ({statusCounts.AWAITING_TRIAL_SCHEDULE})</option>
                          <option value="TRIALING">Đang dạy thử ({statusCounts.TRIALING})</option>
                          <option value="TRIAL_DONE">Đã dạy thử ({statusCounts.TRIAL_DONE})</option>
                          <option value="AWAITING_OFFICIAL">Chờ bạn chốt lớp ({statusCounts.AWAITING_OFFICIAL})</option>
                          {statusCounts.MATCHED > 0 && (
                            <option value="MATCHED">Đã chốt lớp ({statusCounts.MATCHED})</option>
                          )}
                          {statusCounts.CANCELLED > 0 && (
                            <option value="CANCELLED">Đã hủy ({statusCounts.CANCELLED})</option>
                          )}
                        </select>
                        {hasAssignedFilter && (
                          <button
                            type="button"
                            onClick={() => {
                              setAssignedSearch('');
                              setAssignedStatusFilter('ALL');
                              setAssignedPage(1);
                            }}
                            className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <RotateCcw size={12} /> Xóa lọc
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Bảng danh sách lớp được ghép */}
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                      {pagedAssigned.length === 0 ? (
                        <div className="p-12 text-center text-slate-400 text-xs">
                          {assignedRequests.length === 0
                            ? 'Chưa có lớp nào được chọn ghép. Bạn có thể xem tiến trình ở tab Đơn đã gửi.'
                            : 'Không tìm thấy lớp nào khớp bộ lọc hiện tại.'}
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse min-w-[820px]">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                <th className="py-3 px-4">Môn / Học sinh</th>
                                <th className="py-3 px-3">Liên hệ / Khu vực</th>
                                <th className="py-3 px-3">Lịch & Hình thức</th>
                                <th className="py-3 px-3 text-right">Thù lao / Cọc</th>
                                <th className="py-3 px-3 text-center">Trạng thái</th>
                                <th className="py-3 px-4 text-right">Thao tác</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                              {pagedAssigned.map((req) => {
                                const depositVal = Number(req.depositAmount || calculateDepositAmount(req.budgetPerSession, req.sessionsPerWeek || 2));
                                const isPaid = Boolean(req.depositPaid);
                                const status = getAssignedStatus(req);
                                const isSelected = queryDetailId === req.id;
                                const cleanArea = formatReqArea(req);

                                return (
                                  <tr
                                    key={req.id}
                                    onClick={() => setDetailRequestId(req.id)}
                                    className={`transition-colors cursor-pointer ${
                                      isSelected ? 'bg-indigo-50/50' : 'hover:bg-slate-50/80'
                                    }`}
                                  >
                                    <td className="py-3 px-4">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                                          {req.subject}
                                        </span>
                                        <span className="text-[11px] font-semibold text-slate-500">
                                          {req.student?.grade || req.grade}
                                        </span>
                                      </div>
                                      <p className="font-bold text-slate-800 mt-1 truncate max-w-[180px]">
                                        HS: {req.student?.fullName || '—'}
                                      </p>
                                    </td>

                                    <td className="py-3 px-3">
                                      <p className="font-semibold text-slate-700 truncate max-w-[170px]">
                                        {req.parent?.fullName || 'Phụ huynh'}
                                      </p>
                                      <p className="text-[11px] text-slate-400 truncate max-w-[170px] mt-0.5">
                                        {isPaid
                                          ? cleanPart(req.parent?.phone) || cleanArea || '—'
                                          : cleanArea || 'Ẩn SĐT (chờ cọc)'}
                                      </p>
                                    </td>

                                <td className="py-2.5 px-3">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                                        req.learningMode === 'ONLINE'
                                          ? 'bg-sky-50 text-sky-700'
                                          : 'bg-gray-100 text-gray-600'
                                      }`}
                                    >
                                      {req.learningMode === 'ONLINE' ? 'Online' : 'Offline'}
                                    </span>
                                    <span className="text-[11px] font-semibold text-[#566a7f]">
                                      {req.sessionsPerWeek || 2} b/tuần
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-gray-400 truncate max-w-[165px] mt-0.5" title={req.scheduleNotes || ''}>
                                    {req.scheduleNotes || 'Thỏa thuận'}
                                  </p>
                                </td>

                                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                  <p className="font-bold text-[#71dd37]">
                                    {Number(req.budgetPerSession || 0).toLocaleString()} đ/b
                                  </p>
                                  <p className={`text-[11px] mt-0.5 ${isPaid ? 'text-gray-400' : 'text-[#ffab00] font-semibold'}`}>
                                    Cọc: {depositVal.toLocaleString()} đ
                                  </p>
                                </td>

                                <td className="py-2.5 px-3 whitespace-nowrap">
                                  {status === 'AWAITING_PARENT' && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                      Chờ PH duyệt hồ sơ
                                    </span>
                                  )}
                                  {status === 'CANCELLED' && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                                      Đã đóng / Hủy
                                    </span>
                                  )}
                                  {status === 'MATCHED' && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      Đã chốt lớp
                                    </span>
                                  )}
                                  {status === 'PENDING_DEPOSIT' && (
                                    <div>
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#fff2d6] text-[#d97706]">
                                        Chờ nộp cọc
                                      </span>
                                      {req.depositRejectReason && (
                                        <p className="text-[10px] text-rose-600 font-semibold mt-0.5 max-w-[130px] truncate" title={req.depositRejectReason}>
                                          Bill bị từ chối
                                        </p>
                                      )}
                                    </div>
                                  )}
                                  {status === 'DEPOSIT_REVIEW' && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                                      Chờ duyệt cọc
                                    </span>
                                  )}
                                  {status === 'AWAITING_TRIAL_SCHEDULE' && (
                                    <div>
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                                        {req.trialScheduleClient || req.trialDate ? 'Chờ chốt lịch thử' : 'Chờ lên lịch thử'}
                                      </span>
                                      <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[135px]">
                                        {req.trialScheduleClient || req.trialDate ? 'PH đã đề xuất lịch' : 'Chờ PH đề xuất lịch'}
                                      </p>
                                    </div>
                                  )}
                                  {status === 'TRIALING' && (
                                    <div>
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#e7e7ff] text-[#696cff]">
                                        Đang dạy thử
                                      </span>
                                      {req.trialDate && (
                                        <p className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[130px]" title={req.trialScheduleClient || ''}>
                                          {req.trialStartTime ? `${req.trialStartTime} • ` : ''}{formatDate(req.trialDate)}
                                        </p>
                                      )}
                                    </div>
                                  )}
                                  {status === 'TRIAL_DONE' && (
                                    <div>
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#e8fadf] text-[#15803d]">
                                        Đã dạy thử
                                      </span>
                                      <p className="text-[10px] text-gray-400 mt-0.5">
                                        {req.tutorTrialNotes ? 'Đã gửi nhận xét' : 'Chưa nhận xét'}
                                      </p>
                                    </div>
                                  )}
                                  {status === 'AWAITING_OFFICIAL' && (
                                    <div>
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-sky-100 text-sky-700">
                                        {req.tutorOfficialAccepted === false ? 'Đã từ chối dạy tiếp' : 'Chờ bạn chốt lớp'}
                                      </span>
                                      <p className="text-[10px] text-sky-600 mt-0.5">
                                        PH đã đánh giá ĐẠT
                                      </p>
                                    </div>
                                  )}
                                </td>

                                <td className="py-2.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                  <div className="inline-flex items-center gap-1">
                                    {status === 'PENDING_DEPOSIT' && (
                                      <button
                                        type="button"
                                        title={req.depositRejectReason ? 'Gửi lại bill nộp cọc' : 'Nộp cọc nhận lớp (VietQR)'}
                                        onClick={() => {
                                          setDepositReceiptUrl('');
                                          setDepositingRequest(req);
                                        }}
                                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-200 transition-colors cursor-pointer"
                                      >
                                        <QrCode size={15} />
                                      </button>
                                    )}
                                    {status === 'TRIALING' && (() => {
                                      const check = canCompleteTrial(req);
                                      const isCompleting = completingTrialId === req.id;
                                      return (
                                        <button
                                          type="button"
                                          disabled={!check.ok || isCompleting}
                                          title={check.reason || 'Xác nhận đã dạy thử xong'}
                                          onClick={() => handleCompleteTrial(req.id)}
                                          className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-colors ${
                                            check.ok && !isCompleting
                                              ? 'bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border-emerald-200 cursor-pointer'
                                              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                          }`}
                                        >
                                          {isCompleting ? <Loader size={14} className="animate-spin" /> : <CheckCircle size={15} />}
                                        </button>
                                      );
                                    })()}
                                    {status === 'AWAITING_OFFICIAL' && req.tutorOfficialAccepted !== false && (
                                      <button
                                        type="button"
                                        disabled={submittingOfficial}
                                        title="Đồng ý nhận lớp chính thức"
                                        onClick={() => setAcceptOfficialReq(req)}
                                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 transition-colors cursor-pointer disabled:opacity-50"
                                      >
                                        <Check size={15} />
                                      </button>
                                    )}
                                    {status === 'TRIAL_DONE' && (
                                      <button
                                        type="button"
                                        title={req.tutorTrialNotes ? 'Sửa nhận xét dạy thử' : 'Gửi nhận xét dạy thử'}
                                        onClick={() => {
                                          setEvaluatingRequest(req);
                                          setTutorTrialNotes(req.tutorTrialNotes || '');
                                        }}
                                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-emerald-700 hover:text-white hover:bg-emerald-600 bg-emerald-50 border border-emerald-200 transition-colors cursor-pointer"
                                      >
                                        <FileText size={15} />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      title="Xem chi tiết lớp & tiến trình"
                                      onClick={() => setDetailRequestId(req.id)}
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
                  )}

                  {/* Phân trang Tab 1 */}
                  {filteredAssigned.length > 0 && (
                    <div className="px-4 py-2.5 border-t border-gray-100 bg-[#f8f9fa]/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#697a8d]">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span>
                          Hiển thị <strong>{assignedStart + 1}–{Math.min(assignedStart + pageSize, filteredAssigned.length)}</strong> / <strong>{filteredAssigned.length}</strong> lớp
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-[#697a8d]">
                          <span>Mỗi trang:</span>
                          <select
                            value={pageSize}
                            onChange={(e) => {
                              setPageSize(Number(e.target.value));
                              setAssignedPage(1);
                              setPublicPage(1);
                            }}
                            className="px-2 py-1 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-[#566a7f] outline-none focus:border-[#696cff] cursor-pointer"
                          >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                          </select>
                        </label>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={safeAssignedPage <= 1}
                          onClick={() => setAssignedPage((p) => Math.max(1, p - 1))}
                          className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                        >
                          <ChevronLeft size={13} />
                        </button>
                        {Array.from({ length: totalAssignedPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => setAssignedPage(page)}
                            className={`min-w-[26px] h-[26px] px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                              page === safeAssignedPage
                                ? 'bg-[#696cff] text-white'
                                : 'bg-white border border-gray-200 text-[#697a8d] hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={safeAssignedPage >= totalAssignedPages}
                          onClick={() => setAssignedPage((p) => Math.min(totalAssignedPages, p + 1))}
                          className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                        >
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Thanh tìm kiếm & lọc trạng thái cho đơn đã gửi */}
                    <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center gap-2.5">
                      <div className="relative flex-1 max-w-sm">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={submittedSearch}
                          onChange={(e) => setSubmittedSearch(e.target.value)}
                          placeholder="Tìm môn học, khu vực, lịch dự kiến..."
                          className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                        />
                      </div>
                      <select
                        value={submittedStatusFilter}
                        onChange={(e) => setSubmittedStatusFilter(e.target.value as any)}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
                      >
                        <option value="ALL">Tất cả trạng thái ({allSubmittedApps.length})</option>
                        <option value="PENDING">Chờ duyệt ({submittedCounts.PENDING})</option>
                        <option value="SELECTED">Đã chọn / Chờ dạy thử ({submittedCounts.SELECTED})</option>
                        <option value="OFFICIAL">Đã chốt chính thức ({submittedCounts.OFFICIAL})</option>
                        {submittedCounts.REJECTED > 0 && (
                          <option value="REJECTED">Chưa phù hợp ({submittedCounts.REJECTED})</option>
                        )}
                      </select>
                      {(submittedSearch.trim() !== '' || submittedStatusFilter !== 'ALL') && (
                        <button
                          type="button"
                          onClick={() => {
                            setSubmittedSearch('');
                            setSubmittedStatusFilter('ALL');
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <RotateCcw size={12} /> Xóa lọc
                        </button>
                      )}
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                      {filteredSubmitted.length === 0 ? (
                        <div className="p-12 text-center text-slate-400 text-xs">
                          {allSubmittedApps.length === 0
                            ? 'Chưa có đơn ứng tuyển nào.'
                            : 'Không tìm thấy đơn ứng tuyển khớp bộ lọc.'}
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse min-w-[820px]">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                <th className="py-3 px-4">Môn / Khối</th>
                                <th className="py-3 px-3">Khu vực & Hình thức</th>
                                <th className="py-3 px-3">Lịch dự kiến</th>
                                <th className="py-3 px-3 text-right">Thù lao</th>
                                <th className="py-3 px-3">Lời giới thiệu</th>
                                <th className="py-3 px-3 whitespace-nowrap">Ngày gửi</th>
                                <th className="py-3 px-4 text-center">Trạng thái</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                              {filteredSubmitted.map((app) => {
                                const req = app.tutorRequest || {};
                                const stage = getSubmittedAppStage(app);
                                const meta = SUBMITTED_STAGE_META[stage];
                                const locationLabel = formatReqArea(req) || '—';
                                return (
                                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                                    <td className="py-3 px-4 whitespace-nowrap">
                                      <div className="flex items-center gap-1.5">
                                        <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                                          {req.subject || '—'}
                                        </span>
                                        <span className="text-[11px] font-semibold text-slate-500">
                                          {req.student?.grade || req.grade || ''}
                                        </span>
                                      </div>
                                      <div className="text-[10px] text-slate-400 mt-0.5">
                                        {req.sessionsPerWeek || 2} buổi/tuần
                                      </div>
                                    </td>
                                    <td className="py-3 px-3">
                                      <div className="text-slate-700 font-medium truncate max-w-[160px]" title={locationLabel}>
                                        {locationLabel}
                                      </div>
                                      <span className="inline-block mt-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-600">
                                        {req.learningMode === 'ONLINE' ? 'Online' : 'Tại nhà'}
                                      </span>
                                    </td>
                                    <td className="py-3 px-3 text-[11px] text-slate-500 max-w-[170px] truncate" title={req.scheduleNotes || ''}>
                                      {req.scheduleNotes || '—'}
                                    </td>
                                    <td className="py-3 px-3 text-right whitespace-nowrap font-bold text-emerald-600 font-mono">
                                      {req.budgetPerSession ? `${Number(req.budgetPerSession).toLocaleString('vi-VN')} đ/b` : '—'}
                                    </td>
                                    <td className="py-3 px-3 text-[11px] text-slate-500 max-w-[180px] truncate" title={app.coverLetter || ''}>
                                      {app.coverLetter || '—'}
                                    </td>
                                    <td className="py-3 px-3 whitespace-nowrap text-[11px] text-slate-500">
                                      {app.appliedAt ? formatDate(app.appliedAt) : '—'}
                                    </td>
                                    <td className="py-3 px-4 text-center whitespace-nowrap">
                                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.cls}`}>
                                        {meta.label}
                                      </span>
                                      {stage === 'SELECTED' && (
                                        <div className="mt-1">
                                          <Link
                                            to={`/tutor/trials?detailId=${app.tutorRequestId}`}
                                            className="text-[10px] font-bold text-indigo-600 hover:underline"
                                          >
                                            Xem tiến trình →
                                          </Link>
                                        </div>
                                      )}
                                      {stage === 'OFFICIAL' && (
                                        <div className="mt-1">
                                          <Link
                                            to="/tutor/classes"
                                            className="text-[10px] font-bold text-emerald-700 hover:underline"
                                          >
                                            Xem lớp học →
                                          </Link>
                                        </div>
                                      )}
                                      {app.note && (
                                        <div className="text-[10px] text-slate-400 mt-0.5 max-w-[130px] truncate mx-auto" title={app.note}>
                                          {app.note}
                                        </div>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })()
        ) : (
          /* TAB 2: BẢNG TIN TUYỂN DỤNG CÔNG KHAI — COMPACT TABLE + PAGINATION */
          (() => {
            const splitSubjects = (raw?: string | null) =>
              String(raw || '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
            const uniqueSubjects = Array.from(
              new Set(publicRequests.flatMap((r) => splitSubjects(r.subject))),
            );
            const filteredPublic = publicRequests.filter((req) => {
              const reqProvince = req.province || req.parent?.province || '';
              const reqDistrict = req.district || req.parent?.district || '';
              const isOnline = (req.learningMode || 'OFFLINE') === 'ONLINE';
              const q = jobSearch.trim().toLowerCase();
              const matchSearch =
                !q ||
                (req.subject || '').toLowerCase().includes(q) ||
                (req.grade || '').toLowerCase().includes(q) ||
                reqDistrict.toLowerCase().includes(q) ||
                reqProvince.toLowerCase().includes(q) ||
                (req.scheduleNotes || '').toLowerCase().includes(q);
              const matchSubject =
                jobSubjectFilter === 'ALL' ||
                splitSubjects(req.subject).some(
                  (s) => s.toLowerCase() === jobSubjectFilter.toLowerCase(),
                );
              const matchMode = jobModeFilter === 'ALL' || (req.learningMode || 'OFFLINE') === jobModeFilter;
              const minVal = Number(jobMinRate || 0);
              const matchRate = !minVal || Number(req.budgetPerSession || 0) >= minVal;
              const matchProvince =
                jobProvinceFilter === 'ALL' ||
                isOnline ||
                normalizeProvinceName(reqProvince) === normalizeProvinceName(jobProvinceFilter);
              const matchDistrict =
                jobDistrictFilter === 'ALL' ||
                isOnline ||
                isSameAreaText(reqDistrict, jobDistrictFilter);
              const matchMyArea = (() => {
                if (!onlyMyArea) return true;
                if (isOnline) return true;
                if (!tutorArea.province) return true;
                const sameProv = normalizeProvinceName(reqProvince) === normalizeProvinceName(tutorArea.province);
                if (!sameProv) return false;
                if (tutorArea.teachingAreas.length === 0) return true;
                return tutorArea.teachingAreas.some((area) => isSameAreaText(area, reqDistrict));
              })();
              return matchSearch && matchSubject && matchMode && matchRate && matchProvince && matchDistrict && matchMyArea;
            });

            const totalPublicPages = Math.max(1, Math.ceil(filteredPublic.length / pageSize));
            const safePublicPage = Math.min(publicPage, totalPublicPages);
            const publicStart = (safePublicPage - 1) * pageSize;
            const pagedPublic = filteredPublic.slice(publicStart, publicStart + pageSize);
            const hasPublicFilter =
              jobSearch.trim() !== '' ||
              jobSubjectFilter !== 'ALL' ||
              jobModeFilter !== 'ALL' ||
              jobMinRate !== '' ||
              jobProvinceFilter !== 'ALL' ||
              jobDistrictFilter !== 'ALL' ||
              onlyMyArea;

            return (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
                {/* Header trong card */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Danh sách lớp cần gia sư</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Tìm kiếm các lớp tuyển đã được trung tâm kiểm duyệt và gửi đơn ứng tuyển phù hợp
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchData}
                    disabled={loading}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-center disabled:opacity-60"
                  >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới
                  </button>
                </div>

                {/* Khung bộ lọc gọn bên trong card */}
                <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 space-y-2.5">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Tìm môn, khối lớp, quận/huyện, lịch..."
                        value={jobSearch}
                        onChange={(e) => {
                          setJobSearch(e.target.value);
                          setPublicPage(1);
                        }}
                        className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={jobSubjectFilter}
                        onChange={(e) => {
                          setJobSubjectFilter(e.target.value);
                          setPublicPage(1);
                        }}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
                      >
                        <option value="ALL">Tất cả môn học</option>
                        {uniqueSubjects.map((s) => (
                          <option key={String(s)} value={String(s)}>{String(s)}</option>
                        ))}
                      </select>
                      <select
                        value={jobModeFilter}
                        onChange={(e) => {
                          setJobModeFilter(e.target.value);
                          setPublicPage(1);
                        }}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
                      >
                        <option value="ALL">Mọi hình thức</option>
                        <option value="OFFLINE">Tại nhà (Offline)</option>
                        <option value="ONLINE">Trực tuyến (Online)</option>
                      </select>
                      <select
                        value={jobMinRate}
                        onChange={(e) => {
                          setJobMinRate(e.target.value);
                          setPublicPage(1);
                        }}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
                      >
                        <option value="">Mọi mức thù lao</option>
                        <option value="150000">Từ 150.000đ/buổi</option>
                        <option value="200000">Từ 200.000đ/buổi</option>
                        <option value="250000">Từ 250.000đ/buổi</option>
                        <option value="300000">Từ 300.000đ/buổi</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                    <div className="flex flex-wrap items-center gap-2">
                      <LocationSelector
                        province={jobProvinceFilter}
                        district={jobDistrictFilter}
                        onProvinceChange={(val) => {
                          setJobProvinceFilter(val);
                          setPublicPage(1);
                        }}
                        onDistrictChange={(val) => {
                          setJobDistrictFilter(val);
                          setPublicPage(1);
                        }}
                        showAllOption
                        compact
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!tutorArea.province) {
                            toast('Hãy cập nhật Tỉnh/Thành phố trong Hồ sơ năng lực trước nhé!');
                            return;
                          }
                          setOnlyMyArea((prev) => !prev);
                          setPublicPage(1);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                          onlyMyArea
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                        title={
                          tutorArea.province
                            ? `Hiện lớp Online toàn quốc & lớp Offline tại ${tutorArea.province}${
                                tutorArea.teachingAreas.length ? ` (${tutorArea.teachingAreas.join(', ')})` : ''
                              }`
                            : 'Chưa khai báo khu vực dạy trong hồ sơ'
                        }
                      >
                        <MapPin size={13} />
                        Phù hợp khu vực của tôi
                      </button>

                      {hasPublicFilter && (
                        <button
                          type="button"
                          onClick={() => {
                            setJobSearch('');
                            setJobSubjectFilter('ALL');
                            setJobModeFilter('ALL');
                            setJobMinRate('');
                            setJobProvinceFilter('ALL');
                            setJobDistrictFilter('ALL');
                            setOnlyMyArea(false);
                            setPublicPage(1);
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <RotateCcw size={12} /> Xóa lọc
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bảng tin lớp tuyển gọn 7 cột */}
                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  {pagedPublic.length === 0 ? (
                    <div className="p-14 text-center text-[#a1acb8] text-xs">
                      Không tìm thấy lớp tuyển nào khớp bộ lọc hiện tại.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[820px]">
                        <thead>
                          <tr className="bg-[#f8f9fa] border-b border-gray-100 text-[11px] font-bold uppercase tracking-wider text-[#8592a3]">
                            <th className="py-2.5 px-4">Môn / Khối</th>
                            <th className="py-2.5 px-3">Khu vực & Hình thức</th>
                            <th className="py-2.5 px-3">Lịch học dự kiến</th>
                            <th className="py-2.5 px-3 text-center">Buổi/tuần</th>
                            <th className="py-2.5 px-3 text-right">Thù lao</th>
                            <th className="py-2.5 px-3 text-right">Cọc nhận lớp</th>
                            <th className="py-2.5 px-4 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-xs">
                          {pagedPublic.map((req) => (
                            <tr
                              key={req.id}
                              onClick={() => setDetailRequestId(req.id)}
                              className={`transition-colors cursor-pointer ${
                                queryDetailId === req.id ? 'bg-[#e7e7ff]/35' : 'hover:bg-slate-50/80'
                              }`}
                            >
                              <td className="py-2.5 px-4">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#e7e7ff] text-[#696cff]">
                                    {req.subject}
                                  </span>
                                  <span className="font-semibold text-[#566a7f]">
                                    {req.student?.grade || req.grade}
                                  </span>
                                </div>
                                {req.requirements && (
                                  <p className="text-[11px] text-gray-400 truncate max-w-[210px] mt-0.5" title={req.requirements}>
                                    {req.requirements}
                                  </p>
                                )}
                              </td>

                              <td className="py-2.5 px-3">
                                <p className="font-medium text-[#566a7f] truncate max-w-[170px]">
                                  {(req.learningMode || 'OFFLINE') === 'ONLINE'
                                    ? 'Toàn quốc'
                                    : [req.district || req.parent?.district || 'Hà Nội', req.province || req.parent?.province].filter(Boolean).join(', ')}
                                </p>
                                <span
                                  className={`inline-block mt-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded ${
                                    req.learningMode === 'ONLINE'
                                      ? 'bg-sky-50 text-sky-700'
                                      : 'bg-gray-100 text-gray-600'
                                  }`}
                                >
                                  {req.learningMode === 'ONLINE' ? 'Online' : 'Tại nhà'}
                                </span>
                              </td>

                              <td className="py-2.5 px-3">
                                <p className="text-[#566a7f] truncate max-w-[170px]" title={req.scheduleNotes || ''}>
                                  {req.scheduleNotes || 'Thỏa thuận'}
                                </p>
                              </td>

                              <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#e8fadf] text-[#15803d]">
                                  {req.sessionsPerWeek || 2} buổi
                                </span>
                              </td>

                              <td className="py-2.5 px-3 text-right whitespace-nowrap font-bold text-[#71dd37]">
                                {Number(req.budgetPerSession || 0).toLocaleString()} đ/b
                              </td>

                              <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                <div className="font-semibold text-[#d97706]">
                                  {Number(req.depositAmount || calculateDepositAmount(req.budgetPerSession, req.sessionsPerWeek || 2)).toLocaleString('vi-VN')} đ
                                </div>
                                <div className="text-[10px] text-slate-400">Cọc tháng đầu tiên</div>
                              </td>

                              <td className="py-2.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    title="Xem chi tiết lớp tuyển"
                                    onClick={() => setDetailRequestId(req.id)}
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                  >
                                    <Eye size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={Boolean(req.hasApplied || req.conflictReason)}
                                    title={req.conflictReason || (req.hasApplied ? 'Bạn đã ứng tuyển lớp này' : 'Gửi đơn ứng tuyển')}
                                    onClick={() => {
                                      if (req.hasApplied || req.conflictReason) return;
                                      setApplyingRequest(req);
                                      setCoverLetter('');
                                    }}
                                    className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-all ${
                                      req.hasApplied
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 cursor-default'
                                        : req.conflictReason
                                          ? 'bg-amber-50 text-amber-700 border-amber-200 cursor-not-allowed'
                                          : 'bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white border-indigo-200 cursor-pointer'
                                    }`}
                                  >
                                    {req.hasApplied ? (
                                      <CheckCircle size={15} />
                                    ) : req.conflictReason ? (
                                      <Clock size={15} />
                                    ) : (
                                      <Send size={15} />
                                    )}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Phân trang Tab 2 */}
                  {filteredPublic.length > 0 && (
                    <div className="px-4 py-2.5 border-t border-gray-100 bg-[#f8f9fa]/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#697a8d]">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span>
                          Hiển thị <strong>{publicStart + 1}–{Math.min(publicStart + pageSize, filteredPublic.length)}</strong> / <strong>{filteredPublic.length}</strong> lớp tuyển
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-[#697a8d]">
                          <span>Mỗi trang:</span>
                          <select
                            value={pageSize}
                            onChange={(e) => {
                              setPageSize(Number(e.target.value));
                              setAssignedPage(1);
                              setPublicPage(1);
                            }}
                            className="px-2 py-1 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-[#566a7f] outline-none focus:border-[#696cff] cursor-pointer"
                          >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                          </select>
                        </label>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={safePublicPage <= 1}
                          onClick={() => setPublicPage((p) => Math.max(1, p - 1))}
                          className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                        >
                          <ChevronLeft size={13} />
                        </button>
                        {Array.from({ length: totalPublicPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => setPublicPage(page)}
                            className={`min-w-[26px] h-[26px] px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                              page === safePublicPage
                                ? 'bg-[#696cff] text-white'
                                : 'bg-white border border-gray-200 text-[#697a8d] hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={safePublicPage >= totalPublicPages}
                          onClick={() => setPublicPage((p) => Math.min(totalPublicPages, p + 1))}
                          className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                        >
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()
        )}
      </div>

      {/* CENTERED DETAIL MODAL (Synced with ?detailId=... for BOTH tabs, portaled to body) */}
      {(() => {
        if (!queryDetailId) return null;
        const assignedDetail = activeTab === 'assigned'
          ? assignedRequests.find((r) => r.id === queryDetailId)
          : null;
        const publicDetail = activeTab === 'public'
          ? publicRequests.find((r) => r.id === queryDetailId)
          : null;

        if (!assignedDetail && !publicDetail) return null;

        if (publicDetail) {
          const depositVal = Number(publicDetail.depositAmount || calculateDepositAmount(publicDetail.budgetPerSession, publicDetail.sessionsPerWeek || 2));
          const locationText =
            (publicDetail.learningMode || 'OFFLINE') === 'ONLINE'
              ? 'Toàn quốc (Học trực tuyến)'
              : [publicDetail.district || publicDetail.parent?.district || 'Hà Nội', publicDetail.province || publicDetail.parent?.province].filter(Boolean).join(', ');
          const modeLabel = publicDetail.learningMode === 'ONLINE' ? 'Trực tuyến' : 'Tại nhà';
          return createPortal(
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
              <div
                className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
                onClick={() => setDetailRequestId(null)}
              />
              <div className="relative z-10 w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200/80 max-h-[90vh] flex flex-col overflow-hidden text-left font-sans text-slate-700">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {publicDetail.subject}
                      </span>
                      <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-slate-100 text-slate-600">
                        {publicDetail.student?.grade || publicDetail.grade}
                      </span>
                      {publicDetail.createdAt && (
                        <span className="text-[11px] text-slate-400">
                          Đăng ngày {formatDate(publicDetail.createdAt)}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-800 mt-1.5 leading-snug">
                      Chi Tiết Lớp Tuyển
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {publicDetail.subject} — {publicDetail.student?.grade || publicDetail.grade}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailRequestId(null)}
                    aria-label="Đóng"
                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-xs">
                  {/* Compact 4-stat summary strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/70">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700/80">Thù lao/buổi</p>
                      <p className="text-sm font-black text-emerald-700 mt-0.5 font-mono">
                        {Number(publicDetail.budgetPerSession || 0).toLocaleString('vi-VN')} đ
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/70">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700/80">Cọc nhận lớp</p>
                      <p className="text-sm font-black text-amber-700 mt-0.5 font-mono">
                        {depositVal.toLocaleString('vi-VN')} đ
                      </p>
                      <p className="text-[10px] text-amber-700/80 mt-0.5">Chỉ đóng tháng đầu tiên</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Tần suất</p>
                      <p className="text-sm font-extrabold text-slate-800 mt-0.5">
                        {publicDetail.sessionsPerWeek || 2} buổi/tuần
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Hình thức</p>
                      <p className="text-sm font-extrabold text-slate-800 mt-0.5">
                        {modeLabel}
                      </p>
                    </div>
                  </div>

                  {/* 2-col info grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-1">
                      <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                        <MapPin size={13} className="text-indigo-500" /> Khu vực giảng dạy
                      </p>
                      <p className="text-xs font-semibold text-slate-800">{locationText}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-1">
                      <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                        <Clock size={13} className="text-amber-500" /> Lịch học dự kiến
                      </p>
                      <p className="text-xs font-medium text-slate-700 leading-relaxed whitespace-pre-line">
                        {publicDetail.scheduleNotes || 'Thỏa thuận linh hoạt cùng gia đình.'}
                      </p>
                    </div>
                  </div>

                  {/* Preferences chips if any */}
                  {(publicDetail.tutorTypePref || publicDetail.tutorGenderPref) && (
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="text-slate-400 font-semibold">Ưu tiên gia sư:</span>
                      {publicDetail.tutorTypePref && (
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200/70">
                          {publicDetail.tutorTypePref === 'TEACHER'
                            ? 'Giáo viên'
                            : publicDetail.tutorTypePref === 'STUDENT'
                              ? 'Sinh viên'
                              : 'Không yêu cầu đối tượng'}
                        </span>
                      )}
                      {publicDetail.tutorGenderPref && (
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200/80">
                          {publicDetail.tutorGenderPref === 'MALE'
                            ? 'Nam'
                            : publicDetail.tutorGenderPref === 'FEMALE'
                              ? 'Nữ'
                              : 'Không yêu cầu giới tính'}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Yêu cầu chi tiết */}
                  <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-1.5">
                    <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                      <FileText size={13} className="text-indigo-500" /> Yêu cầu của gia đình
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      {publicDetail.requirements || 'Không có yêu cầu đặc biệt.'}
                    </p>
                  </div>

                  {/* Schedule conflict warning banner */}
                  {publicDetail.conflictReason && !publicDetail.hasApplied && (
                    <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                      <AlertCircle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Không thể ứng tuyển:</strong> {publicDetail.conflictReason}
                      </span>
                    </div>
                  )}

                  {/* Privacy note */}
                  <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-indigo-50/60 border border-indigo-100 text-[11px] text-indigo-800/90">
                    <ShieldAlert size={14} className="text-indigo-500 shrink-0 mt-0.5" />
                    <span>
                      Số điện thoại và địa chỉ chi tiết của phụ huynh sẽ được mở khóa sau khi bạn được chọn nhận lớp và hoàn tất nộp cọc cam kết.
                    </span>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailRequestId(null)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold rounded-xl cursor-pointer transition-colors"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(publicDetail.hasApplied || publicDetail.conflictReason)}
                    title={publicDetail.conflictReason || undefined}
                    onClick={() => {
                      if (publicDetail.hasApplied || publicDetail.conflictReason) return;
                      setApplyingRequest(publicDetail);
                      setCoverLetter('');
                    }}
                    className={`px-5 py-2 text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1.5 ${
                      publicDetail.hasApplied
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                        : publicDetail.conflictReason
                          ? 'bg-amber-50 text-amber-700 border border-amber-200 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-xs'
                    }`}
                  >
                    {publicDetail.hasApplied ? (
                      <>
                        <CheckCircle size={14} /> Đã ứng tuyển
                      </>
                    ) : publicDetail.conflictReason ? (
                      <>
                        <Clock size={14} /> Trùng lịch
                      </>
                    ) : (
                      <>
                        <Send size={14} /> Gửi đơn ứng tuyển
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          );
        }

        const detailReq = assignedDetail!;
        const depositVal = Number(detailReq.depositAmount || calculateDepositAmount(detailReq.budgetPerSession, detailReq.sessionsPerWeek || 2));
        const isPaid = Boolean(detailReq.depositPaid);

        return createPortal(
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
              onClick={() => setDetailRequestId(null)}
            />
            <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200/80 max-h-[90vh] flex flex-col overflow-hidden text-left font-sans text-[#566a7f]">
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-3 bg-[#f8f9fa]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 text-[11px] font-black rounded-md bg-[#e7e7ff] text-[#696cff]">
                      {detailReq.subject}
                    </span>
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-md bg-gray-200/70 text-[#566a7f]">
                      {detailReq.student?.grade || detailReq.grade}
                    </span>
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-md bg-[#fff2d6] text-[#d97706]">
                      {detailReq.sessionsPerWeek || 2} buổi/tuần
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-800 mt-1.5">
                    Chi Tiết Lớp Được Chọn
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Học sinh: <strong>{detailReq.student?.fullName || '—'}</strong> • Thù lao:{' '}
                    <strong className="text-emerald-600">{Number(detailReq.budgetPerSession || 0).toLocaleString('vi-VN')} đ/buổi</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailRequestId(null)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-200/60 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
                {/* Trạng thái cọc */}
                <div className="p-4 rounded-xl bg-[#f8f9fa] border border-gray-200/80 space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white shadow-sm shrink-0 ${
                        isPaid ? 'bg-[#71dd37]' : 'bg-[#ffab00]'
                      }`}
                    >
                      {isPaid ? <Check size={18} /> : <QrCode size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Trạng thái cam kết</p>
                      <p className="text-xs font-bold text-[#566a7f]">
                        {detailReq.status === 'CANCELLED'
                          ? 'Yêu cầu lớp học đã đóng / hủy'
                          : detailReq.status === 'MATCHED'
                            ? 'Đã chốt mở lớp chính thức'
                            : isPaid
                              ? `Đã xác nhận cọc — Mở khóa liên hệ (${detailReq.depositPaidAt ? formatDate(detailReq.depositPaidAt) : 'vừa xong'})`
                              : !detailReq.clientApprovedAt
                                ? 'Đang chờ Phụ huynh duyệt hồ sơ trước khi nộp cọc'
                                : detailReq.depositReceiptUrl
                                  ? 'Đã gửi ảnh bill — Đang chờ Admin xác nhận'
                                  : `Chờ nộp cọc: ${depositVal.toLocaleString()} đ`}
                      </p>
                    </div>
                  </div>
                  {!isPaid && !detailReq.clientApprovedAt && detailReq.status !== 'CANCELLED' && (
                    <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-[11px] text-sky-800">
                      Hồ sơ của bạn đã được Trung tâm đề xuất tới Phụ huynh. Nút <strong>Nộp cọc VietQR</strong> sẽ tự động mở ngay khi Phụ huynh duyệt chọn bạn.
                    </div>
                  )}
                  {!isPaid && detailReq.depositRejectReason && detailReq.clientApprovedAt && detailReq.status === 'CONSULTING' && (
                    <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700">
                      <strong>Bill trước bị từ chối:</strong> {detailReq.depositRejectReason}
                    </div>
                  )}
                  {!isPaid && !detailReq.depositReceiptUrl && detailReq.clientApprovedAt && detailReq.status === 'CONSULTING' && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setDepositReceiptUrl('');
                          setDepositingRequest(detailReq);
                        }}
                        className="flex-1 px-3 py-2 bg-[#696cff] hover:bg-[#5f61e6] text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <QrCode size={14} /> {detailReq.depositRejectReason ? 'Gửi lại bill nộp cọc' : 'Nhận Lớp & Nộp Cọc'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectModal({ isOpen: true, requestId: detailReq.id, reason: '' })}
                        className="px-3.5 py-2 bg-white hover:bg-rose-50 border border-gray-300 hover:border-rose-200 text-gray-600 hover:text-rose-600 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                      >
                        Từ chối
                      </button>
                    </div>
                  )}
                  {!isPaid && !detailReq.depositReceiptUrl && !detailReq.clientApprovedAt && detailReq.status === 'CONSULTING' && (
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => setRejectModal({ isOpen: true, requestId: detailReq.id, reason: '' })}
                        className="px-3.5 py-2 bg-white hover:bg-rose-50 border border-gray-300 hover:border-rose-200 text-gray-600 hover:text-rose-600 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                      >
                        Từ chối đề xuất này
                      </button>
                    </div>
                  )}
                  {!isPaid && detailReq.depositReceiptUrl && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3">
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-white border border-amber-200 shrink-0">
                        <SecureImage src={detailReq.depositReceiptUrl} alt="Bill nộp cọc" className="w-full h-full object-cover" />
                      </div>
                      <div className="text-[11px] text-amber-800">
                        <strong className="block">Đang chờ Admin đối soát biên lai</strong>
                        SĐT & địa chỉ phụ huynh sẽ mở khóa ngay khi Admin xác nhận đã nhận tiền cọc.
                      </div>
                    </div>
                  )}
                </div>

                {/* Thông tin phụ huynh */}
                <div className="p-4 rounded-xl bg-white border border-gray-200/80 space-y-2.5">
                  <p className="font-bold text-[#566a7f] flex items-center gap-1.5 border-b border-gray-100 pb-2">
                    <UserCheck size={14} className="text-[#696cff]" /> Thông tin Phụ huynh
                  </p>
                  <p><span className="text-gray-400">Họ tên PH:</span> <strong className="text-[#566a7f]">{detailReq.parent?.fullName || '—'}</strong></p>
                  <p className="flex items-center gap-2 flex-wrap">
                    <span className="text-gray-400">Số điện thoại:</span>
                    {isPaid ? (
                      <a
                        href={`tel:${detailReq.parent?.phone}`}
                        className="font-bold text-[#696cff] bg-[#e7e7ff] px-2 py-0.5 rounded inline-flex items-center gap-1"
                      >
                        <Phone size={12} /> {detailReq.parent?.phone}
                      </a>
                    ) : (
                      <span className="text-gray-400 italic font-mono bg-gray-100 px-2 py-0.5 rounded">
                        *** (Mở sau khi nộp cọc)
                      </span>
                    )}
                  </p>
                  <p className="flex items-start gap-1.5">
                    <span className="text-gray-400 shrink-0">Địa chỉ:</span>
                    <span className="font-medium text-[#566a7f]">
                      {(() => {
                        if (detailReq.learningMode === 'ONLINE') {
                          return 'Học trực tuyến (Online)';
                        }
                        const clean = (v?: string | null) => {
                          const s = (v || '').trim();
                          return s && s.toLowerCase() !== 'chưa cập nhật' ? s : '';
                        };
                        const reqAddr = clean(detailReq.address) || clean(detailReq.parent?.address);
                        const dist = clean(detailReq.district) || clean(detailReq.parent?.district);
                        const prov = clean(detailReq.province) || clean(detailReq.parent?.province);
                        const areaStr = [dist, prov].filter(Boolean).join(', ');
                        if (isPaid) {
                          return [reqAddr, areaStr].filter(Boolean).join(', ') || 'Chưa cập nhật địa chỉ cụ thể';
                        }
                        return areaStr ? `${areaStr} ***` : 'Chưa cập nhật khu vực ***';
                      })()}
                    </span>
                  </p>
                </div>

                {/* Lịch học & Yêu cầu */}
                <div className="p-4 rounded-xl bg-white border border-gray-200/80 space-y-2.5">
                  <p className="font-bold text-[#566a7f] flex items-center gap-1.5 border-b border-gray-100 pb-2">
                    <Clock size={14} className="text-[#ffab00]" /> Lịch học & Yêu cầu gia đình
                  </p>
                  <p><span className="text-gray-400">Lịch mong muốn:</span> <strong className="text-[#566a7f]">{detailReq.scheduleNotes || 'Thỏa thuận'}</strong></p>
                  <p><span className="text-gray-400">Hình thức:</span> <strong className="text-[#566a7f]">{detailReq.learningMode || 'OFFLINE'}</strong></p>
                  <p><span className="text-gray-400">Lưu ý:</span> <span className="text-gray-600">{detailReq.requirements || 'Không có'}</span></p>
                </div>

                {/* Giai đoạn dạy thử */}
                {isPaid && (
                  <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#71dd37]/40 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-green-200/60 pb-2.5">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={15} className="text-[#71dd37]" />
                        <h4 className="font-black text-xs text-[#166534]">Giai Đoạn Dạy Thử & Đánh Giá</h4>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#15803d] border border-green-200">
                        {detailReq.trialCompleted
                          ? 'Đã hoàn thành'
                          : detailReq.clientTrialPassed === false
                            ? 'PH đánh giá chưa đạt'
                            : detailReq.trialScheduleTutor === 'Đồng ý'
                              ? 'Đã chốt lịch dạy thử'
                              : detailReq.trialScheduleClient || detailReq.trialDate
                                ? 'Đang hẹn lịch'
                                : 'Chờ PH đề xuất lịch'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <p className="text-gray-500 font-medium">Lịch Phụ huynh đề xuất:</p>
                        <p className="font-bold text-[#15803d] mt-0.5">
                          {detailReq.trialScheduleClient || 'Phụ huynh đang chuẩn bị đề xuất lịch thử...'}
                        </p>
                        {detailReq.trialDate && (
                          <p className="text-[11px] text-[#696cff] font-semibold mt-0.5">
                            📅 {detailReq.trialStartTime ? `${detailReq.trialStartTime}${detailReq.trialEndTime ? ` – ${detailReq.trialEndTime}` : ''} • ` : ''}
                            {formatDate(detailReq.trialDate)}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-gray-500 font-medium">Phản hồi của bạn:</p>
                        <p className="font-bold text-[#566a7f] mt-0.5">
                          {detailReq.trialScheduleTutor || 'Chưa phản hồi'}
                        </p>
                      </div>
                    </div>

                    {!detailReq.trialCompleted && detailReq.clientTrialPassed === null ? (() => {
                      const hasParentTrialProposal = Boolean(detailReq.trialScheduleClient || detailReq.trialDate);
                      if (!hasParentTrialProposal) {
                        return (
                          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
                            <Clock size={14} className="text-amber-600 shrink-0 mt-0.5" />
                            <span>
                              Đang chờ phụ huynh đề xuất ngày &amp; giờ buổi dạy thử. Sau khi phụ huynh gửi lịch, các nút{' '}
                              <strong>Đồng Ý Lịch</strong> / <strong>Đề Xuất Đổi Lịch</strong> sẽ được mở.
                            </span>
                          </div>
                        );
                      }
                      return (
                      <div className="space-y-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {detailReq.trialScheduleTutor === 'Đồng ý' ? (
                            <span className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-lg inline-flex items-center gap-1">
                              <CheckCircle size={13} /> Đã đồng ý lịch
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={agreeingTrialId === detailReq.id}
                              onClick={() => handleAgreeTrialSchedule(detailReq.id)}
                              className="px-3 py-1.5 bg-[#71dd37] hover:bg-[#64c830] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1 cursor-pointer"
                            >
                              {agreeingTrialId === detailReq.id ? <Loader size={13} className="animate-spin" /> : <Check size={13} />} Đồng Ý Lịch
                            </button>
                          )}
                          {detailReq.trialScheduleTutor !== 'Đồng ý' && (
                            <button
                              type="button"
                              disabled={agreeingTrialId === detailReq.id}
                              onClick={() => {
                                setReschedulingRequest(detailReq);
                                setCounterSchedule('');
                              }}
                              className="px-3 py-1.5 bg-white hover:bg-gray-50 disabled:opacity-50 border border-gray-300 text-gray-700 text-xs font-semibold rounded-lg transition-all cursor-pointer"
                            >
                              Đề Xuất Đổi Lịch
                            </button>
                          )}
                          {(() => {
                            const check = canCompleteTrial(detailReq);
                            const isCompleting = completingTrialId === detailReq.id;
                            return (
                              <button
                                type="button"
                                disabled={!check.ok || isCompleting}
                                title={check.reason}
                                onClick={() => handleCompleteTrial(detailReq.id)}
                                className={`px-3 py-1.5 text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1 ${
                                  check.ok && !isCompleting
                                    ? 'bg-[#696cff] hover:bg-[#5f61e6] text-white cursor-pointer'
                                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                }`}
                              >
                                {isCompleting ? <Loader size={13} className="animate-spin" /> : <CheckCircle size={13} />} Xác Nhận Đã Dạy Thử Xong
                              </button>
                            );
                          })()}
                        </div>
                        {!canCompleteTrial(detailReq).ok && (
                          <p className="text-[11px] text-amber-700 font-medium">
                            ⏳ {canCompleteTrial(detailReq).reason}
                          </p>
                        )}
                      </div>
                      );
                    })() : (
                      <div className="space-y-3 pt-1">
                        <span
                          className={`text-xs font-bold flex items-center gap-1 ${
                            detailReq.trialCompleted ? 'text-[#15803d]' : 'text-amber-700'
                          }`}
                        >
                          <CheckCircle size={13} />{' '}
                          {detailReq.trialCompleted
                            ? 'Bạn đã xác nhận hoàn thành buổi dạy thử!'
                            : 'Phụ huynh đã gửi đánh giá buổi dạy thử (chờ trung tâm đối soát).'}
                        </span>
                        {detailReq.tutorTrialNotes && (
                          <p className="p-2.5 rounded-lg bg-white border border-green-200/80 text-gray-600 italic">
                            “{detailReq.tutorTrialNotes}”
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEvaluatingRequest(detailReq);
                            setTutorTrialNotes(detailReq.tutorTrialNotes || '');
                          }}
                          className="px-3 py-1.5 bg-white hover:bg-gray-50 border border-green-300 text-[#15803d] text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <FileText size={13} /> {detailReq.tutorTrialNotes ? 'Sửa Nhận Xét Bài Dạy' : 'Gửi Nhận Xét Bài Dạy'}
                        </button>

                        {/* Chốt lớp 2 chiều: khi PH đánh giá ĐẠT và gửi lịch chính thức */}
                        {detailReq.clientTrialPassed === true && detailReq.status !== 'MATCHED' && (
                          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 space-y-2.5">
                            <div className="font-bold text-sky-900 text-xs flex items-center gap-1.5">
                              <UserCheck size={15} className="text-sky-600" />
                              Phụ huynh đã đánh giá ĐẠT & đề xuất chốt lớp chính thức
                            </div>
                            <div className="text-[11px] text-sky-800 space-y-1">
                              <p>
                                • Số buổi chốt: <strong>{detailReq.finalSessionsPerWeek || detailReq.sessionsPerWeek} buổi/tuần</strong>
                              </p>
                              {detailReq.proposedStartDate && (
                                <p>
                                  • Ngày bắt đầu dự kiến: <strong>{formatDate(detailReq.proposedStartDate)}</strong>
                                </p>
                              )}
                              {Array.isArray(detailReq.proposedOfficialSchedules) && detailReq.proposedOfficialSchedules.length > 0 && (
                                <p>
                                  • Lịch cố định:{' '}
                                  <strong>
                                    {detailReq.proposedOfficialSchedules
                                      .map((s: any) => `${s.dayOfWeek === 8 || s.dayOfWeek === 0 ? 'CN' : `Thứ ${s.dayOfWeek}`} (${s.slotStart}-${s.slotEnd})`)
                                      .join(', ')}
                                  </strong>
                                </p>
                              )}
                            </div>

                            {detailReq.tutorOfficialAccepted === false ? (
                              <p className="text-[11px] text-rose-700 font-semibold">
                                Bạn đã từ chối nhận lớp chính thức: “{detailReq.tutorOfficialNote}”. Chờ trung tâm xử lý.
                              </p>
                            ) : (
                              <div className="flex flex-wrap gap-2 pt-1">
                                <button
                                  type="button"
                                  disabled={submittingOfficial}
                                  onClick={() => setAcceptOfficialReq(detailReq)}
                                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg cursor-pointer inline-flex items-center gap-1 disabled:opacity-50"
                                >
                                  <Check size={13} /> Đồng Ý Dạy Tiếp & Chốt Lớp
                                </button>
                                <button
                                  type="button"
                                  disabled={submittingOfficial}
                                  onClick={() =>
                                    setDeclineOfficialModal({ isOpen: true, requestId: detailReq.id, note: '' })
                                  }
                                  className="px-3.5 py-1.5 bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-lg cursor-pointer"
                                >
                                  Chưa Thể Nhận Lớp
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="px-6 py-3 border-t border-gray-100 bg-[#f8f9fa] flex justify-end">
                <button
                  type="button"
                  onClick={() => setDetailRequestId(null)}
                  className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-600 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>,
          document.body,
        );
      })()}

      {/* ACTION MODALS (portaled to body so overlay covers sidebar & topbar cleanly) */}
      {createPortal(
        <>
          {/* MODAL 1: QUÉT VIETQR & TẢI BILL NỘP TIỀN CỌC */}
      {depositingRequest && (
        <div className="fixed inset-0 z-[70] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-black text-lg text-[#566a7f] flex items-center gap-2">
                <QrCode className="text-[#696cff]" /> Quét Mã Nộp Cọc Nhận Lớp
              </h3>
              <button
                onClick={() => {
                  setDepositingRequest(null);
                  setDepositReceiptUrl('');
                }}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {depositingRequest.depositRejectReason && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                <strong>Biên lai trước bị từ chối:</strong> {depositingRequest.depositRejectReason}
              </div>
            )}

            <div className="space-y-3 text-xs text-[#566a7f]">
              <div className="p-3 bg-[#e7e7ff]/40 rounded-xl space-y-1">
                <p>Môn học: <strong>{depositingRequest.subject} ({depositingRequest.grade})</strong></p>
                <p>Số buổi: <strong>{depositingRequest.sessionsPerWeek} buổi / tuần</strong></p>
                <p className="text-sm font-black text-[#696cff] pt-1">
                  Cọc nhận lớp cần đóng: {Number(depositingRequest.depositAmount || calculateDepositAmount(depositingRequest.budgetPerSession, depositingRequest.sessionsPerWeek)).toLocaleString('vi-VN')} VNĐ
                </p>
                <p className="text-[11px] text-slate-500">
                  * Khoản cọc nhận lớp chỉ áp dụng duy nhất cho tháng đầu tiên.
                </p>
              </div>

              {/* VietQR + thông tin tài khoản nhận cọc của Trung tâm */}
              {(() => {
                if (bankConfigError || !depositBankConfig?.accountNumber) {
                  return (
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 space-y-2">
                      <p className="font-bold">Không thể tải thông tin tài khoản ngân hàng nhận cọc của trung tâm.</p>
                      <p className="text-[11px]">Vui lòng tải lại trang trước khi chuyển khoản để đảm bảo chuyển đúng tài khoản chính thức.</p>
                      <button
                        type="button"
                        onClick={fetchData}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                      >
                        Tải lại thông tin ngân hàng
                      </button>
                    </div>
                  );
                }
                const depAmt = Number(
                  depositingRequest.depositAmount ||
                    calculateDepositAmount(depositingRequest.budgetPerSession, depositingRequest.sessionsPerWeek),
                );
                const memoText = `COC ${String(depositingRequest.id || '').slice(0, 8).toUpperCase()}`;
                const qrSrc = buildVietQrUrl({
                  bankCode: depositBankConfig.bankCode,
                  bankName: depositBankConfig.bankName,
                  accountNumber: depositBankConfig.accountNumber,
                  accountHolder: depositBankConfig.accountHolder,
                  amount: depAmt,
                  addInfo: memoText,
                });
                return (
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                    {qrSrc ? (
                      <div className="text-center">
                        <img
                          src={qrSrc}
                          alt="VietQR nộp cọc"
                          className="mx-auto w-44 h-44 object-contain rounded-lg border border-slate-200 bg-white p-1.5"
                        />
                        <p className="text-[11px] text-slate-500 mt-1.5">
                          Quét bằng app ngân hàng bất kỳ — tự điền sẵn số tiền &amp; nội dung
                        </p>
                      </div>
                    ) : (
                      <p className="text-[11px] text-amber-700 text-center">
                        Ngân hàng nhận cọc chưa hỗ trợ tự sinh mã VietQR — vui lòng sao chép STK bên dưới để chuyển khoản.
                      </p>
                    )}
                    <div className="space-y-1.5 text-xs border-t border-slate-200/80 pt-2.5">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Ngân hàng:</span>
                        <strong className="text-slate-800">{depositBankConfig.bankName}</strong>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-slate-500">Số tài khoản:</span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(depositBankConfig.accountNumber);
                              toast.success('Đã sao chép số tài khoản!');
                            } catch {
                              toast.error('Không thể tự sao chép, vui lòng bôi đen STK');
                            }
                          }}
                          title="Bấm để sao chép STK"
                          className="font-mono font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200 cursor-pointer"
                        >
                          {depositBankConfig.accountNumber}
                        </button>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Chủ tài khoản:</span>
                        <strong className="text-slate-800 uppercase">{depositBankConfig.accountHolder}</strong>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-slate-500">Nội dung CK:</span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(memoText);
                              toast.success('Đã sao chép nội dung chuyển khoản!');
                            } catch {
                              toast.error('Không thể tự sao chép, vui lòng copy thủ công');
                            }
                          }}
                          title="Bấm để sao chép nội dung CK"
                          className="font-mono font-bold text-amber-700 hover:text-amber-900 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 cursor-pointer"
                        >
                          {memoText}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Upload ảnh bill bắt buộc */}
              <div className="space-y-2">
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
                  <label className="w-full py-4 px-3 rounded-xl border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50 hover:bg-indigo-50/30 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors">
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

              <p className="text-[11px] text-gray-500 italic">
                * Sau khi gửi bill, Admin sẽ kiểm tra đối soát và mở khóa SĐT & địa chỉ phụ huynh để bạn hẹn ngày dạy thử.
              </p>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={submittingDeposit || uploadingDepositBill}
                onClick={() => {
                  setDepositingRequest(null);
                  setDepositReceiptUrl('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDeposit}
                disabled={submittingDeposit || uploadingDepositBill || !depositReceiptUrl}
                className="px-5 py-2 bg-[#696cff] hover:bg-[#5f61e6] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                {submittingDeposit ? <Loader size={14} className="animate-spin" /> : <Check size={14} />}
                Gửi Bill Xác Nhận Cọc
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ĐỀ XUẤT ĐỔI LỊCH DẠY THỬ */}
      {reschedulingRequest && (
        <div className="fixed inset-0 z-[70] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-base text-[#566a7f]">Đề Xuất Lại Lịch Dạy Thử</h3>
              <button onClick={() => setReschedulingRequest(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitReschedule} className="space-y-4">
              <div className="text-xs text-gray-600 space-y-1">
                <p>Lịch phụ huynh đề xuất: <strong>{reschedulingRequest.trialScheduleClient}</strong></p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#566a7f]">Khung giờ bạn có thể dạy thử:</label>
                <input
                  type="text"
                  required
                  value={counterSchedule}
                  onChange={(e) => setCounterSchedule(e.target.value)}
                  placeholder="Ví dụ: Tối Chủ Nhật lúc 19:30 - 21:00"
                  className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:border-[#696cff] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={submittingReschedule}
                  onClick={() => setReschedulingRequest(null)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600 disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingReschedule}
                  className="px-5 py-2 bg-[#696cff] text-white text-xs font-bold rounded-xl shadow-md disabled:opacity-50"
                >
                  {submittingReschedule ? 'Đang gửi...' : 'Gửi Phụ Huynh'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: NHẬN XÉT ĐÁNH GIÁ BUỔI DẠY THỬ */}
      {evaluatingRequest && (
        <div className="fixed inset-0 z-[70] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-base text-[#566a7f]">Đánh Giá Buổi Dạy Thử</h3>
              <button onClick={() => setEvaluatingRequest(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitTrialEval} className="space-y-4">
              <p className="text-xs text-gray-500">
                Nhận xét về học lực, tinh thần học của học sinh. Đây là căn cứ khách quan đối chiếu với trung tâm:
              </p>

              <textarea
                rows={4}
                required
                value={tutorTrialNotes}
                onChange={(e) => setTutorTrialNotes(e.target.value)}
                placeholder="Ví dụ: Học sinh nắm chắc lý thuyết nhưng tính toán còn ẩu, cần kèm thêm các dạng bài tự luận..."
                className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:border-[#696cff] outline-none"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={submittingTrialEval}
                  onClick={() => setEvaluatingRequest(null)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600 disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingTrialEval}
                  className="px-5 py-2 bg-[#71dd37] text-white text-xs font-bold rounded-xl shadow-md disabled:opacity-50"
                >
                  {submittingTrialEval ? 'Đang lưu...' : 'Lưu Nhận Xét'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: ỨNG TUYỂN LỚP CÔNG KHAI */}
      {applyingRequest && (
        <div className="fixed inset-0 z-[70] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-base text-[#566a7f]">Ứng Tuyển Lớp Dạy</h3>
              <button onClick={() => setApplyingRequest(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div className="text-xs p-3 bg-gray-50 rounded-xl space-y-1">
                <p>Lớp: <strong>{applyingRequest.subject} ({applyingRequest.grade})</strong></p>
                <p>Học phí: <strong>{Number(applyingRequest.budgetPerSession).toLocaleString()} đ/buổi</strong></p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#566a7f]">Thư ngỏ / Kinh nghiệm của bạn:</label>
                <textarea
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Giới thiệu kinh nghiệm dạy kèm môn này..."
                  className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:border-[#696cff] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={submittingApply}
                  onClick={() => setApplyingRequest(null)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600 disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingApply}
                  className="px-5 py-2 bg-[#696cff] text-white text-xs font-bold rounded-xl shadow-md disabled:opacity-50"
                >
                  {submittingApply ? 'Đang gửi...' : 'Xác Nhận Ứng Tuyển'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: TỪ CHỐI NHẬN LỚP KÈM LÝ DO */}
      {rejectModal.isOpen && (
        <div className="fixed inset-0 z-[70] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-base text-[#566a7f]">Từ Chối Nhận Lớp</h3>
              <button onClick={() => setRejectModal({ isOpen: false, requestId: null, reason: '' })} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRejectAssignment} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#566a7f]">Lý do từ chối (để Admin điều phối lại) *</label>
                <textarea
                  rows={3}
                  required
                  value={rejectModal.reason}
                  onChange={(e) => setRejectModal((prev) => ({ ...prev, reason: e.target.value }))}
                  placeholder="VD: Trùng lịch dạy tối Thứ 3/5 hoặc địa điểm di chuyển quá xa..."
                  className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:border-[#696cff] outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectModal({ isOpen: false, requestId: null, reason: '' })}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={submittingReject}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {submittingReject ? 'Đang gửi...' : 'Xác Nhận Từ Chối'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL 6: TỪ CHỐI NHẬN LỚP CHÍNH THỨC (CHỐT LỚP 2 CHIỀU) */}
      {declineOfficialModal.isOpen && (
        <div className="fixed inset-0 z-[70] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-base text-[#566a7f]">Chưa Thể Nhận Lớp Chính Thức</h3>
              <button onClick={() => setDeclineOfficialModal({ isOpen: false, requestId: null, note: '' })} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleDeclineOfficialClass} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#566a7f]">Lý do không thể tiếp tục dạy chính thức *</label>
                <textarea
                  rows={3}
                  required
                  value={declineOfficialModal.note}
                  onChange={(e) => setDeclineOfficialModal((prev) => ({ ...prev, note: e.target.value }))}
                  placeholder="VD: Không khớp khung giờ học chính thức phụ huynh đề xuất..."
                  className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:border-[#696cff] outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeclineOfficialModal({ isOpen: false, requestId: null, note: '' })}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={submittingOfficial}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {submittingOfficial ? 'Đang gửi...' : 'Gửi Phản Hồi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL 7: XÁC NHẬN ĐỒNG Ý NHẬN LỚP CHÍNH THỨC */}
      {acceptOfficialReq && (
        <div className="fixed inset-0 z-[70] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200/80 text-left font-sans">
            <div className="px-6 py-4 border-b border-slate-100 bg-emerald-50/70 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <UserCheck size={20} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">
                    Xác nhận nhận lớp chính thức
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Hệ thống sẽ kích hoạt thời khóa biểu và tạo các buổi học chính thức ngay lập tức.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAcceptOfficialReq(null)}
                disabled={submittingOfficial}
                aria-label="Đóng"
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-1 rounded-lg hover:bg-white/70"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-slate-700">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Môn học / Khối:</span>
                  <strong className="text-slate-900 text-right">
                    {acceptOfficialReq.subject} ({acceptOfficialReq.grade})
                  </strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Học sinh:</span>
                  <strong className="text-slate-900 text-right">
                    {acceptOfficialReq.student?.fullName || 'Học sinh'}
                  </strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Số buổi chính thức:</span>
                  <strong className="text-slate-900">
                    {acceptOfficialReq.finalSessionsPerWeek || acceptOfficialReq.sessionsPerWeek} buổi/tuần
                  </strong>
                </div>
                {acceptOfficialReq.proposedStartDate && (
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Mốc bắt đầu áp dụng:</span>
                    <strong className="text-slate-900">{formatDate(acceptOfficialReq.proposedStartDate)}</strong>
                  </div>
                )}
                {Array.isArray(acceptOfficialReq.proposedOfficialSchedules) &&
                  acceptOfficialReq.proposedOfficialSchedules.length > 0 && (
                    <div className="pt-1.5 mt-1.5 border-t border-slate-200/70">
                      <span className="text-slate-500 block mb-1">Thời khóa biểu cố định:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {acceptOfficialReq.proposedOfficialSchedules.map((s: any, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-800 text-[11px]"
                          >
                            {s.dayOfWeek === 8 || s.dayOfWeek === 0 ? 'Chủ Nhật' : `Thứ ${s.dayOfWeek}`} ({s.slotStart}–{s.slotEnd})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </div>

              <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-800 leading-relaxed">
                Vui lòng đảm bảo bạn có thể sắp xếp dạy đúng lịch cố định trên trước khi xác nhận.
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={submittingOfficial}
                onClick={() => setAcceptOfficialReq(null)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
              >
                Huỷ
              </button>
              <button
                type="button"
                disabled={submittingOfficial}
                onClick={handleConfirmAcceptOfficialClass}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                {submittingOfficial ? (
                  <>
                    <Loader size={13} className="animate-spin" /> Đang kích hoạt...
                  </>
                ) : (
                  <>
                    <Check size={14} /> Đồng ý &amp; Kích hoạt lớp
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
        </>,
        document.body,
      )}
    </PageTemplate>
  );
}
