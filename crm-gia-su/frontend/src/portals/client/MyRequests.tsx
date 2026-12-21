import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import {
  ClipboardList,
  Plus,
  Clock,
  MapPin,
  Calendar,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Loader,
  Star,
  GraduationCap,
  Eye,
  Pencil,
  Ban,
  X,
  Check,
  RefreshCw,
  BookOpen,
  Phone,
  CheckCircle2,
  Users,
  MessageSquare,
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import ConfirmModal from '../../components/ConfirmModal';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/date';
import DateInput from '../../components/DateInput';

interface TutorSubjectItem {
  subject: string;
  grade: string;
  isVerified: boolean;
}

interface ProposedTutor {
  id: string;
  fullName: string;
  gender?: string;
  dateOfBirth?: string;
  tutorType?: string;
  qualification?: string;
  occupation?: string;
  publicProfile?: {
    avatarUrl?: string;
    university?: string;
    major?: string;
    graduationYear?: string;
    experienceYears?: number;
    achievements?: string;
    bio?: string;
    teachingModes?: string[];
    province?: string;
    teachingAreas?: string[];
    minRatePerSession?: number;
  } | null;
  ratingAvg?: number | string;
  approvalStatus?: string;
  user?: { phone?: string | null; email?: string | null };
  tutorSubjects?: TutorSubjectItem[];
  _count?: { classes?: number; reviews?: number };
}

interface TutorRequest {
  id: string;
  studentId: string;
  proposedTutorId?: string | null;
  clientApprovedAt?: string | null;
  subject: string;
  grade: string;
  scheduleNotes: string;
  sessionsPerWeek: number;
  budgetPerSession: number | string;
  depositAmount?: number | string | null;
  depositPaid: boolean;
  depositPaidAt?: string | null;
  tutorGenderPref: string;
  learningMode?: string;
  address?: string;
  tutorTypePref?: string;
  requirements?: string;
  trialScheduleClient?: string | null;
  trialScheduleTutor?: string | null;
  trialDate?: string | null;
  trialCompleted: boolean;
  trialCompletedAt?: string | null;
  tutorTrialNotes?: string | null;
  clientTrialPassed?: boolean | null;
  clientTrialFeedback?: string | null;
  adminTrialVerdict?: string | null;
  finalSessionsPerWeek?: number | null;
  status: string;
  createdAt: string;
  student?: { id?: string; fullName: string; grade?: string };
  proposedTutor?: ProposedTutor | null;
  classApplications?: Array<{
    id: string;
    status: string;
    coverLetter?: string | null;
    tutor?: {
      id: string;
      fullName: string;
      qualification?: string | null;
      ratingAvg?: number | string;
      tutorType?: string;
    } | null;
  }>;
  classes?: Array<{
    id: string;
    status: string;
    hourlyRate: number | string;
    remainingSessions: number;
  }>;
}

type RequestStageKey =
  | 'NEW'
  | 'PROPOSED'
  | 'AWAITING_DEPOSIT'
  | 'TRIAL_SCHEDULING'
  | 'TRIAL_ONGOING'
  | 'TRIAL_EVALUATING'
  | 'TRIAL_FAILED_REVIEW'
  | 'MATCHED'
  | 'CANCELLED';

interface StageMeta {
  key: RequestStageKey;
  label: string;
  badgeClass: string;
  dotClass: string;
  stepNumber: number;
}

function getRequestStage(req: TutorRequest): StageMeta {
  if (req.status === 'CANCELLED') {
    return {
      key: 'CANCELLED',
      label: 'Đã hủy',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      dotClass: 'bg-rose-500',
      stepNumber: 0,
    };
  }
  if (req.status === 'MATCHED') {
    return {
      key: 'MATCHED',
      label: 'Đã thành lớp chính thức',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dotClass: 'bg-emerald-500',
      stepNumber: 7,
    };
  }
  if (req.proposedTutorId && req.trialCompleted && req.clientTrialPassed === false) {
    return {
      key: 'TRIAL_FAILED_REVIEW',
      label: 'Chờ Admin xét & đổi gia sư',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      dotClass: 'bg-amber-500',
      stepNumber: 6,
    };
  }
  if (req.proposedTutorId && req.trialCompleted && req.clientTrialPassed === null) {
    return {
      key: 'TRIAL_EVALUATING',
      label: 'Chờ bạn đánh giá dạy thử',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      dotClass: 'bg-indigo-600',
      stepNumber: 6,
    };
  }
  if (req.proposedTutorId && req.depositPaid && req.trialScheduleClient) {
    return {
      key: 'TRIAL_ONGOING',
      label: 'Đang triển khai dạy thử',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
      dotClass: 'bg-sky-500',
      stepNumber: 5,
    };
  }
  if (req.proposedTutorId && req.depositPaid && !req.trialScheduleClient) {
    return {
      key: 'TRIAL_SCHEDULING',
      label: 'Đã cọc - Chờ lên lịch thử',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      dotClass: 'bg-indigo-600',
      stepNumber: 4,
    };
  }
  if (req.proposedTutorId && req.clientApprovedAt && !req.depositPaid) {
    return {
      key: 'AWAITING_DEPOSIT',
      label: 'Chờ gia sư nộp cọc',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      dotClass: 'bg-amber-500',
      stepNumber: 3,
    };
  }
  if (req.proposedTutorId) {
    return {
      key: 'PROPOSED',
      label: 'Đã đề xuất - Chờ bạn duyệt',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
      dotClass: 'bg-amber-500',
      stepNumber: 2,
    };
  }
  return {
    key: 'NEW',
    label: 'Mới gửi - Chờ trung tâm ghép',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-500',
    stepNumber: 1,
  };
}

const WEEKDAY_OPTIONS = [
  { value: 2, label: 'Thứ 2' },
  { value: 3, label: 'Thứ 3' },
  { value: 4, label: 'Thứ 4' },
  { value: 5, label: 'Thứ 5' },
  { value: 6, label: 'Thứ 6' },
  { value: 7, label: 'Thứ 7' },
  { value: 8, label: 'Chủ Nhật' },
];

export default function MyRequests() {
  const { requestId: routeRequestId } = useParams<{ requestId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryStudentId = searchParams.get('studentId');
  const queryDetailId = searchParams.get('detailId');
  const queryStatus = searchParams.get('status');

  const [requests, setRequests] = useState<TutorRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatusState] = useState<string>(() => queryStatus || 'ALL');
  const [filterStudentId, setFilterStudentId] = useState<string>(() => queryStudentId || 'ALL');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(5);

  const setFilterStatus = (status: string) => {
    setFilterStatusState(status);
    const next = new URLSearchParams(searchParams);
    if (status && status !== 'ALL') next.set('status', status);
    else next.delete('status');
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterStudentId]);

  useEffect(() => {
    if (queryStudentId) {
      setFilterStudentId(queryStudentId);
    }
  }, [queryStudentId]);

  // Chi tiết yêu cầu: URL /client/requests/:requestId là nguồn sự thật duy nhất
  const detailRequestId = routeRequestId || queryDetailId || null;

  const setDetailRequestId = (id: string | null) => {
    const next = new URLSearchParams(searchParams);
    next.delete('detailId');
    const cleanQs = next.toString();
    const qsSuffix = cleanQs ? `?${cleanQs}` : '';
    navigate(id ? `/client/requests/${id}${qsSuffix}` : `/client/requests${qsSuffix}`);
  };

  useEffect(() => {
    setFilterStatusState(queryStatus || 'ALL');
  }, [queryStatus]);

  // Reject proposed tutor
  const [rejectingReq, setRejectingReq] = useState<TutorRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('Chưa phù hợp lịch học mong muốn');
  const [customRejectReason, setCustomRejectReason] = useState('');
  const [submittingReject, setSubmittingReject] = useState(false);

  // Approve proposed tutor
  const [approvingId, setApprovingId] = useState<string | null>(null);

  // Propose trial schedule
  const [scheduleReq, setScheduleReq] = useState<TutorRequest | null>(null);
  const [trialSlotText, setTrialSlotText] = useState('');
  const [trialDate, setTrialDate] = useState('');
  const [submittingSchedule, setSubmittingSchedule] = useState(false);

  // Evaluate trial & finalize class
  const [evalReq, setEvalReq] = useState<TutorRequest | null>(null);
  const [evalPassed, setEvalPassed] = useState<boolean>(true);
  const [evalFinalSessions, setEvalFinalSessions] = useState<number>(2);
  const [evalComment, setEvalComment] = useState('');
  const [evalStartDate, setEvalStartDate] = useState('');
  const [evalSchedules, setEvalSchedules] = useState<
    Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }>
  >([
    { dayOfWeek: 2, slotStart: '19:30', slotEnd: '21:00' },
    { dayOfWeek: 5, slotStart: '19:30', slotEnd: '21:00' },
  ]);
  const [submittingEval, setSubmittingEval] = useState(false);

  // Edit request
  const [editingReq, setEditingReq] = useState<TutorRequest | null>(null);
  const [editForm, setEditForm] = useState({
    subject: '',
    grade: '',
    budgetPerSession: 200000,
    sessionsPerWeek: 2,
    scheduleNotes: '',
    learningMode: 'OFFLINE',
    address: '',
    requirements: '',
  });
  const [submittingEdit, setSubmittingEdit] = useState(false);

  // Cancel request confirm
  const [cancelConfirmReq, setCancelConfirmReq] = useState<TutorRequest | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const navigate = useNavigate();

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/v1/tutor-requests/my');
      setRequests(res.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể tải danh sách yêu cầu tìm gia sư');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const formatVND = (amount: number) => new Intl.NumberFormat('vi-VN').format(Math.round(amount)) + ' đ';

  const parseAvailableSlots = (scheduleNotes?: string): string[] => {
    if (!scheduleNotes) return ['Tối Thứ 2 (19:30 - 21:00)', 'Tối Thứ 5 (19:30 - 21:00)'];
    const clean = scheduleNotes.split('|')[0].replace(/^Ca rảnh:\s*/i, '').trim();
    const parts = clean.split(';').map((s) => s.trim()).filter(Boolean);
    return parts.length > 0 ? parts : [scheduleNotes];
  };

  // 1. Duyệt đồng ý gia sư được Admin đề xuất
  const handleApproveProposedTutor = async (req: TutorRequest) => {
    setApprovingId(req.id);
    try {
      const res = await api.post(`/api/v1/tutor-requests/${req.id}/approve-proposed-tutor`);
      toast.success(res.data?.message || 'Đã đồng ý gia sư! Đang chờ gia sư nộp cọc nhận lớp.');
      await fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể duyệt gia sư');
    } finally {
      setApprovingId(null);
    }
  };

  // 2. Từ chối gia sư được đề xuất -> Admin ghép người khác
  const handleRejectProposedTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingReq) return;
    setSubmittingReject(true);
    try {
      const finalReason = rejectReason === 'OTHER' ? customRejectReason.trim() : rejectReason;
      await api.post(`/api/v1/tutor-requests/${rejectingReq.id}/reject-proposed-tutor`, {
        reason: finalReason || 'Phụ huynh yêu cầu đổi gia sư khác phù hợp hơn',
      });
      toast.success('Đã gửi yêu cầu đổi gia sư tới trung tâm!');
      setRejectingReq(null);
      await fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi yêu cầu đổi gia sư');
    } finally {
      setSubmittingReject(false);
    }
  };

  // 3. Đề xuất lịch dạy thử (chỉ sau khi gia sư đã cọc)
  const openTrialScheduleModal = (req: TutorRequest) => {
    const slots = parseAvailableSlots(req.scheduleNotes);
    setScheduleReq(req);
    setTrialSlotText(req.trialScheduleClient || slots[0] || 'Tối 19:30 - 21:00');
    const suggestDate = req.trialDate
      ? new Date(req.trialDate).toISOString().split('T')[0]
      : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    setTrialDate(suggestDate);
  };

  const handleProposeTrialSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleReq || !trialSlotText.trim()) {
      toast.error('Vui lòng nhập hoặc chọn khung giờ dạy thử');
      return;
    }
    setSubmittingSchedule(true);
    try {
      await api.post(`/api/v1/tutor-requests/${scheduleReq.id}/propose-trial-schedule`, {
        trialSchedule: trialSlotText.trim(),
        trialDate,
      });
      toast.success('Đã gửi đề xuất lịch dạy thử tới gia sư!');
      setScheduleReq(null);
      await fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi đề xuất lịch dạy thử');
    } finally {
      setSubmittingSchedule(false);
    }
  };

  // 4. Đánh giá dạy thử & Chốt lịch chính thức
  const openTrialEvalModal = (req: TutorRequest) => {
    setEvalReq(req);
    setEvalPassed(true);
    const sessionsCount = req.sessionsPerWeek || 2;
    setEvalFinalSessions(sessionsCount);
    setEvalComment('');
    setEvalStartDate(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

    const parsedSlots = parseAvailableSlots(req.scheduleNotes);
    const initialSchedules = Array.from({ length: sessionsCount }, (_, idx) => {
      const slotStr = parsedSlots[idx] || '';
      const dayMatch = slotStr.match(/Thứ\s*(\d)/i);
      let dayOfWeek = [2, 4, 6, 3, 5, 7, 8][idx % 7];
      if (dayMatch) dayOfWeek = parseInt(dayMatch[1], 10);
      else if (/Chủ\s*Nhật/i.test(slotStr)) dayOfWeek = 8;

      const slotStart = slotStr.includes('Sáng') ? '09:00' : slotStr.includes('Chiều') ? '14:30' : '19:30';
      const slotEnd = slotStr.includes('Sáng') ? '10:30' : slotStr.includes('Chiều') ? '16:00' : '21:00';
      return { dayOfWeek, slotStart, slotEnd };
    });
    setEvalSchedules(initialSchedules);
  };

  const handleFinalSessionsChange = (count: number) => {
    setEvalFinalSessions(count);
    setEvalSchedules((prev) => {
      if (prev.length === count) return prev;
      if (prev.length > count) return prev.slice(0, count);
      const next = [...prev];
      const fallbackDays = [2, 4, 6, 3, 5, 7, 8];
      while (next.length < count) {
        const used = next.map((s) => s.dayOfWeek);
        const freeDay = fallbackDays.find((d) => !used.includes(d)) || 2;
        next.push({ dayOfWeek: freeDay, slotStart: '19:30', slotEnd: '21:00' });
      }
      return next;
    });
  };

  const handleTrialEvalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evalReq) return;

    if (!evalPassed && !evalComment.trim()) {
      toast.error('Vui lòng nhập nhận xét / lý do chưa đạt để trung tâm đối soát');
      return;
    }

    setSubmittingEval(true);
    try {
      const res = await api.post(`/api/v1/tutor-requests/${evalReq.id}/evaluate-trial`, {
        passed: evalPassed,
        comment: evalComment.trim() || (evalPassed ? 'Dạy thử đạt yêu cầu' : 'Chưa đạt yêu cầu'),
        finalSessionsPerWeek: evalPassed ? evalFinalSessions : undefined,
        schedules: evalPassed ? evalSchedules : undefined,
        startDate: evalPassed ? evalStartDate : undefined,
      });
      toast.success(
        res.data?.message ||
          (evalPassed
            ? 'Đã chốt lịch chính thức và mở lớp học!'
            : 'Đã ghi nhận đánh giá. Trung tâm sẽ đối soát và ghép gia sư mới cho bạn.'),
      );
      setEvalReq(null);
      await fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi đánh giá dạy thử thất bại');
    } finally {
      setSubmittingEval(false);
    }
  };

  // 5. Chỉnh sửa & Hủy yêu cầu
  const openEditModal = (req: TutorRequest) => {
    setEditingReq(req);
    setEditForm({
      subject: req.subject,
      grade: req.grade,
      budgetPerSession: Number(req.budgetPerSession),
      sessionsPerWeek: req.sessionsPerWeek,
      scheduleNotes: req.scheduleNotes || '',
      learningMode: req.learningMode || 'OFFLINE',
      address: req.address || '',
      requirements: req.requirements || '',
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReq) return;
    setSubmittingEdit(true);
    try {
      await api.put(`/api/v1/tutor-requests/${editingReq.id}`, {
        ...editForm,
        budgetPerSession: Number(editForm.budgetPerSession),
        sessionsPerWeek: Number(editForm.sessionsPerWeek),
      });
      toast.success('Đã cập nhật yêu cầu tìm gia sư!');
      setEditingReq(null);
      await fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật yêu cầu thất bại');
    } finally {
      setSubmittingEdit(false);
    }
  };

  const executeCancelRequest = async (req: TutorRequest) => {
    setCancellingId(req.id);
    try {
      await api.post(`/api/v1/tutor-requests/${req.id}/cancel`);
      toast.success('Đã hủy yêu cầu tìm gia sư');
      await fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Hủy yêu cầu thất bại');
    } finally {
      setCancellingId(null);
    }
  };

  const studentFilterOptions = useMemo(() => {
    const map = new Map<string, string>();
    requests.forEach((r) => {
      const sid = r.student?.id || r.studentId;
      const sname = r.student?.fullName;
      if (sid && sname && !map.has(sid)) {
        map.set(sid, sname);
      }
    });
    return Array.from(map.entries()).map(([id, fullName]) => ({ id, fullName }));
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const stagePriority: Record<RequestStageKey, number> = {
      PROPOSED: 1,
      TRIAL_EVALUATING: 2,
      TRIAL_SCHEDULING: 3,
      TRIAL_ONGOING: 4,
      AWAITING_DEPOSIT: 5,
      NEW: 6,
      TRIAL_FAILED_REVIEW: 7,
      MATCHED: 8,
      CANCELLED: 9,
    };

    return requests
      .filter((r) => {
        if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
        const sid = r.student?.id || r.studentId;
        if (filterStudentId !== 'ALL' && sid !== filterStudentId) return false;
        return true;
      })
      .sort((a, b) => {
        const pa = stagePriority[getRequestStage(a).key] ?? 99;
        const pb = stagePriority[getRequestStage(b).key] ?? 99;
        if (pa !== pb) return pa - pb;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [requests, filterStatus, filterStudentId]);

  const detailReq = useMemo(
    () => requests.find((r) => r.id === detailRequestId) || null,
    [requests, detailRequestId],
  );

  const APP_STATUS_META: Record<string, { label: string; cls: string }> = {
    PENDING: { label: 'Đã ứng tuyển', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
    SHORTLISTED: { label: 'Được chọn lọc', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    SELECTED_FOR_TRIAL: { label: 'Đã chọn dạy thử', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    REJECTED: { label: 'Chưa phù hợp', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
    WITHDRAWN: { label: 'Đã rút đơn', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
  };

  return (
    <PageTemplate
      title={detailReq ? `Chi Tiết Yêu Cầu: ${detailReq.subject} (${detailReq.grade})` : 'Yêu Cầu Tìm Gia Sư Của Tôi'}
      subtitle={
        detailReq
          ? `Học sinh ${detailReq.student?.fullName || ''} • Tạo ngày ${formatDate(detailReq.createdAt)}`
          : 'Theo dõi trạng thái ghép lớp và bấm Xem chi tiết để duyệt gia sư, xem ứng viên ứng tuyển'
      }
      badge="Phụ Huynh"
    >
      <div className="w-full space-y-4 text-left font-sans text-slate-700">
        {detailReq ? (
          /* ================= MÀN HÌNH CHI TIẾT YÊU CẦU ================= */
          (() => {
            const stage = getRequestStage(detailReq);
            const tutor = detailReq.proposedTutor;
            const applicants = detailReq.classApplications || [];
            const depositAmt = Number(detailReq.depositAmount || detailReq.sessionsPerWeek * 250000);
            const isMatched = detailReq.status === 'MATCHED';
            const isCancelled = detailReq.status === 'CANCELLED';
            const canEditOrCancel = !isMatched && !isCancelled && !detailReq.depositPaid;

            const birthYear = tutor?.dateOfBirth ? new Date(tutor.dateOfBirth).getFullYear() : null;
            const age = birthYear && birthYear > 1950 ? new Date().getFullYear() - birthYear : null;
            const genderText = tutor?.gender === 'MALE' ? 'Nam' : tutor?.gender === 'FEMALE' ? 'Nữ' : 'Chưa rõ';

            const steps = [
              {
                num: 1,
                title: 'Gửi yêu cầu tìm gia sư',
                desc: `Đã tạo ngày ${formatDate(detailReq.createdAt)}`,
              },
              {
                num: 2,
                title: 'Admin ghép & đề xuất gia sư',
                desc: tutor ? `Đã đề xuất: ${tutor.fullName}` : 'Chờ trung tâm lọc ứng viên phù hợp',
              },
              {
                num: 3,
                title: 'Phụ huynh duyệt & Gia sư xác nhận',
                desc: detailReq.depositPaid
                  ? 'Gia sư đã xác nhận nhận lớp & mở khóa SĐT'
                  : detailReq.clientApprovedAt
                  ? 'Bạn đã duyệt, chờ gia sư xác nhận nhận lớp'
                  : 'Chờ bạn duyệt gia sư đề xuất',
              },
              {
                num: 4,
                title: 'Đề xuất & chốt lịch dạy thử',
                desc: detailReq.trialScheduleClient
                  ? `Lịch đề xuất: ${detailReq.trialScheduleClient} (${detailReq.trialScheduleTutor || 'Chờ GS phản hồi'})`
                  : 'Chờ bạn đề xuất lịch dạy thử',
              },
              {
                num: 5,
                title: 'Thực hiện buổi dạy thử',
                desc: detailReq.trialCompleted
                  ? 'Gia sư đã xác nhận hoàn thành buổi thử'
                  : 'Hai bên gặp và dạy thử theo lịch đã chốt',
              },
              {
                num: 6,
                title: 'Phụ huynh đánh giá dạy thử',
                desc:
                  detailReq.clientTrialPassed === true
                    ? 'Đạt yêu cầu'
                    : detailReq.clientTrialPassed === false
                    ? 'Chưa đạt — Admin đang đối soát đổi gia sư'
                    : 'Chờ bạn gửi đánh giá sau buổi dạy thử',
              },
              {
                num: 7,
                title: 'Kích hoạt Lớp học chính thức',
                desc:
                  detailReq.status === 'MATCHED'
                    ? `Đã thành lớp chính thức (${detailReq.finalSessionsPerWeek || detailReq.sessionsPerWeek} buổi/tuần)`
                    : 'Chốt thời khóa biểu cố định',
              },
            ];

            return (
              <div className="space-y-4">
                {/* Top Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setDetailRequestId(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 bg-white px-3.5 py-2 rounded-lg border border-slate-200 shadow-sm transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={14} /> Quay lại danh sách
                  </button>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-lg border inline-flex items-center gap-1.5 ${stage.badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${stage.dotClass}`}></span>
                      {stage.label}
                    </span>

                    {canEditOrCancel && !detailReq.proposedTutorId && (
                      <button
                        type="button"
                        onClick={() => openEditModal(detailReq)}
                        className="px-3 py-1.5 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 text-xs font-medium rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <Pencil size={13} /> Sửa yêu cầu
                      </button>
                    )}

                    {canEditOrCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelConfirmReq(detailReq)}
                        disabled={cancellingId === detailReq.id}
                        className="px-3 py-1.5 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-rose-700 text-xs font-medium rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        {cancellingId === detailReq.id ? (
                          <Loader size={13} className="animate-spin" />
                        ) : (
                          <>
                            <Ban size={13} /> Hủy yêu cầu
                          </>
                        )}
                      </button>
                    )}

                    {isCancelled && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/client/request-tutor?studentId=${detailReq.student?.id || detailReq.studentId}`)
                        }
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw size={13} /> Đăng lại yêu cầu
                      </button>
                    )}
                  </div>
                </div>

                {/* Main 2-Col Detail */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* CỘT TRÁI (5/12): THÔNG TIN YÊU CẦU + TIẾN TRÌNH 7 BƯỚC */}
                  <div className="lg:col-span-5 space-y-4">
                    {/* Thông tin yêu cầu */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-xs">
                      <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-800">Thông tin yêu cầu</h3>
                        <span className="text-[11px] font-mono text-slate-400">
                          #{detailReq.id.slice(0, 8).toUpperCase()}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3.5">
                        <div>
                          <div className="text-[11px] text-slate-400">Học sinh</div>
                          <div className="font-semibold text-slate-800 mt-0.5">
                            {detailReq.student?.fullName || 'Học viên'}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Môn & Khối lớp</div>
                          <div className="font-semibold text-slate-800 mt-0.5">
                            {detailReq.subject} ({detailReq.grade})
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Học phí dự kiến</div>
                          <div className="font-semibold text-indigo-600 mt-0.5">
                            {formatVND(Number(detailReq.budgetPerSession))} / buổi
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Tần suất học</div>
                          <div className="font-semibold text-slate-800 mt-0.5">
                            {detailReq.sessionsPerWeek} buổi / tuần
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-2.5">
                        <div className="flex items-start gap-2">
                          <MapPin size={14} className="text-slate-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="text-slate-400">Hình thức & Địa điểm: </span>
                            <span className="text-slate-700 font-medium">
                              {detailReq.learningMode === 'ONLINE'
                                ? 'Học Online qua Zoom/Meet'
                                : detailReq.address || 'Tại nhà phụ huynh'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <Clock size={14} className="text-slate-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="text-slate-400">Lịch rảnh: </span>
                            <span className="text-slate-700 font-medium">{detailReq.scheduleNotes}</span>
                          </div>
                        </div>

                        {detailReq.requirements && (
                          <div className="flex items-start gap-2">
                            <MessageSquare size={14} className="text-slate-400 shrink-0 mt-0.5" />
                            <div>
                              <span className="text-slate-400">Yêu cầu riêng: </span>
                              <span className="text-slate-700">{detailReq.requirements}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Tiến trình 7 bước */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
                      <div className="pb-2.5 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-800">Tiến trình quy trình</h3>
                        {!isCancelled && (
                          <span className="text-[11px] font-semibold text-indigo-600">Bước {stage.stepNumber}/7</span>
                        )}
                      </div>

                      <div className="space-y-2.5 text-xs">
                        {steps.map((s) => {
                          const done = stage.stepNumber > s.num || (stage.stepNumber === 7 && s.num === 7);
                          const active = stage.stepNumber === s.num && stage.key !== 'CANCELLED';
                          return (
                            <div
                              key={s.num}
                              className={`p-2.5 rounded-lg border flex items-start gap-2.5 ${
                                done
                                  ? 'bg-emerald-50/50 border-emerald-200/80'
                                  : active
                                  ? 'bg-indigo-50/70 border-indigo-300'
                                  : 'bg-slate-50/70 border-slate-200/60 opacity-75'
                              }`}
                            >
                              <div
                                className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 ${
                                  done
                                    ? 'bg-emerald-600 text-white'
                                    : active
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {done ? '✓' : s.num}
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-800">{s.title}</div>
                                <div className="text-[11px] text-slate-500 mt-0.5">{s.desc}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* CỘT PHẢI (7/12): GIA SƯ ĐỀ XUẤT & GIA SƯ ỨNG TUYỂN */}
                  <div className="lg:col-span-7 space-y-4">
                    {/* Khối 1: Gia sư được đề xuất & Thao tác bước hiện tại */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-xs">
                      <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-800">Gia sư được trung tâm đề xuất</h3>
                        {tutor && (
                          <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/70">
                            {tutor.approvalStatus === 'APPROVED' ? 'Đã xác thực hồ sơ' : 'Đang duyệt'}
                          </span>
                        )}
                      </div>

                      {tutor && !isCancelled ? (
                        <div className="space-y-4">
                          {/* Profile header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                            <div className="flex items-center gap-3.5">
                              <div className="w-12 h-12 rounded-xl overflow-hidden bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                                {tutor.publicProfile?.avatarUrl ? (
                                  <img
                                    src={tutor.publicProfile.avatarUrl}
                                    alt={tutor.fullName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  tutor.fullName?.charAt(0)?.toUpperCase() || 'G'
                                )}
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="text-sm font-bold text-slate-900">{tutor.fullName}</h4>
                                  <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 font-semibold text-[11px]">
                                    {tutor.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                                  </span>
                                  <span className="text-[11px] text-slate-500">
                                    {genderText}
                                    {age ? ` • ${age} tuổi` : ''}
                                  </span>
                                </div>
                                <div className="text-slate-600 flex items-center gap-1.5 flex-wrap">
                                  <GraduationCap size={14} className="text-indigo-500 shrink-0" />
                                  <span>{tutor.qualification || 'Chưa cập nhật học vị'}</span>
                                  {tutor.publicProfile?.university && (
                                    <span className="text-slate-500">• {tutor.publicProfile.university}</span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-2">
                                  {tutor.occupation && <span>Nghề nghiệp: {tutor.occupation}</span>}
                                  {tutor.publicProfile?.major && <span>• Ngành: {tutor.publicProfile.major}</span>}
                                  {tutor.publicProfile?.experienceYears !== undefined && (
                                    <span>• {tutor.publicProfile.experienceYears} năm kinh nghiệm</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1 shrink-0 text-right">
                              <div className="inline-flex items-center gap-1 text-sm font-bold text-amber-600">
                                <Star size={14} fill="#d97706" />
                                <span>{tutor.ratingAvg ? Number(tutor.ratingAvg).toFixed(1) : '5.0'}</span>
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {tutor._count?.reviews ?? 0} đánh giá • {tutor._count?.classes ?? 0} lớp
                              </div>
                            </div>
                          </div>

                          {/* CV Năng lực & Thành tích (nếu gia sư đã cập nhật) */}
                          {(tutor.publicProfile?.achievements ||
                            tutor.publicProfile?.bio ||
                            (tutor.publicProfile?.teachingAreas && tutor.publicProfile.teachingAreas.length > 0)) && (
                            <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-2 text-[11px]">
                              {tutor.publicProfile?.achievements && (
                                <div className="p-2 rounded-lg bg-amber-50/70 border border-amber-200/60 text-amber-900">
                                  <strong className="font-semibold">Thành tích nổi bật:</strong>{' '}
                                  {tutor.publicProfile.achievements}
                                </div>
                              )}
                              {tutor.publicProfile?.bio && (
                                <div className="text-slate-600 leading-relaxed">
                                  <strong className="text-slate-800">Phương pháp & Giới thiệu:</strong>{' '}
                                  {tutor.publicProfile.bio}
                                </div>
                              )}
                              {((tutor.publicProfile?.teachingModes && tutor.publicProfile.teachingModes.length > 0) ||
                                (tutor.publicProfile?.teachingAreas && tutor.publicProfile.teachingAreas.length > 0)) && (
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {tutor.publicProfile?.teachingModes?.map((m) => (
                                    <span
                                      key={m}
                                      className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-medium"
                                    >
                                      {m === 'ONLINE' ? 'Nhận dạy Online' : 'Nhận dạy tại nhà'}
                                    </span>
                                  ))}
                                  {tutor.publicProfile?.teachingAreas?.slice(0, 5).map((area) => (
                                    <span
                                      key={area}
                                      className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200/60"
                                    >
                                      {area}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Môn dạy */}
                          {tutor.tutorSubjects && tutor.tutorSubjects.length > 0 && (
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                                <BookOpen size={13} className="text-indigo-600" />
                                <span>Môn học & khối lớp đăng ký dạy</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {tutor.tutorSubjects.map((ts, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 font-medium inline-flex items-center gap-1"
                                  >
                                    {ts.subject} ({ts.grade})
                                    {ts.isVerified && <CheckCircle size={12} className="text-emerald-600" />}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Bảo mật liên hệ */}
                          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 flex items-start gap-2">
                            <Phone size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                            {detailReq.depositPaid ? (
                              <div className="text-emerald-800">
                                Gia sư đã hoàn tất cọc nhận lớp ({formatVND(depositAmt)}). Số điện thoại liên hệ:{' '}
                                <strong className="text-slate-900">{tutor.user?.phone || 'Chưa cập nhật'}</strong>
                              </div>
                            ) : (
                              <div className="text-slate-600">
                                Số điện thoại và địa chỉ chi tiết sẽ được mở khóa sau khi bạn bấm{' '}
                                <strong>Duyệt gia sư</strong> và gia sư hoàn tất cọc cam kết nhận lớp với trung tâm.
                              </div>
                            )}
                          </div>

                          {/* Hành động theo giai đoạn */}
                          {stage.key === 'PROPOSED' && (
                            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2.5">
                              <button
                                type="button"
                                onClick={() => setRejectingReq(detailReq)}
                                className="px-4 py-2 bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
                              >
                                Đổi gia sư khác
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApproveProposedTutor(detailReq)}
                                disabled={approvingId === detailReq.id}
                                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors inline-flex items-center gap-1.5"
                              >
                                {approvingId === detailReq.id ? (
                                  <Loader size={14} className="animate-spin" />
                                ) : (
                                  <>
                                    <Check size={14} /> Đồng ý gia sư này
                                  </>
                                )}
                              </button>
                            </div>
                          )}

                          {stage.key === 'TRIAL_SCHEDULING' && (
                            <div className="pt-2 border-t border-slate-100 flex justify-end">
                              <button
                                type="button"
                                onClick={() => openTrialScheduleModal(detailReq)}
                                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors inline-flex items-center gap-1.5"
                              >
                                <Calendar size={14} /> Đề xuất lịch dạy thử
                              </button>
                            </div>
                          )}

                          {stage.key === 'TRIAL_ONGOING' && (
                            <div className="pt-2 border-t border-slate-100 space-y-3">
                              <div className="p-3 rounded-lg bg-sky-50/70 border border-sky-200/80 space-y-1">
                                <div>
                                  <span className="text-slate-500">Lịch thử bạn đề xuất: </span>
                                  <strong className="text-slate-800">{detailReq.trialScheduleClient}</strong>
                                </div>
                                <div>
                                  <span className="text-slate-500">Phản hồi gia sư: </span>
                                  <strong
                                    className={
                                      detailReq.trialScheduleTutor === 'Đồng ý' ? 'text-emerald-700' : 'text-amber-700'
                                    }
                                  >
                                    {detailReq.trialScheduleTutor || 'Đang chờ gia sư phản hồi'}
                                  </strong>
                                </div>
                              </div>
                              <div className="flex flex-wrap justify-end gap-2">
                                {detailReq.trialScheduleTutor && detailReq.trialScheduleTutor !== 'Đồng ý' && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        await api.post(`/api/v1/tutor-requests/${detailReq.id}/propose-trial-schedule`, {
                                          trialSchedule: detailReq.trialScheduleTutor,
                                        });
                                        toast.success('Đã đồng ý lịch dạy thử do gia sư đề xuất!');
                                        await fetchRequests();
                                      } catch (err: any) {
                                        toast.error(err.response?.data?.message || 'Không thể chốt lịch');
                                      }
                                    }}
                                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                                  >
                                    Đồng ý lịch GS đề xuất
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openTrialScheduleModal(detailReq)}
                                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                                >
                                  Đổi lịch thử
                                </button>
                                <button
                                  type="button"
                                  disabled={!detailReq.trialScheduleTutor}
                                  title={!detailReq.trialScheduleTutor ? 'Chờ gia sư phản hồi lịch hoặc hoàn thành dạy thử' : ''}
                                  onClick={() => openTrialEvalModal(detailReq)}
                                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Đánh giá buổi thử
                                </button>
                              </div>
                            </div>
                          )}

                          {stage.key === 'TRIAL_EVALUATING' && (
                            <div className="pt-2 border-t border-slate-100 space-y-3">
                              <div className="p-3 rounded-lg bg-indigo-50/60 border border-indigo-200 space-y-1">
                                <div className="font-semibold text-emerald-700">Gia sư đã hoàn thành buổi dạy thử</div>
                                {detailReq.tutorTrialNotes && (
                                  <p className="text-slate-600 italic">Nhận xét từ gia sư: "{detailReq.tutorTrialNotes}"</p>
                                )}
                              </div>
                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => openTrialEvalModal(detailReq)}
                                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                                >
                                  <Star size={14} /> Đánh giá dạy thử & Chốt lịch học
                                </button>
                              </div>
                            </div>
                          )}

                          {stage.key === 'TRIAL_FAILED_REVIEW' && (
                            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                              <div className="font-semibold">Bạn đã đánh giá buổi thử chưa đạt</div>
                              <p className="text-slate-600 mt-0.5">
                                Phản hồi: "{detailReq.clientTrialFeedback}". Trung tâm đang xét xử lý và ghép gia sư mới cho con.
                              </p>
                            </div>
                          )}

                          {stage.key === 'MATCHED' && (
                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                              <span className="text-emerald-700 font-semibold">
                                Đã chốt lớp chính thức ({detailReq.finalSessionsPerWeek || detailReq.sessionsPerWeek}{' '}
                                buổi/tuần)
                              </span>
                              <Link
                                to="/client/attendance"
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors"
                              >
                                Theo dõi lớp học &rarr;
                              </Link>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="py-6 text-center text-slate-500">
                          {isCancelled
                            ? 'Yêu cầu này đã bị hủy.'
                            : 'Trung tâm đang sàng lọc hồ sơ và sẽ sớm đề xuất gia sư phù hợp nhất cho gia đình.'}
                        </div>
                      )}
                    </div>

                    {/* Khối 2: Danh sách gia sư ứng tuyển */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3 text-xs">
                      <div className="pb-2.5 border-b border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Users size={15} className="text-indigo-600" />
                          <h3 className="text-sm font-bold text-slate-800">Gia sư ứng tuyển nhận lớp</h3>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-semibold">
                          {applicants.length} ứng viên
                        </span>
                      </div>

                      {applicants.length === 0 ? (
                        <div className="py-6 text-center text-slate-400">
                          Chưa có gia sư nào tự ứng tuyển trực tiếp. Đội ngũ học vụ vẫn đang chủ động lọc ứng viên phù hợp từ kho gia sư.
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {applicants.map((app) => {
                            const appTutor = app.tutor;
                            const stMeta = APP_STATUS_META[app.status] || {
                              label: app.status,
                              cls: 'bg-slate-100 text-slate-600 border-slate-200',
                            };
                            return (
                              <div key={app.id} className="py-3 first:pt-1 last:pb-1 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 font-semibold flex items-center justify-center text-xs shrink-0">
                                      {appTutor?.fullName?.charAt(0)?.toUpperCase() || 'G'}
                                    </div>
                                    <div className="min-w-0">
                                      <div className="font-semibold text-slate-800 truncate">
                                        {appTutor?.fullName || 'Gia sư ứng tuyển'}
                                      </div>
                                      <div className="text-[11px] text-slate-500 flex items-center gap-1.5 truncate">
                                        <span>{appTutor?.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}</span>
                                        {appTutor?.qualification && (
                                          <>
                                            <span>•</span>
                                            <span className="truncate">{appTutor.qualification}</span>
                                          </>
                                        )}
                                        <span>•</span>
                                        <span className="text-amber-600 font-semibold inline-flex items-center gap-0.5">
                                          <Star size={11} fill="#d97706" />
                                          {appTutor?.ratingAvg ? Number(appTutor.ratingAvg).toFixed(1) : '5.0'}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  <span
                                    className={`px-2 py-0.5 rounded border text-[11px] font-medium shrink-0 ${stMeta.cls}`}
                                  >
                                    {stMeta.label}
                                  </span>
                                </div>

                                {app.coverLetter && (
                                  <div className="pl-10 text-[11px] text-slate-600 bg-slate-50/70 p-2 rounded-lg border border-slate-100">
                                    "{app.coverLetter}"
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
            );
          })()
        ) : (
          /* ================= DANH SÁCH THEO DÕI YÊU CẦU ================= */
          <>
            {/* Thanh lọc trạng thái + lọc theo con + nút Tạo yêu cầu */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                {[
                  { key: 'ALL', label: `Tất cả (${requests.length})` },
                  { key: 'NEW', label: `Chờ ghép (${requests.filter((r) => r.status === 'NEW').length})` },
                  {
                    key: 'CONSULTING',
                    label: `Đang duyệt & Dạy thử (${requests.filter((r) => r.status === 'CONSULTING').length})`,
                  },
                  { key: 'MATCHED', label: `Đã thành lớp (${requests.filter((r) => r.status === 'MATCHED').length})` },
                  { key: 'CANCELLED', label: `Đã hủy (${requests.filter((r) => r.status === 'CANCELLED').length})` },
                ].map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setFilterStatus(pill.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap border ${
                      filterStatus === pill.key
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {studentFilterOptions.length > 1 && (
                  <select
                    value={filterStudentId}
                    onChange={(e) => setFilterStudentId(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="ALL">Tất cả các con ({studentFilterOptions.length})</option>
                    {studentFilterOptions.map((st) => (
                      <option key={st.id} value={st.id}>
                        Bé {st.fullName}
                      </option>
                    ))}
                  </select>
                )}

                <Link
                  to="/client/request-tutor"
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} /> Tạo yêu cầu
                </Link>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="bg-white rounded-xl border border-slate-200 py-14 text-slate-400 text-xs flex flex-col items-center gap-2.5">
                <Loader size={22} className="animate-spin text-indigo-600" />
                <span>Đang tải danh sách yêu cầu tìm gia sư...</span>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="py-12 text-center bg-white border border-slate-200 rounded-xl shadow-sm space-y-3">
                <ClipboardList size={38} className="mx-auto text-slate-300" />
                <p className="text-sm font-semibold text-slate-800">
                  {filterStatus === 'ALL' && filterStudentId === 'ALL'
                    ? 'Bạn chưa gửi yêu cầu tìm gia sư nào'
                    : 'Không có yêu cầu nào khớp bộ lọc'}
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Hãy tạo yêu cầu tìm gia sư để trung tâm lọc ứng viên phù hợp với môn học, lịch rảnh và học lực của con.
                </p>
                <div className="pt-1">
                  <Link
                    to="/client/request-tutor"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                  >
                    <Plus size={14} /> Tạo yêu cầu tìm gia sư
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                {/* Table Header */}
                <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <div className="col-span-3">Môn học & Học sinh</div>
                  <div className="col-span-3">Học phí & Lịch rảnh</div>
                  <div className="col-span-2">Gia sư / Ứng tuyển</div>
                  <div className="col-span-2">Trạng thái</div>
                  <div className="col-span-2 text-right">Chi tiết</div>
                </div>

                <div className="divide-y divide-slate-100">
                  {(() => {
                    const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
                    const safePage = Math.min(currentPage, totalPages);
                    const paginatedRequests = filteredRequests.slice((safePage - 1) * pageSize, safePage * pageSize);
                    return paginatedRequests.map((req) => {
                      const stage = getRequestStage(req);
                      const tutor = req.proposedTutor;
                      const applicantsCount = req.classApplications?.length || 0;
                      const isCancelled = req.status === 'CANCELLED';
                      const needsParentAction =
                        stage.key === 'PROPOSED' ||
                        stage.key === 'TRIAL_SCHEDULING' ||
                        stage.key === 'TRIAL_EVALUATING';

                      return (
                        <div
                          key={req.id}
                          onClick={() => setDetailRequestId(req.id)}
                          className="px-4 py-3.5 lg:px-5 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-start lg:items-center hover:bg-slate-50/80 transition-colors cursor-pointer"
                        >
                          {/* Col 1: Môn học & Bé */}
                          <div className="lg:col-span-3 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-slate-900 text-sm">{req.subject}</span>
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                                {req.grade}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5 truncate">
                              Bé <strong className="font-medium text-slate-700">{req.student?.fullName || 'Học viên'}</strong>
                              {' • '}
                              {req.learningMode === 'ONLINE' ? 'Online' : 'Tại nhà'}
                            </div>
                          </div>

                          {/* Col 2: Học phí & Lịch */}
                          <div className="lg:col-span-3 text-xs min-w-0">
                            <div className="font-medium text-slate-800">
                              <span className="text-indigo-600 font-semibold">
                                {formatVND(Number(req.budgetPerSession))}
                              </span>
                              /buổi • {req.sessionsPerWeek} buổi/tuần
                            </div>
                            <div className="text-[11px] text-slate-500 truncate mt-0.5" title={req.scheduleNotes}>
                              {req.scheduleNotes}
                            </div>
                          </div>

                          {/* Col 3: Gia sư / Ứng tuyển */}
                          <div className="lg:col-span-2 text-xs min-w-0">
                            {tutor && !isCancelled ? (
                              <div>
                                <div className="font-semibold text-slate-800 truncate">{tutor.fullName}</div>
                                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                                  <span>{tutor.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}</span>
                                  <span>•</span>
                                  <span className="text-amber-600 font-semibold inline-flex items-center gap-0.5">
                                    <Star size={10} fill="#d97706" />
                                    {tutor.ratingAvg ? Number(tutor.ratingAvg).toFixed(1) : '5.0'}
                                  </span>
                                </div>
                              </div>
                            ) : applicantsCount > 0 && !isCancelled ? (
                              <span className="inline-flex items-center gap-1 text-indigo-700 font-medium">
                                <Users size={13} /> {applicantsCount} gia sư ứng tuyển
                              </span>
                            ) : (
                              <span className="text-slate-400">
                                {isCancelled ? '—' : 'Chờ trung tâm ghép'}
                              </span>
                            )}
                          </div>

                          {/* Col 4: Trạng thái */}
                          <div className="lg:col-span-2">
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border inline-flex items-center gap-1.5 ${stage.badgeClass}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${stage.dotClass}`}></span>
                              {stage.label}
                            </span>
                            {!isCancelled && (
                              <div className="text-[11px] text-slate-400 mt-1">Bước {stage.stepNumber}/7</div>
                            )}
                            {(() => {
                              const nowMs = Date.now();
                              const createdMs = req.createdAt ? new Date(req.createdAt).getTime() : nowMs;
                              const approvedMs = req.clientApprovedAt ? new Date(req.clientApprovedAt).getTime() : null;
                              const isOver24hNew = stage.key === 'NEW' && nowMs - createdMs > 24 * 3600 * 1000;
                              const isOver24hProposed = stage.key === 'PROPOSED' && nowMs - createdMs > 24 * 3600 * 1000;
                              const isOver24hDeposit =
                                stage.key === 'AWAITING_DEPOSIT' &&
                                approvedMs !== null &&
                                nowMs - approvedMs > 24 * 3600 * 1000;

                              if (isOver24hProposed) {
                                return <div className="text-[10px] font-bold text-amber-700 mt-0.5">⏰ Chờ bạn duyệt (&gt; 24h)</div>;
                              }
                              if (isOver24hDeposit) {
                                return <div className="text-[10px] font-bold text-rose-600 mt-0.5">⚠️ GS chưa cọc (&gt; 24h)</div>;
                              }
                              if (isOver24hNew) {
                                return <div className="text-[10px] font-semibold text-indigo-600 mt-0.5">⏳ Đang ưu tiên ghép (&gt; 24h)</div>;
                              }
                              return null;
                            })()}
                          </div>

                          {/* Col 5: Xem chi tiết */}
                          <div className="lg:col-span-2 flex items-center lg:justify-end">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDetailRequestId(req.id);
                              }}
                              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                                needsParentAction
                                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                  : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
                              }`}
                            >
                              <Eye size={13} />
                              <span>{needsParentAction ? 'Xem & xử lý' : 'Xem chi tiết'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>

                {/* Thanh Phân Trang */}
                {(() => {
                  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
                  const safePage = Math.min(currentPage, totalPages);
                  const startIdx = (safePage - 1) * pageSize + 1;
                  const endIdx = Math.min(safePage * pageSize, filteredRequests.length);
                  return (
                    <div className="px-4 py-3 lg:px-5 bg-slate-50/80 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2 text-slate-500">
                        <span>
                          Hiển thị <strong className="text-slate-700">{startIdx}–{endIdx}</strong> /{' '}
                          <strong className="text-slate-700">{filteredRequests.length}</strong> yêu cầu
                        </span>
                        <select
                          value={pageSize}
                          onChange={(e) => {
                            setPageSize(Number(e.target.value));
                            setCurrentPage(1);
                          }}
                          className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
                        >
                          <option value={5}>5 / trang</option>
                          <option value={10}>10 / trang</option>
                          <option value={20}>20 / trang</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={safePage <= 1}
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          &lt; Trước
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-7 h-7 rounded-lg font-bold transition-all cursor-pointer ${
                              safePage === pageNum
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {pageNum}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={safePage >= totalPages}
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          Sau &gt;
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </>
        )}

        {/* MODAL 2: YÊU CẦU ĐỔI GIA SƯ KHÁC */}
        {rejectingReq && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100 relative">
              <button
                onClick={() => setRejectingReq(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <AlertCircle size={18} className="text-rose-600" /> Yêu cầu đổi Gia sư khác
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Chia sẻ lý do để trung tâm đề xuất gia sư khác phù hợp hơn cho bé {rejectingReq.student?.fullName}.
                </p>
              </div>
              <form onSubmit={handleRejectProposedTutor} className="space-y-3 text-xs">
                {[
                  'Chưa phù hợp lịch học mong muốn',
                  'Mong muốn gia sư có nhiều kinh nghiệm hơn',
                  'Muốn đổi đối tượng (Giáo viên / Sinh viên) hoặc giới tính',
                  'OTHER',
                ].map((opt) => (
                  <label
                    key={opt}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer ${
                      rejectReason === opt ? 'border-rose-300 bg-rose-50 text-rose-800 font-semibold' : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="rejectReason"
                      checked={rejectReason === opt}
                      onChange={() => setRejectReason(opt)}
                    />
                    <span>{opt === 'OTHER' ? 'Lý do khác...' : opt}</span>
                  </label>
                ))}
                {rejectReason === 'OTHER' && (
                  <textarea
                    required
                    rows={3}
                    placeholder="Nhập lý do cụ thể..."
                    value={customRejectReason}
                    onChange={(e) => setCustomRejectReason(e.target.value)}
                    className="w-full p-3 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rose-400"
                  />
                )}
                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setRejectingReq(null)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReject}
                    className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl cursor-pointer"
                  >
                    {submittingReject ? 'Đang gửi...' : 'Gửi yêu cầu đổi'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 3: ĐỀ XUẤT LỊCH DẠY THỬ (Sau khi Gia sư nộp cọc) */}
        {scheduleReq && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100 relative">
              <button
                onClick={() => setScheduleReq(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  Bước 4 • Lên lịch dạy thử
                </div>
                <h3 className="text-base font-bold text-slate-800 mt-0.5">
                  Đề xuất thời gian dạy thử đầu tiên
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Gia sư: <strong>{scheduleReq.proposedTutor?.fullName}</strong> • Môn {scheduleReq.subject}
                </p>
              </div>
              <form onSubmit={handleProposeTrialSchedule} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Chọn nhanh từ ca rảnh hoặc tự nhập khung giờ *
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {parseAvailableSlots(scheduleReq.scheduleNotes).map((slot, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setTrialSlotText(slot)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer ${
                          trialSlotText === slot
                            ? 'bg-indigo-50 border-indigo-400 text-indigo-700 font-semibold'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    required
                    value={trialSlotText}
                    onChange={(e) => setTrialSlotText(e.target.value)}
                    placeholder="Ví dụ: Tối Thứ 5 (19:30 - 21:00)"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ngày dạy thử dự kiến *</label>
                  <DateInput
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={trialDate}
                    onChange={(iso) => setTrialDate(iso)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-xs"
                  />
                </div>
                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setScheduleReq(null)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={submittingSchedule}
                    className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl cursor-pointer"
                  >
                    {submittingSchedule ? 'Đang gửi...' : 'Gửi lịch dạy thử'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 4: ĐÁNH GIÁ DẠY THỬ & CHỐT LỊCH CHÍNH THỨC */}
        {evalReq && (() => {
          const origSessions = evalReq.sessionsPerWeek || 2;
          const baseDeposit = Number(evalReq.depositAmount || origSessions * 250000);
          const reducedSessions = Math.max(0, origSessions - evalFinalSessions);
          const expectedRefund = reducedSessions > 0 ? (baseDeposit * reducedSessions) / origSessions : 0;

          return (
            <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-100">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Đánh giá Dạy thử & Chốt lớp chính thức</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Môn {evalReq.subject} • Bé {evalReq.student?.fullName} • GS {evalReq.proposedTutor?.fullName}
                    </p>
                  </div>
                  <button
                    onClick={() => setEvalReq(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleTrialEvalSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
                  {evalReq.tutorTrialNotes && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                      <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <MessageSquare size={14} className="text-indigo-600" />
                        <span>Nhận xét của gia sư sau buổi thử:</span>
                      </div>
                      <p className="text-slate-600 italic">"{evalReq.tutorTrialNotes}"</p>
                    </div>
                  )}

                  {/* Lựa chọn ĐẠT / KHÔNG ĐẠT */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setEvalPassed(true)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        evalPassed
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900 ring-1 ring-emerald-200'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 size={16} className="text-emerald-600" /> ĐẠT — Chốt học chính thức
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Hài lòng với gia sư, chốt số buổi/tuần và thời khóa biểu cố định.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEvalPassed(false)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        !evalPassed
                          ? 'bg-rose-50 border-rose-400 text-rose-900 ring-1 ring-rose-200'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5">
                        <Ban size={16} className="text-rose-600" /> KHÔNG ĐẠT — Đổi gia sư
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Chưa phù hợp. Gửi phản hồi để trung tâm phân xử cọc và ghép gia sư mới.
                      </p>
                    </button>
                  </div>

                  {evalPassed ? (
                    <div className="p-4 bg-indigo-50/40 border border-indigo-100 rounded-2xl space-y-4">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Chốt số buổi học chính thức / tuần (ban đầu: {origSessions} buổi):
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {Array.from({ length: origSessions }, (_, idx) => idx + 1).map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => handleFinalSessionsChange(n)}
                              className={`px-3.5 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                                evalFinalSessions === n
                                  ? 'bg-indigo-600 border-indigo-600 text-white'
                                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {n} buổi/tuần
                            </button>
                          ))}
                        </div>
                        {reducedSessions > 0 && (
                          <div className="mt-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-900">
                            Do giảm {reducedSessions} buổi/tuần, hệ thống tự động sinh Phiếu hoàn cọc chênh lệch{' '}
                            <strong>{formatVND(expectedRefund)}</strong> cho gia sư.
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="block font-semibold text-slate-700">
                          Thời khóa biểu chính thức hàng tuần ({evalFinalSessions} buổi):
                        </label>
                        {evalSchedules.map((sched, idx) => (
                          <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-xl border border-slate-200">
                            <span className="col-span-3 font-medium text-slate-500 pl-1">Buổi {idx + 1}</span>
                            <select
                              value={sched.dayOfWeek}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10);
                                setEvalSchedules((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, dayOfWeek: val } : item)),
                                );
                              }}
                              className="col-span-4 px-2 py-1.5 border border-slate-200 rounded-lg bg-slate-50 font-medium"
                            >
                              {WEEKDAY_OPTIONS.map((w) => (
                                <option key={w.value} value={w.value}>
                                  {w.label}
                                </option>
                              ))}
                            </select>
                            <input
                              type="time"
                              value={sched.slotStart}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEvalSchedules((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, slotStart: val } : item)),
                                );
                              }}
                              className="col-span-2 px-1.5 py-1.5 border border-slate-200 rounded-lg"
                            />
                            <input
                              type="time"
                              value={sched.slotEnd}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEvalSchedules((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, slotEnd: val } : item)),
                                );
                              }}
                              className="col-span-3 px-1.5 py-1.5 border border-slate-200 rounded-lg"
                            />
                          </div>
                        ))}
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Ngày bắt đầu học chính thức *</label>
                        <DateInput
                          required
                          value={evalStartDate}
                          onChange={(iso) => setEvalStartDate(iso)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-xs"
                        />
                      </div>
                    </div>
                  ) : null}

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      {evalPassed ? 'Nhận xét thêm (tùy chọn)' : 'Lý do không đạt / phản ánh chi tiết (bắt buộc) *'}
                    </label>
                    <textarea
                      rows={3}
                      required={!evalPassed}
                      value={evalComment}
                      onChange={(e) => setEvalComment(e.target.value)}
                      placeholder={
                        evalPassed
                          ? 'Ví dụ: Cô giảng dễ hiểu, con hợp tác tốt...'
                          : 'Ví dụ: Gia sư đi muộn không báo trước, hoặc phương pháp dạy chưa hợp với con...'
                      }
                      className="w-full p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>

                  <div className="flex gap-2.5 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setEvalReq(null)}
                      className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                    >
                      Đóng
                    </button>
                    <button
                      type="submit"
                      disabled={submittingEval}
                      className={`flex-1 py-2.5 text-white font-semibold rounded-xl cursor-pointer ${
                        evalPassed ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-rose-600 hover:bg-rose-700'
                      }`}
                    >
                      {submittingEval
                        ? 'Đang xử lý...'
                        : evalPassed
                        ? 'Xác nhận & Mở lớp chính thức'
                        : 'Gửi đánh giá Không đạt'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          );
        })()}

        {/* MODAL 5: CHỈNH SỬA YÊU CẦU */}
        {editingReq && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto relative">
              <button
                onClick={() => setEditingReq(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
              <div>
                <h3 className="text-base font-bold text-slate-800">Chỉnh sửa yêu cầu tìm Gia sư</h3>
                <p className="text-xs text-slate-500 mt-0.5">Học sinh: {editingReq.student?.fullName}</p>
              </div>
              <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Môn học *</label>
                    <input
                      type="text"
                      required
                      value={editForm.subject}
                      onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Cấp lớp *</label>
                    <input
                      type="text"
                      required
                      value={editForm.grade}
                      onChange={(e) => setEditForm({ ...editForm, grade: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Học phí / buổi</label>
                    <input
                      type="number"
                      required
                      min={50000}
                      step={10000}
                      value={editForm.budgetPerSession}
                      onChange={(e) => setEditForm({ ...editForm, budgetPerSession: parseInt(e.target.value, 10) || 0 })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Số buổi / tuần</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={7}
                      value={editForm.sessionsPerWeek}
                      onChange={(e) => setEditForm({ ...editForm, sessionsPerWeek: parseInt(e.target.value, 10) || 1 })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Lịch rảnh</label>
                  <input
                    type="text"
                    value={editForm.scheduleNotes}
                    onChange={(e) => setEditForm({ ...editForm, scheduleNotes: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hình thức học</label>
                  <select
                    value={editForm.learningMode}
                    onChange={(e) => setEditForm({ ...editForm, learningMode: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  >
                    <option value="OFFLINE">Học tại nhà (Offline)</option>
                    <option value="ONLINE">Học Online qua Zoom/Meet</option>
                  </select>
                </div>
                {editForm.learningMode === 'OFFLINE' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Địa chỉ học</label>
                    <input
                      type="text"
                      value={editForm.address}
                      onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    />
                  </div>
                )}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Yêu cầu riêng</label>
                  <textarea
                    rows={2}
                    value={editForm.requirements}
                    onChange={(e) => setEditForm({ ...editForm, requirements: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl resize-none"
                  />
                </div>
                <div className="flex gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingReq(null)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={submittingEdit}
                    className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl cursor-pointer"
                  >
                    {submittingEdit ? 'Đang lưu...' : 'Lưu thay đổi'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <ConfirmModal
          isOpen={Boolean(cancelConfirmReq)}
          title="Hủy yêu cầu tìm gia sư"
          message={`Bạn có chắc chắn muốn hủy yêu cầu tìm gia sư môn ${cancelConfirmReq?.subject || ''} cho bé ${cancelConfirmReq?.student?.fullName || ''}?`}
          confirmText="Xác nhận hủy"
          cancelText="Giữ lại"
          isDestructive
          onConfirm={() => {
            if (cancelConfirmReq) executeCancelRequest(cancelConfirmReq);
          }}
          onCancel={() => setCancelConfirmReq(null)}
        />
      </div>
    </PageTemplate>
  );
}
