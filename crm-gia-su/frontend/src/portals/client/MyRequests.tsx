import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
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
  UserCheck,
  MessageSquare,
  Search,
  RotateCcw,
  Send,
  Award,
  FileImage,
  ShieldCheck,
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import ConfirmModal from '../../components/ConfirmModal';
import SecureImage from '../../components/SecureImage';
import toast from 'react-hot-toast';
import { formatDate, toLocalDateKey, addDaysToDateKey } from '../../utils/date';
import DateInput from '../../components/DateInput';
import { calculateDepositAmount } from '../../utils/deposit';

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
    studentYear?: string;
    major?: string;
    graduationYear?: string;
    educationLevel?: string;
    workplace?: string;
    hometown?: string;
    voiceAccent?: string;
    experienceYears?: number;
    experience?: string;
    achievements?: string;
    bio?: string;
    teachingModes?: string[];
    province?: string;
    teachingAreas?: string[];
    minRatePerSession?: number;
  } | null;
  credentialDocs?: {
    degreeDocs?: string[];
    teachingDocs?: string[];
  } | null;
  tutorSchedules?: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }>;
  reviews?: Array<{ id: string; rating: number; comment?: string; createdAt: string; parent?: { fullName?: string } }>;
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
  trialStartTime?: string | null;
  trialEndTime?: string | null;
  trialCompleted: boolean;
  trialCompletedAt?: string | null;
  tutorTrialNotes?: string | null;
  clientTrialPassed?: boolean | null;
  clientTrialFeedback?: string | null;
  proposedOfficialSchedules?: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }> | null;
  proposedStartDate?: string | null;
  tutorOfficialAccepted?: boolean | null;
  tutorOfficialNote?: string | null;
  publishedAt?: string | null;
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
  | 'DRAFT'
  | 'NEW'
  | 'PUBLISHED'
  | 'PROPOSED'
  | 'AWAITING_DEPOSIT'
  | 'TRIAL_SCHEDULING'
  | 'TRIAL_ONGOING'
  | 'TRIAL_EVALUATING'
  | 'AWAITING_TUTOR_CONFIRM'
  | 'TUTOR_DECLINED_OFFICIAL'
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

function getTrialEndDateTime(req: TutorRequest): Date | null {
  if (!req.trialDate) return null;
  const dateObj = new Date(req.trialDate);
  if (isNaN(dateObj.getTime())) return null;
  const vn = new Date(dateObj.getTime() + 7 * 60 * 60 * 1000);
  const y = vn.getUTCFullYear();
  const m = String(vn.getUTCMonth() + 1).padStart(2, '0');
  const d = String(vn.getUTCDate()).padStart(2, '0');
  const timeStr = (req.trialEndTime || req.trialStartTime || '').trim();
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(timeStr)) {
    return new Date(`${y}-${m}-${d}T${timeStr}:00+07:00`);
  }
  return dateObj;
}

function formatVnDateTimeShort(date: Date, timeStr?: string | null): string {
  const vn = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const d = String(vn.getUTCDate()).padStart(2, '0');
  const m = String(vn.getUTCMonth() + 1).padStart(2, '0');
  const y = vn.getUTCFullYear();
  return timeStr ? `${timeStr} ngày ${d}/${m}/${y}` : `ngày ${d}/${m}/${y}`;
}

function isTrialTimePassed(req: TutorRequest): boolean {
  if (!req.depositPaid || req.trialScheduleTutor !== 'Đồng ý') return false;
  const endAt = getTrialEndDateTime(req);
  if (!endAt) return false;
  return Date.now() >= endAt.getTime();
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
  if (req.proposedTutorId && req.clientTrialPassed === true && req.tutorOfficialAccepted === false) {
    return {
      key: 'TUTOR_DECLINED_OFFICIAL',
      label: 'GS chưa thể nhận lớp chính thức',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      dotClass: 'bg-rose-500',
      stepNumber: 6,
    };
  }
  if (req.proposedTutorId && req.clientTrialPassed === true && req.status !== 'MATCHED') {
    return {
      key: 'AWAITING_TUTOR_CONFIRM',
      label: 'Chờ GS xác nhận dạy tiếp',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
      dotClass: 'bg-sky-500',
      stepNumber: 6,
    };
  }
  if (req.proposedTutorId && req.clientTrialPassed === false) {
    return {
      key: 'TRIAL_FAILED_REVIEW',
      label: 'Chờ Admin xét & đổi gia sư',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      dotClass: 'bg-amber-500',
      stepNumber: 6,
    };
  }
  if (req.proposedTutorId && (req.trialCompleted || isTrialTimePassed(req)) && req.clientTrialPassed === null) {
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
  if (req.status === 'DRAFT') {
    return {
      key: 'DRAFT',
      label: 'Bản nháp - Chưa gửi duyệt',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-300 border-dashed',
      dotClass: 'bg-slate-400',
      stepNumber: 0,
    };
  }
  if (req.status === 'PUBLISHED') {
    return {
      key: 'PUBLISHED',
      label: 'Đã duyệt đăng - Đang tuyển gia sư',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
      dotClass: 'bg-blue-500',
      stepNumber: 1,
    };
  }
  return {
    key: 'NEW',
    label: 'Mới gửi - Chờ Admin duyệt đăng',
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

// Tìm buổi học chính thức đầu tiên dựa trên ngày bắt đầu áp dụng & lịch cố định (khớp logic backend)
function computeFirstOfficialSession(
  startDateIso: string,
  schedules: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }>,
): { dateLabel: string; timeRange: string; isSameAsStart: boolean } | null {
  if (!startDateIso || !/^\d{4}-\d{2}-\d{2}$/.test(startDateIso) || schedules.length === 0) return null;
  const toJsDay = (d: number) => (d === 8 || d === 0 ? 0 : d - 1);
  const jsDayLabels = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const [sy, sm, sd] = startDateIso.split('-').map(Number);
  const cursor = new Date(Date.UTC(sy, sm - 1, sd, 12, 0, 0));

  for (let i = 0; i < 31; i++) {
    const jsDay = cursor.getUTCDay();
    const matched = schedules.find((s) => toJsDay(s.dayOfWeek) === jsDay);
    if (matched) {
      const dd = String(cursor.getUTCDate()).padStart(2, '0');
      const mm = String(cursor.getUTCMonth() + 1).padStart(2, '0');
      const yy = cursor.getUTCFullYear();
      return {
        dateLabel: `${jsDayLabels[jsDay]}, ${dd}/${mm}/${yy}`,
        timeRange: `${matched.slotStart || '19:30'} - ${matched.slotEnd || '21:00'}`,
        isSameAsStart: i === 0,
      };
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return null;
}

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
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(5);
  const [previewCredImage, setPreviewCredImage] = useState<{ url: string; title: string } | null>(null);

  const setFilterStatus = (status: string) => {
    setFilterStatusState(status);
    const next = new URLSearchParams(searchParams);
    if (status && status !== 'ALL') next.set('status', status);
    else next.delete('status');
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterStudentId, searchQuery]);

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
  const [trialStartTime, setTrialStartTime] = useState('19:30');
  const [trialEndTime, setTrialEndTime] = useState('21:00');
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
  const [submitDraftConfirmReq, setSubmitDraftConfirmReq] = useState<TutorRequest | null>(null);
  const [submittingDraftId, setSubmittingDraftId] = useState<string | null>(null);

  const executeSubmitDraft = async (req: TutorRequest) => {
    setSubmittingDraftId(req.id);
    try {
      await api.post(`/api/v1/tutor-requests/${req.id}/submit`);
      toast.success('Đã gửi yêu cầu! Yêu cầu đang chờ Admin duyệt đăng.');
      await fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi duyệt bản nháp');
    } finally {
      setSubmittingDraftId(null);
    }
  };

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
    const segments = scheduleNotes.split('|').map((s) => s.trim()).filter(Boolean);
    const caRanhSeg =
      segments.find((s) => /^ca\s*rảnh\s*:/i.test(s)) ||
      segments.find((s) => /\d{1,2}:\d{2}\s*[-–]\s*\d{1,2}:\d{2}/.test(s)) ||
      segments.find((s) => !/^thời\s*lượng/i.test(s)) ||
      segments[0];
    const clean = caRanhSeg.replace(/^ca\s*rảnh\s*:\s*/i, '').trim();
    const parts = clean.split(';').map((s) => s.trim()).filter(Boolean);
    return parts.length > 0 ? parts : [clean];
  };

  const render24hTimeSelect = (value: string, onChange: (next: string) => void) => {
    const [rawH, rawM] = (value || '00:00').split(':');
    const hh = String(Math.min(23, Math.max(0, Number(rawH) || 0))).padStart(2, '0');
    const mm = String(Math.min(59, Math.max(0, Number(rawM) || 0))).padStart(2, '0');
    const minuteOptions = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));
    if (!minuteOptions.includes(mm)) minuteOptions.push(mm);
    minuteOptions.sort();

    return (
      <div className="flex items-center gap-1 px-2.5 py-2 border border-slate-200 rounded-xl bg-white focus-within:border-indigo-500">
        <select
          value={hh}
          onChange={(e) => onChange(`${e.target.value}:${mm}`)}
          className="bg-transparent text-xs font-mono font-semibold text-slate-800 outline-none cursor-pointer flex-1"
          aria-label="Giờ (24h)"
        >
          {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map((h) => (
            <option key={h} value={h}>
              {h}h
            </option>
          ))}
        </select>
        <span className="text-slate-300 font-bold">:</span>
        <select
          value={mm}
          onChange={(e) => onChange(`${hh}:${e.target.value}`)}
          className="bg-transparent text-xs font-mono font-semibold text-slate-800 outline-none cursor-pointer flex-1"
          aria-label="Phút"
        >
          {minuteOptions.map((m) => (
            <option key={m} value={m}>
              {m}p
            </option>
          ))}
        </select>
      </div>
    );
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
  const extractTimeRange = (text: string) => {
    const m = text.match(/(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/);
    if (!m) return null;
    const pad = (hm: string) => {
      const [h, min] = hm.split(':');
      return `${String(Number(h)).padStart(2, '0')}:${min}`;
    };
    return { start: pad(m[1]), end: pad(m[2]) };
  };

  const getNextDateForSlot = (slotText: string, startHm?: string): string | null => {
    const s = slotText.toLowerCase();
    let targetDow: number | null = null;
    if (/chủ\s*nhật|\bcn\b/.test(s)) targetDow = 0;
    else if (/thứ\s*2|\bt2\b/.test(s)) targetDow = 1;
    else if (/thứ\s*3|\bt3\b/.test(s)) targetDow = 2;
    else if (/thứ\s*4|\bt4\b/.test(s)) targetDow = 3;
    else if (/thứ\s*5|\bt5\b/.test(s)) targetDow = 4;
    else if (/thứ\s*6|\bt6\b/.test(s)) targetDow = 5;
    else if (/thứ\s*7|\bt7\b/.test(s)) targetDow = 6;
    if (targetDow === null) return null;

    const now = new Date();
    let daysAhead = (targetDow - now.getDay() + 7) % 7;
    if (daysAhead === 0 && startHm) {
      const [h, m] = startHm.split(':').map(Number);
      const slotTime = new Date(now);
      slotTime.setHours(h || 0, m || 0, 0, 0);
      if (slotTime.getTime() <= now.getTime()) {
        daysAhead = 7;
      }
    }
    return addDaysToDateKey(now, daysAhead);
  };

  const formatShortDayMonth = (iso: string) => {
    const [, m, d] = iso.split('-');
    return d && m ? `${d}/${m}` : iso;
  };

  const openTrialScheduleModal = (req: TutorRequest) => {
    const slots = parseAvailableSlots(req.scheduleNotes);
    const defaultSlot = req.trialScheduleClient || slots[0] || 'Tối 19:30 - 21:00';
    setScheduleReq(req);
    setTrialSlotText(defaultSlot);
    const range = extractTimeRange(defaultSlot);
    const startVal = req.trialStartTime || range?.start || '19:30';
    const endVal = req.trialEndTime || range?.end || '21:00';
    setTrialStartTime(startVal);
    setTrialEndTime(endVal);
    const suggestDate = req.trialDate
      ? toLocalDateKey(req.trialDate)
      : getNextDateForSlot(defaultSlot, startVal) || addDaysToDateKey(new Date(), 2);
    setTrialDate(suggestDate);
  };

  const handleProposeTrialSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleReq) return;
    if (!trialDate) {
      toast.error('Vui lòng chọn ngày dạy thử');
      return;
    }
    if (!trialStartTime || !trialEndTime || trialEndTime <= trialStartTime) {
      toast.error('Giờ kết thúc dạy thử phải sau giờ bắt đầu');
      return;
    }
    const [y, m, d] = trialDate.split('-').map(Number);
    const localDt = new Date(y, (m || 1) - 1, d || 1);
    const dayNames = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    const autoScheduleText = `${dayNames[localDt.getDay()]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y} (${trialStartTime} - ${trialEndTime})`;

    setSubmittingSchedule(true);
    try {
      await api.post(`/api/v1/tutor-requests/${scheduleReq.id}/propose-trial-schedule`, {
        trialSchedule: autoScheduleText,
        trialDate,
        trialStartTime,
        trialEndTime,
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
    const minAfterTrial = req.trialDate ? addDaysToDateKey(req.trialDate, 1) : addDaysToDateKey(new Date(), 1);
    const defaultStart = addDaysToDateKey(new Date(), 2);
    setEvalStartDate(defaultStart > minAfterTrial ? defaultStart : minAfterTrial);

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
    if (evalPassed && evalReq.trialDate) {
      const trialKey = toLocalDateKey(evalReq.trialDate);
      if (evalStartDate <= trialKey) {
        toast.error(`Ngày bắt đầu học chính thức phải sau ngày dạy thử (${formatDate(evalReq.trialDate)}).`);
        return;
      }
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
      AWAITING_TUTOR_CONFIRM: 3,
      TUTOR_DECLINED_OFFICIAL: 4,
      TRIAL_SCHEDULING: 5,
      TRIAL_ONGOING: 6,
      AWAITING_DEPOSIT: 7,
      DRAFT: 7.5,
      PUBLISHED: 8,
      NEW: 9,
      TRIAL_FAILED_REVIEW: 10,
      MATCHED: 11,
      CANCELLED: 12,
    };

    const q = searchQuery.trim().toLowerCase();
    return requests
      .filter((r) => {
        if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
        const sid = r.student?.id || r.studentId;
        if (filterStudentId !== 'ALL' && sid !== filterStudentId) return false;
        if (q) {
          const match =
            (r.subject || '').toLowerCase().includes(q) ||
            (r.grade || '').toLowerCase().includes(q) ||
            (r.student?.fullName || '').toLowerCase().includes(q) ||
            (r.proposedTutor?.fullName || '').toLowerCase().includes(q) ||
            (r.scheduleNotes || '').toLowerCase().includes(q) ||
            (r.address || '').toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const pa = stagePriority[getRequestStage(a).key] ?? 99;
        const pb = stagePriority[getRequestStage(b).key] ?? 99;
        if (pa !== pb) return pa - pb;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [requests, filterStatus, filterStudentId, searchQuery]);

  const detailReq = useMemo(
    () => requests.find((r) => r.id === detailRequestId) || null,
    [requests, detailRequestId],
  );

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
            const depositAmt = Number(detailReq.depositAmount || calculateDepositAmount(detailReq.budgetPerSession, detailReq.sessionsPerWeek));
            const isMatched = detailReq.status === 'MATCHED';
            const isCancelled = detailReq.status === 'CANCELLED';
            const canEditOrCancel = !isMatched && !isCancelled && !detailReq.depositPaid;

            const birthYear = tutor?.dateOfBirth ? new Date(tutor.dateOfBirth).getFullYear() : null;
            const age = birthYear && birthYear > 1950 ? new Date().getFullYear() - birthYear : null;
            const rawGender = (tutor?.gender || '').trim();
            const genderText =
              rawGender === 'MALE' || rawGender === 'Nam'
                ? 'Nam'
                : rawGender === 'FEMALE' || rawGender === 'Nữ'
                  ? 'Nữ'
                  : rawGender === 'Khác'
                    ? 'Khác'
                    : '';
            const isMeaningful = (v?: string | null) => {
              if (!v) return false;
              const t = String(v).trim();
              return t.length > 0 && !['0', '-', '—', 'none', 'null', 'chưa rõ', 'chưa cập nhật'].includes(t.toLowerCase());
            };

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
                  : isTrialTimePassed(detailReq)
                  ? 'Đã qua giờ dạy thử — gia sư chưa bấm xác nhận'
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
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDetailRequestId(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={14} /> Quay lại danh sách
                  </button>

                  <div className="flex items-center gap-2 flex-wrap">
                    {detailReq.status === 'DRAFT' && (
                      <button
                        type="button"
                        disabled={submittingDraftId === detailReq.id}
                        onClick={() => setSubmitDraftConfirmReq(detailReq)}
                        className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                      >
                        {submittingDraftId === detailReq.id ? (
                          <Loader size={13} className="animate-spin" />
                        ) : (
                          <>
                            <Send size={13} /> Gửi chờ Admin duyệt
                          </>
                        )}
                      </button>
                    )}

                    {detailReq.status === 'DRAFT' && (
                      <button
                        type="button"
                        onClick={() => navigate(`/client/requests/${detailReq.id}/edit`)}
                        className="px-3.5 py-2 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Pencil size={13} /> Sửa bản nháp
                      </button>
                    )}

                    {canEditOrCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelConfirmReq(detailReq)}
                        disabled={cancellingId === detailReq.id}
                        className="px-3.5 py-2 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-rose-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5"
                      >
                        {cancellingId === detailReq.id ? (
                          <Loader size={13} className="animate-spin" />
                        ) : (
                          <>
                            <Ban size={13} /> {detailReq.status === 'DRAFT' ? 'Xóa bản nháp' : 'Hủy yêu cầu'}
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
                        className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <RefreshCw size={13} /> Đăng lại yêu cầu
                      </button>
                    )}
                  </div>
                </div>

                {/* Hero Summary Card */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono font-semibold text-slate-400">
                          #{detailReq.id.slice(0, 8).toUpperCase()}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1.5 ${stage.badgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${stage.dotClass}`}></span>
                          {stage.label}
                        </span>
                      </div>
                      <h2 className="text-lg font-extrabold text-slate-900">
                        {detailReq.subject} — {detailReq.grade}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Học sinh: <strong className="text-slate-700">{detailReq.student?.fullName || 'Học viên'}</strong>
                        <span className="mx-1.5 text-slate-300">•</span>
                        Tạo ngày {formatDate(detailReq.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* 4-stat summary strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-slate-100">
                    <div className="px-3.5 py-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100">
                      <div className="text-[10px] font-bold uppercase tracking-wide text-indigo-600/80">Học phí / buổi</div>
                      <div className="text-sm font-black text-indigo-700 mt-0.5 font-mono">
                        {formatVND(Number(detailReq.budgetPerSession))}
                      </div>
                    </div>
                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Tần suất</div>
                      <div className="text-sm font-extrabold text-slate-800 mt-0.5">
                        {detailReq.sessionsPerWeek} buổi / tuần
                      </div>
                    </div>
                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Hình thức</div>
                      <div className="text-sm font-extrabold text-slate-800 mt-0.5">
                        {detailReq.learningMode === 'ONLINE' ? 'Online' : 'Tại nhà'}
                      </div>
                    </div>
                    <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
                      <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-700/80">Dự kiến / tháng</div>
                      <div className="text-sm font-black text-emerald-700 mt-0.5 font-mono">
                        {formatVND(Number(detailReq.budgetPerSession) * Number(detailReq.sessionsPerWeek || 1) * 4)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Balanced 2-Col Content: Cột trái (5/12) = Lịch & Yêu cầu + Tiến trình 7 bước dọc | Cột phải (7/12) = Gia sư đề xuất */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* CỘT TRÁI (5/12): LỊCH & YÊU CẦU + TIẾN TRÌNH 7 BƯỚC */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4 text-xs">
                      <h3 className="text-sm font-bold text-slate-800 pb-2.5 border-b border-slate-100">
                        Lịch học &amp; Yêu cầu chi tiết
                      </h3>

                      <div className="space-y-3.5">
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                            <MapPin size={14} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-semibold text-slate-400">Địa điểm giảng dạy</div>
                            <div className="text-slate-800 font-medium mt-0.5 leading-relaxed">
                              {detailReq.learningMode === 'ONLINE'
                                ? 'Học Online qua Zoom / Google Meet'
                                : detailReq.address || 'Tại nhà phụ huynh'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                            <Clock size={14} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-semibold text-slate-400">Lịch rảnh dự kiến</div>
                            <div className="text-slate-800 font-medium mt-0.5 leading-relaxed whitespace-pre-line">
                              {detailReq.scheduleNotes}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                            <UserCheck size={14} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-semibold text-slate-400">Tiêu chí gia sư mong muốn</div>
                            <div className="text-slate-800 font-medium mt-0.5">
                              {detailReq.tutorTypePref === 'TEACHER'
                                ? 'Giáo viên'
                                : detailReq.tutorTypePref === 'STUDENT'
                                  ? 'Sinh viên'
                                  : 'Không yêu cầu đối tượng'}
                              {' • '}
                              {detailReq.tutorGenderPref === 'MALE' || detailReq.tutorGenderPref === 'Nam'
                                ? 'Nam'
                                : detailReq.tutorGenderPref === 'FEMALE' || detailReq.tutorGenderPref === 'Nữ'
                                  ? 'Nữ'
                                  : 'Không yêu cầu giới tính'}
                            </div>
                          </div>
                        </div>

                        {detailReq.requirements && (
                          <div className="flex items-start gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                              <MessageSquare size={14} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11px] font-semibold text-slate-400">Yêu cầu riêng của gia đình</div>
                              <div className="text-slate-700 mt-0.5 leading-relaxed whitespace-pre-line">
                                {detailReq.requirements}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Tiến trình 7 bước dạng dọc — cân đối chiều cao cột trái & hiện đủ mô tả từng bước */}
                    {!isCancelled && (
                      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3.5 text-xs">
                        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                          <h3 className="text-sm font-bold text-slate-800">Tiến trình tìm gia sư</h3>
                          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-[11px] font-bold">
                            {stage.key === 'DRAFT' ? 'Chưa gửi duyệt' : `Bước ${stage.stepNumber} / 7`}
                          </span>
                        </div>
                        <div className="space-y-0">
                          {steps.map((s, idx) => {
                            const done = stage.stepNumber > s.num || (stage.stepNumber === 7 && s.num === 7);
                            const active = stage.stepNumber === s.num && stage.key !== 'DRAFT';
                            const isLast = idx === steps.length - 1;
                            return (
                              <div key={s.num} className="flex items-start gap-3 relative">
                                {!isLast && (
                                  <div
                                    className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${
                                      done ? 'bg-emerald-300' : 'bg-slate-200'
                                    }`}
                                  />
                                )}
                                <div
                                  className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                                    done
                                      ? 'bg-emerald-600 text-white'
                                      : active
                                        ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                                  }`}
                                >
                                  {done ? '✓' : s.num}
                                </div>
                                <div className={`min-w-0 ${isLast ? 'pb-0.5' : 'pb-3.5'}`}>
                                  <div
                                    className={`font-bold leading-snug ${
                                      active ? 'text-indigo-700' : done ? 'text-slate-800' : 'text-slate-400'
                                    }`}
                                  >
                                    {s.title}
                                  </div>
                                  <div
                                    className={`text-[11px] mt-0.5 leading-relaxed ${
                                      active ? 'text-slate-600' : done ? 'text-slate-500' : 'text-slate-400'
                                    }`}
                                  >
                                    {s.desc}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* CỘT PHẢI (7/12): GIA SƯ ĐỀ XUẤT */}
                  <div className="lg:col-span-7">
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4 text-xs">
                      <div className="pb-2.5 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-800">Gia sư được trung tâm đề xuất</h3>
                        {tutor && (
                          <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/70">
                            {tutor.approvalStatus === 'APPROVED' ? 'Đã xác thực hồ sơ' : 'Đang duyệt'}
                          </span>
                        )}
                      </div>

                      {tutor && !isCancelled ? (() => {
                        const pub = tutor.publicProfile || {};
                        const degDocs = tutor.credentialDocs?.degreeDocs || [];
                        const teachDocs = tutor.credentialDocs?.teachingDocs || [];
                        const expText = isMeaningful(pub.experience) ? pub.experience : isMeaningful(pub.bio) ? pub.bio : '';
                        const achieveText = isMeaningful(pub.achievements) ? pub.achievements : '';
                        const eduDetail =
                          tutor.tutorType === 'TEACHER'
                            ? [pub.educationLevel, pub.graduationYear ? `TN ${pub.graduationYear}` : ''].filter(Boolean).join(' • ')
                            : [pub.educationLevel, pub.studentYear].filter(Boolean).join(' • ');
                        const modeLabel =
                          Array.isArray(pub.teachingModes) && pub.teachingModes.length > 0
                            ? pub.teachingModes
                                .map((m) => (m === 'ONLINE' ? 'Online' : m === 'OFFLINE' ? 'Tại nhà' : m))
                                .join(' & ')
                            : '';
                        const dayLabels: Record<number, string> = { 2: 'T2', 3: 'T3', 4: 'T4', 5: 'T5', 6: 'T6', 7: 'T7', 8: 'CN' };
                        const schedGroupedMap = new Map<number, Set<string>>();
                        (tutor.tutorSchedules || []).forEach((s) => {
                          const h = parseInt((s.slotStart || '0').split(':')[0], 10);
                          const shift = h < 12 ? 'Sáng' : h < 18 ? 'Chiều' : 'Tối';
                          if (!schedGroupedMap.has(s.dayOfWeek)) schedGroupedMap.set(s.dayOfWeek, new Set());
                          schedGroupedMap.get(s.dayOfWeek)!.add(shift);
                        });
                        const schedChips = Array.from(schedGroupedMap.entries())
                          .sort((a, b) => a[0] - b[0])
                          .map(([d, shifts]) => `${dayLabels[d] || `Thứ ${d}`}: ${Array.from(shifts).join(', ')}`);
                        const reqSubjectLower = (detailReq.subject || '').trim().toLowerCase();

                        return (
                        <div className="space-y-4">
                          {/* Profile header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-gradient-to-br from-slate-50 to-indigo-50/40 border border-slate-200/80">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <button
                                type="button"
                                onClick={() =>
                                  pub.avatarUrl && setPreviewCredImage({ url: pub.avatarUrl, title: `Ảnh đại diện — ${tutor.fullName}` })
                                }
                                className="w-14 h-14 rounded-2xl overflow-hidden bg-indigo-600 text-white flex items-center justify-center font-bold text-xl shrink-0 border-2 border-white shadow-sm cursor-pointer"
                              >
                                {pub.avatarUrl ? (
                                  <img
                                    src={pub.avatarUrl}
                                    alt={tutor.fullName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  tutor.fullName?.charAt(0)?.toUpperCase() || 'G'
                                )}
                              </button>
                              <div className="space-y-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="text-[15px] font-extrabold text-slate-900">{tutor.fullName}</h4>
                                  <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-bold text-[10px]">
                                    {tutor.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                                  </span>
                                  {(genderText || age) && (
                                    <span className="text-[11px] text-slate-500">
                                      {[genderText, age ? `${age} tuổi` : ''].filter(Boolean).join(' • ')}
                                    </span>
                                  )}
                                </div>
                                <div className="text-slate-700 flex items-center gap-1.5 flex-wrap font-medium">
                                  <GraduationCap size={14} className="text-indigo-500 shrink-0" />
                                  <span>{tutor.qualification || 'Đã xác thực hồ sơ'}</span>
                                  {isMeaningful(pub.university) && (
                                    <span className="text-slate-500 font-normal">• {pub.university}</span>
                                  )}
                                </div>
                                {isMeaningful(pub.major) && (
                                  <div className="text-[11px] text-slate-500">
                                    Chuyên ngành: <strong className="text-slate-700">{pub.major}</strong>
                                    {pub.experienceYears ? ` • ${pub.experienceYears} năm KN` : ''}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1 shrink-0 text-right">
                              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200/70 text-sm font-extrabold text-amber-600">
                                <Star size={14} fill="#d97706" />
                                <span>{tutor.ratingAvg ? Number(tutor.ratingAvg).toFixed(1) : '5.0'}</span>
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {tutor._count?.reviews ?? 0} đánh giá • {tutor._count?.classes ?? 0} lớp
                              </div>
                            </div>
                          </div>

                          {/* Lưới thông tin cốt lõi (Giọng nói, Quê quán, Khu vực, Học vấn, Nơi công tác, Hình thức) */}
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/70 text-[11px]">
                            {isMeaningful(pub.voiceAccent) && (
                              <div>
                                <div className="text-slate-400">Giọng nói</div>
                                <div className="font-bold text-slate-800 mt-0.5">{pub.voiceAccent}</div>
                              </div>
                            )}
                            {isMeaningful(pub.hometown) && (
                              <div>
                                <div className="text-slate-400">Quê quán</div>
                                <div className="font-bold text-slate-800 mt-0.5">{pub.hometown}</div>
                              </div>
                            )}
                            {isMeaningful(pub.province) && (
                              <div>
                                <div className="text-slate-400">Khu vực dạy</div>
                                <div className="font-bold text-slate-800 mt-0.5">{pub.province}</div>
                              </div>
                            )}
                            {isMeaningful(eduDetail) && (
                              <div>
                                <div className="text-slate-400">Bậc học / Trình độ</div>
                                <div className="font-bold text-slate-800 mt-0.5">{eduDetail}</div>
                              </div>
                            )}
                            {isMeaningful(pub.workplace) && (
                              <div>
                                <div className="text-slate-400">Nơi công tác</div>
                                <div className="font-bold text-slate-800 mt-0.5">{pub.workplace}</div>
                              </div>
                            )}
                            {modeLabel && (
                              <div>
                                <div className="text-slate-400">Hình thức dạy</div>
                                <div className="font-bold text-emerald-700 mt-0.5">{modeLabel}</div>
                              </div>
                            )}
                          </div>

                          {/* Kinh nghiệm & Thành tích (ẩn tự động nếu trống hoặc "0") */}
                          {(expText || achieveText) && (
                            <div className="space-y-2 text-[11px]">
                              {achieveText && (
                                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-amber-900 flex items-start gap-2">
                                  <Award size={14} className="text-amber-600 shrink-0 mt-0.5" />
                                  <div>
                                    <strong className="font-bold block text-amber-900">Thành tích nổi bật</strong>
                                    <span className="whitespace-pre-line">{achieveText}</span>
                                  </div>
                                </div>
                              )}
                              {expText && (
                                <div className="p-3 rounded-xl bg-white border border-slate-200/80 text-slate-700 leading-relaxed">
                                  <strong className="text-slate-900 font-bold block mb-0.5">Kinh nghiệm & phương pháp dạy</strong>
                                  <span className="whitespace-pre-line">{expText}</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Môn dạy (highlight môn khớp yêu cầu) */}
                          {tutor.tutorSubjects && tutor.tutorSubjects.length > 0 && (
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                                <BookOpen size={13} className="text-indigo-600" />
                                <span>Môn học & khối lớp đăng ký dạy</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {tutor.tutorSubjects.map((ts, idx) => {
                                  const isMatch = Boolean(reqSubjectLower && ts.subject.toLowerCase().includes(reqSubjectLower));
                                  return (
                                    <span
                                      key={idx}
                                      className={`px-2.5 py-1 rounded-lg border font-semibold inline-flex items-center gap-1 ${
                                        isMatch
                                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                          : 'bg-slate-50 text-slate-600 border-slate-200'
                                      }`}
                                    >
                                      {isMatch && <CheckCircle size={12} className="text-emerald-600" />}
                                      {ts.subject} ({ts.grade})
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Lịch rảnh dạy học (gom gọn theo ngày) */}
                          {schedChips.length > 0 && (
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                                <Calendar size={13} className="text-indigo-600" />
                                <span>Lịch rảnh có thể dạy ({(tutor.tutorSchedules || []).length} ca)</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {schedChips.map((chip, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[11px] font-semibold"
                                  >
                                    {chip}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Minh chứng học vấn (KHÔNG hiển thị CCCD) */}
                          {(degDocs.length > 0 || teachDocs.length > 0) && (
                            <div className="space-y-2 p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/70">
                              <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                                <FileImage size={13} className="text-indigo-600" />
                                <span>Bằng cấp & thành tích đã xác thực</span>
                                <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                  <ShieldCheck size={11} /> Đã kiểm duyệt CCCD
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {degDocs.map((u, idx) => (
                                  <button
                                    key={`deg-${idx}`}
                                    type="button"
                                    onClick={() => setPreviewCredImage({ url: u, title: `Bằng cấp / chứng chỉ #${idx + 1}` })}
                                    className="w-20 h-20 rounded-xl overflow-hidden bg-white border border-slate-200 hover:border-indigo-400 cursor-pointer transition-colors"
                                    title={`Xem bằng cấp #${idx + 1}`}
                                  >
                                    <SecureImage src={u} alt={`Bằng cấp ${idx + 1}`} className="w-full h-full object-cover" />
                                  </button>
                                ))}
                                {teachDocs.map((u, idx) => (
                                  <button
                                    key={`teach-${idx}`}
                                    type="button"
                                    onClick={() => setPreviewCredImage({ url: u, title: `Dạy học / bằng khen #${idx + 1}` })}
                                    className="w-20 h-20 rounded-xl overflow-hidden bg-white border border-slate-200 hover:border-indigo-400 cursor-pointer transition-colors"
                                    title={`Xem bằng khen #${idx + 1}`}
                                  >
                                    <SecureImage src={u} alt={`Bằng khen ${idx + 1}`} className="w-full h-full object-cover" />
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Đánh giá từ phụ huynh trước */}
                          {tutor.reviews && tutor.reviews.length > 0 && (
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                                <MessageSquare size={13} className="text-amber-500" />
                                <span>Đánh giá gần đây từ phụ huynh</span>
                              </div>
                              <div className="space-y-1.5">
                                {tutor.reviews.map((rv) => (
                                  <div key={rv.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-[11px]">
                                    <div className="flex items-center justify-between gap-2">
                                      <strong className="text-slate-700">{rv.parent?.fullName || 'Phụ huynh'}</strong>
                                      <span className="text-amber-600 font-bold inline-flex items-center gap-0.5">
                                        <Star size={11} fill="#d97706" /> {rv.rating}/5
                                      </span>
                                    </div>
                                    {rv.comment && <p className="text-slate-600 mt-0.5">{rv.comment}</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Bảo mật liên hệ */}
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2">
                            <Phone size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                            {detailReq.depositPaid ? (
                              <div className="text-emerald-800">
                                Gia sư đã hoàn tất cọc nhận lớp ({formatVND(depositAmt)}). Số điện thoại liên hệ:{' '}
                                <strong className="text-slate-900 font-mono">{tutor.user?.phone || 'Chưa cập nhật'}</strong>
                              </div>
                            ) : (
                              <div className="text-slate-600">
                                Số điện thoại và địa chỉ chi tiết sẽ được mở khóa sau khi bạn bấm{' '}
                                <strong>Đồng ý gia sư này</strong> và gia sư hoàn tất cọc cam kết nhận lớp với trung tâm.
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
                                Từ chối & đổi gia sư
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
                                {detailReq.trialScheduleTutor === 'Đồng ý' ? (
                                  <span className="px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5">
                                    <Check size={13} /> Đã chốt lịch dạy thử
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openTrialScheduleModal(detailReq)}
                                    className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                                  >
                                    Đổi lịch thử
                                  </button>
                                )}
                                {(() => {
                                  const endAt = getTrialEndDateTime(detailReq);
                                  const isAgreed = detailReq.trialScheduleTutor === 'Đồng ý';
                                  const timeText = endAt
                                    ? formatVnDateTimeShort(endAt, detailReq.trialEndTime || detailReq.trialStartTime)
                                    : null;
                                  const tip =
                                    isAgreed && timeText
                                      ? `Chờ qua giờ dạy thử (${timeText}) hoặc gia sư xác nhận hoàn thành để đánh giá`
                                      : 'Chờ gia sư đồng ý lịch và hoàn thành buổi dạy thử mới có thể đánh giá';
                                  return (
                                    <button
                                      type="button"
                                      disabled
                                      title={tip}
                                      className="px-4 py-2 bg-slate-200 text-slate-500 text-xs font-semibold rounded-lg cursor-not-allowed"
                                    >
                                      {isAgreed && timeText ? `Mở đánh giá sau ${timeText}` : 'Chờ dạy thử xong để đánh giá'}
                                    </button>
                                  );
                                })()}
                              </div>
                            </div>
                          )}

                          {stage.key === 'TRIAL_EVALUATING' && (
                            <div className="pt-2 border-t border-slate-100 space-y-3">
                              {detailReq.trialCompleted ? (
                                <div className="p-3 rounded-lg bg-indigo-50/60 border border-indigo-200 space-y-1">
                                  <div className="font-semibold text-emerald-700">Gia sư đã hoàn thành buổi dạy thử</div>
                                  {detailReq.tutorTrialNotes && (
                                    <p className="text-slate-600 italic">Nhận xét từ gia sư: "{detailReq.tutorTrialNotes}"</p>
                                  )}
                                </div>
                              ) : (
                                <div className="p-3 rounded-lg bg-amber-50/80 border border-amber-200 space-y-1">
                                  <div className="font-semibold text-amber-800">Đã qua giờ dạy thử — gia sư chưa bấm xác nhận</div>
                                  <p className="text-amber-700">
                                    Bạn có thể tự đánh giá kết quả buổi dạy thử ngay bên dưới (chọn <strong>Chưa đạt</strong> nếu gia sư vắng mặt hoặc không phù hợp).
                                  </p>
                                </div>
                              )}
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

                          {stage.key === 'AWAITING_TUTOR_CONFIRM' && (
                            <div className="pt-2 border-t border-slate-100">
                              <div className="p-3.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-900 space-y-1.5">
                                <div className="font-semibold">Đã gửi đề xuất chốt lớp ({detailReq.finalSessionsPerWeek || detailReq.sessionsPerWeek} buổi/tuần)</div>
                                <p className="text-slate-600">
                                  Đang chờ gia sư <strong>{detailReq.proposedTutor?.fullName}</strong> xác nhận đồng ý dạy tiếp & chốt lịch học chính thức
                                  {detailReq.proposedStartDate ? ` (bắt đầu ${formatDate(detailReq.proposedStartDate)})` : ''}.
                                </p>
                              </div>
                            </div>
                          )}

                          {stage.key === 'TUTOR_DECLINED_OFFICIAL' && (
                            <div className="pt-2 border-t border-slate-100">
                              <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 space-y-1">
                                <div className="font-semibold">Gia sư chưa thể nhận lớp chính thức</div>
                                <p className="text-slate-600">
                                  Lý do: "{detailReq.tutorOfficialNote || 'Chưa thể sắp xếp lịch'}". Trung tâm sẽ sớm hỗ trợ xử lý và ghép gia sư mới cho gia đình.
                                </p>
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
                        );
                      })() : (
                        <div className="py-6 text-center text-slate-500">
                          {isCancelled
                            ? 'Yêu cầu này đã bị hủy.'
                            : detailReq.status === 'DRAFT'
                              ? 'Yêu cầu đang ở trạng thái Bản nháp. Bấm "Gửi chờ Admin duyệt" khi bạn đã hoàn tất thông tin.'
                              : detailReq.status === 'NEW'
                                ? 'Yêu cầu đang chờ Admin duyệt đăng lên bảng tin tuyển gia sư.'
                                : detailReq.status === 'PUBLISHED'
                                  ? 'Yêu cầu đã được đăng lên bảng tin tuyển gia sư. Trung tâm sẽ gửi hồ sơ đề xuất ngay khi chọn được ứng viên phù hợp.'
                                  : 'Trung tâm đang xử lý và sẽ sớm đề xuất gia sư phù hợp cho gia đình.'}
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
            {/* Tiêu đề + Thanh tìm kiếm + lọc trạng thái dropdown + lọc theo con + nút Tạo yêu cầu */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3.5">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-base font-extrabold text-slate-800">Yêu Cầu Tìm Gia Sư Của Tôi</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Theo dõi trạng thái ghép lớp, duyệt hồ sơ gia sư, hẹn lịch dạy thử và chốt lớp chính thức
                </p>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 min-w-0">
                <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm môn học, tên bé, gia sư, lịch..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="ALL">Tất cả trạng thái ({requests.length})</option>
                  <option value="DRAFT">Bản nháp ({requests.filter((r) => r.status === 'DRAFT').length})</option>
                  <option value="NEW">Chờ duyệt đăng ({requests.filter((r) => r.status === 'NEW').length})</option>
                  <option value="PUBLISHED">Đang tuyển gia sư ({requests.filter((r) => r.status === 'PUBLISHED').length})</option>
                  <option value="CONSULTING">Đang duyệt &amp; Dạy thử ({requests.filter((r) => r.status === 'CONSULTING').length})</option>
                  <option value="MATCHED">Đã thành lớp ({requests.filter((r) => r.status === 'MATCHED').length})</option>
                  <option value="CANCELLED">Đã hủy ({requests.filter((r) => r.status === 'CANCELLED').length})</option>
                </select>

                {studentFilterOptions.length > 1 && (
                  <select
                    value={filterStudentId}
                    onChange={(e) => setFilterStudentId(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="ALL">Tất cả các con ({studentFilterOptions.length})</option>
                    {studentFilterOptions.map((st) => (
                      <option key={st.id} value={st.id}>
                        Bé {st.fullName}
                      </option>
                    ))}
                  </select>
                )}

                {(filterStatus !== 'ALL' || filterStudentId !== 'ALL' || searchQuery.trim() !== '') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setFilterStatus('ALL');
                      setFilterStudentId('ALL');
                    }}
                    className="px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RotateCcw size={13} /> Xóa lọc
                  </button>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 shrink-0">
                <Link
                  to="/client/request-tutor"
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus size={14} /> Tạo yêu cầu
                </Link>
              </div>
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
                  {filterStatus === 'ALL' && filterStudentId === 'ALL' && searchQuery.trim() === ''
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

                          {/* Col 5: Thao tác */}
                          <div
                            className="lg:col-span-2 flex items-center lg:justify-end gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {needsParentAction ? (
                              <button
                                type="button"
                                onClick={() => setDetailRequestId(req.id)}
                                title="Xem & xử lý yêu cầu"
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs transition-colors cursor-pointer"
                              >
                                <Eye size={15} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setDetailRequestId(req.id)}
                                title="Xem chi tiết yêu cầu"
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                              >
                                <Eye size={15} />
                              </button>
                            )}

                            {req.status === 'DRAFT' && (
                              <button
                                type="button"
                                onClick={() => navigate(`/client/requests/${req.id}/edit`)}
                                title="Sửa bản nháp"
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-amber-700 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer"
                              >
                                <Pencil size={14} />
                              </button>
                            )}

                            {req.status !== 'MATCHED' && req.status !== 'CANCELLED' && !req.depositPaid && (
                              <button
                                type="button"
                                disabled={cancellingId === req.id}
                                onClick={() => setCancelConfirmReq(req)}
                                title={req.status === 'DRAFT' ? 'Xóa / Hủy bản nháp' : 'Hủy yêu cầu'}
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer disabled:opacity-40"
                              >
                                <Ban size={14} />
                              </button>
                            )}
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
                {(() => {
                  const rawNotes = scheduleReq.scheduleNotes || '';
                  const durMatch = rawNotes.match(/thời\s*lượng\s*:\s*([^|;]+)/i);
                  const [sh, sm] = (trialStartTime || '0:0').split(':').map(Number);
                  const [eh, em] = (trialEndTime || '0:0').split(':').map(Number);
                  const diffMins = (eh * 60 + em) - (sh * 60 + sm);
                  return (
                    <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-indigo-900 inline-flex items-center gap-1.5 font-semibold">
                        <Clock size={14} className="text-indigo-600" />
                        Thời lượng yêu cầu:{' '}
                        <strong>{durMatch ? durMatch[1].trim() : 'Theo thỏa thuận'}</strong>
                      </span>
                      {diffMins > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-white border border-indigo-200 text-indigo-700 font-bold text-[11px]">
                          Khung giờ đã chọn: {diffMins} phút
                        </span>
                      )}
                    </div>
                  );
                })()}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-1">
                    <label className="block font-semibold text-slate-700 mb-1">Ngày dạy thử *</label>
                    <DateInput
                      required
                      min={toLocalDateKey(new Date())}
                      value={trialDate}
                      onChange={(iso) => setTrialDate(iso)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Giờ bắt đầu (24h) *</label>
                    {render24hTimeSelect(trialStartTime, setTrialStartTime)}
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Giờ kết thúc (24h) *</label>
                    {render24hTimeSelect(trialEndTime, setTrialEndTime)}
                  </div>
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

        {/* MODAL 4: ĐÁNH GIÁ DẠY THỬ & CHỐT LỊCH CHÍNH THỨC (Portaled to body) */}
        {evalReq && (() => {
          const origSessions = evalReq.sessionsPerWeek || 2;
          const baseDeposit = Number(evalReq.depositAmount || calculateDepositAmount(evalReq.budgetPerSession, origSessions));
          const reducedSessions = Math.max(0, origSessions - evalFinalSessions);
          const expectedRefund = reducedSessions > 0 ? (baseDeposit * reducedSessions) / origSessions : 0;

          return createPortal(
            <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
              <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200/80 text-left font-sans text-slate-700">
                {/* Fixed Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-slate-50/80 shrink-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                        Bước 6 • Đánh giá dạy thử
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Môn <strong className="text-slate-700">{evalReq.subject}</strong> • Bé{' '}
                        <strong className="text-slate-700">{evalReq.student?.fullName}</strong> • GS{' '}
                        <strong className="text-slate-700">{evalReq.proposedTutor?.fullName}</strong>
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mt-1">
                      Đánh giá Dạy thử &amp; Chốt lớp chính thức
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEvalReq(null)}
                    aria-label="Đóng"
                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Scrollable Body */}
                <form
                  id="trial-eval-form"
                  onSubmit={handleTrialEvalSubmit}
                  className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-xs"
                >
                  {evalReq.tutorTrialNotes && (
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                      <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <MessageSquare size={14} className="text-indigo-600" />
                        <span>Nhận xét của gia sư sau buổi thử</span>
                      </div>
                      <p className="text-slate-600 italic">"{evalReq.tutorTrialNotes}"</p>
                    </div>
                  )}

                  {/* Lựa chọn ĐẠT / KHÔNG ĐẠT */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Kết quả buổi dạy thử
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setEvalPassed(true)}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          evalPassed
                            ? 'bg-emerald-50/80 border-emerald-400 text-emerald-950 ring-2 ring-emerald-100'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-bold text-[13px] flex items-center gap-1.5">
                          <CheckCircle2 size={16} className={evalPassed ? 'text-emerald-600' : 'text-slate-400'} />
                          ĐẠT — Chốt học chính thức
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          Hài lòng với gia sư, chốt số buổi/tuần và thời khóa biểu cố định.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEvalPassed(false)}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          !evalPassed
                            ? 'bg-rose-50/80 border-rose-400 text-rose-950 ring-2 ring-rose-100'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-bold text-[13px] flex items-center gap-1.5">
                          <Ban size={16} className={!evalPassed ? 'text-rose-600' : 'text-slate-400'} />
                          KHÔNG ĐẠT — Đổi gia sư
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          Chưa phù hợp. Gửi phản hồi để trung tâm phân xử cọc và ghép gia sư mới.
                        </p>
                      </button>
                    </div>
                  </div>

                  {evalPassed && (
                    <div className="p-4 bg-slate-50/90 border border-slate-200 rounded-2xl space-y-4">
                      {/* Số buổi/tuần + Ngày bắt đầu */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                        <div>
                          <label className="block font-semibold text-slate-700 mb-2">
                            Số buổi chính thức / tuần <span className="font-normal text-slate-400">(ban đầu {origSessions})</span>
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {Array.from({ length: origSessions }, (_, idx) => idx + 1).map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => handleFinalSessionsChange(n)}
                                className={`px-3.5 py-2 rounded-xl border font-semibold transition-all cursor-pointer ${
                                  evalFinalSessions === n
                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                    : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                                }`}
                              >
                                {n} buổi/tuần
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 mb-2">
                            Ngày bắt đầu chính thức <span className="text-rose-500">*</span>
                            {evalReq.trialDate && (
                              <span className="font-normal text-slate-400"> (sau {formatDate(evalReq.trialDate)})</span>
                            )}
                          </label>
                          <DateInput
                            required
                            min={evalReq.trialDate ? addDaysToDateKey(evalReq.trialDate, 1) : addDaysToDateKey(new Date(), 1)}
                            value={evalStartDate}
                            onChange={(iso) => setEvalStartDate(iso)}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-xs font-medium text-slate-800"
                          />
                        </div>
                      </div>

                      {(() => {
                        const firstSession = computeFirstOfficialSession(evalStartDate, evalSchedules);
                        if (!firstSession) return null;
                        return (
                          <div className="px-3 py-2 rounded-xl bg-indigo-50/80 border border-indigo-200/70 text-[11px] text-indigo-900 flex items-center gap-2">
                            <Calendar size={13} className="text-indigo-600 shrink-0" />
                            <span>
                              Buổi học chính thức đầu tiên:{' '}
                              <strong>
                                {firstSession.dateLabel} ({firstSession.timeRange})
                              </strong>
                              {!firstSession.isSameAsStart && (
                                <span className="text-indigo-600">
                                  {' '}
                                  — tự động bỏ qua ngày không nằm trong thời khóa biểu
                                </span>
                              )}
                            </span>
                          </div>
                        );
                      })()}

                      {reducedSessions > 0 && (
                        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900">
                          Do giảm {reducedSessions} buổi/tuần, hệ thống tự động sinh Phiếu hoàn cọc chênh lệch{' '}
                          <strong>{formatVND(expectedRefund)}</strong> cho gia sư.
                        </div>
                      )}

                      {/* Thời khóa biểu cố định */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="block font-semibold text-slate-700">
                            Thời khóa biểu cố định hàng tuần ({evalFinalSessions} buổi)
                          </label>
                          <span className="text-[11px] text-slate-400">Định dạng 24 giờ</span>
                        </div>
                        <div className="space-y-2">
                          {evalSchedules.map((sched, idx) => {
                            const [sh, sm] = (sched.slotStart || '0:0').split(':').map(Number);
                            const [eh, em] = (sched.slotEnd || '0:0').split(':').map(Number);
                            const diffMin = eh * 60 + em - (sh * 60 + sm);
                            return (
                              <div
                                key={idx}
                                className="bg-white p-3 rounded-xl border border-slate-200 space-y-2"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-[11px] inline-flex items-center justify-center">
                                      {idx + 1}
                                    </span>
                                    <span className="font-semibold text-slate-700">Buổi {idx + 1}</span>
                                  </div>
                                  {diffMin > 0 ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-semibold">
                                      {diffMin} phút
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200/70 text-[10px] font-semibold">
                                      Giờ kết thúc phải sau giờ bắt đầu
                                    </span>
                                  )}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                                  <div className="sm:col-span-4">
                                    <select
                                      value={sched.dayOfWeek}
                                      onChange={(e) => {
                                        const val = parseInt(e.target.value, 10);
                                        setEvalSchedules((prev) =>
                                          prev.map((item, i) => (i === idx ? { ...item, dayOfWeek: val } : item)),
                                        );
                                      }}
                                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none focus:border-indigo-500 cursor-pointer"
                                    >
                                      {WEEKDAY_OPTIONS.map((w) => (
                                        <option key={w.value} value={w.value}>
                                          {w.label}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div className="sm:col-span-8 flex items-center gap-2">
                                    <div className="flex-1 min-w-0">
                                      {render24hTimeSelect(sched.slotStart, (val) => {
                                        setEvalSchedules((prev) =>
                                          prev.map((item, i) => (i === idx ? { ...item, slotStart: val } : item)),
                                        );
                                      })}
                                    </div>
                                    <span className="text-slate-400 font-bold text-xs shrink-0">→</span>
                                    <div className="flex-1 min-w-0">
                                      {render24hTimeSelect(sched.slotEnd, (val) => {
                                        setEvalSchedules((prev) =>
                                          prev.map((item, i) => (i === idx ? { ...item, slotEnd: val } : item)),
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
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
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 resize-none text-slate-800"
                    />
                  </div>
                </form>

                {/* Fixed Footer */}
                <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEvalReq(null)}
                    className="px-5 py-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer transition-colors"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    form="trial-eval-form"
                    disabled={submittingEval}
                    className={`px-6 py-2.5 text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors shadow-sm ${
                      evalPassed
                        ? 'bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400'
                        : 'bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400'
                    }`}
                  >
                    {submittingEval
                      ? 'Đang xử lý...'
                      : evalPassed
                      ? 'Gửi đề xuất chốt lớp'
                      : 'Gửi đánh giá Không đạt'}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          );
        })()}

        {/* MODAL 5: CHỈNH SỬA BẢN NHÁP (Portaled to body) */}
        {editingReq && createPortal(
          <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 max-w-2xl w-full shadow-2xl max-h-[90vh] flex flex-col overflow-hidden text-left font-sans text-slate-700">
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-slate-50/70">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200/80 text-slate-700">
                      Bản nháp
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Học sinh: <strong className="text-slate-600">{editingReq.student?.fullName}</strong>
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-800 mt-1">
                    Chỉnh sửa yêu cầu tìm gia sư
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingReq(null)}
                  aria-label="Đóng"
                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Form Body */}
              <form id="edit-draft-request-form" onSubmit={handleSaveEdit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Môn học <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.subject}
                      onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Cấp lớp <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.grade}
                      onChange={(e) => setEditForm({ ...editForm, grade: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Học phí / buổi (đ)
                    </label>
                    <input
                      type="number"
                      required
                      min={50000}
                      step={10000}
                      value={editForm.budgetPerSession}
                      onChange={(e) => setEditForm({ ...editForm, budgetPerSession: parseInt(e.target.value, 10) || 0 })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Số buổi / tuần
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={7}
                      value={editForm.sessionsPerWeek}
                      onChange={(e) => setEditForm({ ...editForm, sessionsPerWeek: parseInt(e.target.value, 10) || 1 })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Dự kiến / tháng
                    </label>
                    <div className="px-3.5 py-2.5 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs font-bold font-mono text-indigo-700">
                      {(Number(editForm.budgetPerSession || 0) * Number(editForm.sessionsPerWeek || 1) * 4).toLocaleString('vi-VN')} đ
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Lịch rảnh dự kiến</label>
                  <textarea
                    rows={2}
                    value={editForm.scheduleNotes}
                    onChange={(e) => setEditForm({ ...editForm, scheduleNotes: e.target.value })}
                    placeholder="VD: Thời lượng 90 phút/buổi | Ca rảnh: Thứ 2 (19:00 - 20:30); Thứ 4 (19:00 - 20:30)"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 leading-relaxed resize-none outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                  />
                </div>

                <div className="space-y-2.5">
                  <label className="block text-[11px] font-bold text-slate-600">Hình thức học</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setEditForm({ ...editForm, learningMode: 'OFFLINE' })}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        editForm.learningMode === 'OFFLINE'
                          ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Học tại nhà (Offline)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditForm({ ...editForm, learningMode: 'ONLINE' })}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        editForm.learningMode === 'ONLINE'
                          ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Học Online (Zoom / Meet)
                    </button>
                  </div>
                </div>

                {editForm.learningMode === 'OFFLINE' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Địa chỉ học</label>
                    <div className="relative">
                      <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={editForm.address}
                        onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                        placeholder="Số nhà, đường, phường/xã..."
                        className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Yêu cầu riêng</label>
                  <textarea
                    rows={3}
                    value={editForm.requirements}
                    onChange={(e) => setEditForm({ ...editForm, requirements: e.target.value })}
                    placeholder="Ghi chú về mục tiêu học tập, tính cách của bé hoặc yêu cầu gia sư..."
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 leading-relaxed resize-none outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                  />
                </div>
              </form>

              {/* Footer */}
              <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingReq(null)}
                  className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold rounded-xl cursor-pointer transition-colors"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  form="edit-draft-request-form"
                  disabled={submittingEdit}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-colors"
                >
                  {submittingEdit ? 'Đang lưu...' : 'Lưu bản nháp'}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

        <ConfirmModal
          isOpen={Boolean(submitDraftConfirmReq)}
          title="Gửi yêu cầu chờ Admin duyệt"
          message={`Gửi yêu cầu tìm gia sư môn ${submitDraftConfirmReq?.subject || ''} cho bé ${submitDraftConfirmReq?.student?.fullName || ''}? Sau khi gửi, yêu cầu sẽ chuyển sang trạng thái Chờ Admin duyệt đăng.`}
          confirmText="Gửi duyệt"
          cancelText="Xem lại"
          onConfirm={() => {
            if (submitDraftConfirmReq) executeSubmitDraft(submitDraftConfirmReq);
          }}
          onCancel={() => setSubmitDraftConfirmReq(null)}
        />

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

        {previewCredImage &&
          createPortal(
            <div
              onClick={() => setPreviewCredImage(null)}
              className="fixed inset-0 z-[80] bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl max-w-3xl w-full p-4 space-y-3 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-sm font-bold text-slate-800">{previewCredImage.title}</h4>
                  <button
                    type="button"
                    onClick={() => setPreviewCredImage(null)}
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="max-h-[75vh] flex items-center justify-center overflow-hidden bg-slate-50 rounded-xl p-2">
                  {previewCredImage.url.startsWith('data:') ? (
                    <img src={previewCredImage.url} alt={previewCredImage.title} className="max-h-[70vh] object-contain" />
                  ) : (
                    <SecureImage src={previewCredImage.url} alt={previewCredImage.title} className="max-h-[70vh] object-contain" />
                  )}
                </div>
              </div>
            </div>,
            document.body,
          )}
      </div>
    </PageTemplate>
  );
}
