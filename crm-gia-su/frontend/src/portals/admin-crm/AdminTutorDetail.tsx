import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Award,
  GraduationCap,
  BookOpen,
  Calendar,
  ShieldCheck,
  FileImage,
  History,
  Briefcase,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Star,
  Sparkles,
  Edit,
  X,
  ChevronDown,
  ChevronUp,
  FileText,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import SecureImage from '../../components/SecureImage';
import AnimatedStudyBackground from '../../components/AnimatedStudyBackground';
import ThemeToggle from '../../components/ThemeToggle';
import TutorChangeDiff, { type TutorChangeRequestItem } from '../../components/TutorChangeDiff';
import { KYC_SECTIONS } from '../../utils/kycSections';
import { formatDateTime } from '../../utils/date';

type SectionKey =
  | 'a1-personal'
  | 'a2-contact'
  | 'a3-address'
  | 'b1-exp'
  | 'b2-edu'
  | 'b3-teaching'
  | 'b4-schedule'
  | 'c1-identity'
  | 'c2-docs'
  | 'd-history'
  | 'e-classes';

const TIMETABLE_SHIFTS = [
  { key: 'SANG', label: 'Sáng', range: '07:00 - 12:00' },
  { key: 'CHIEU', label: 'Chiều', range: '13:00 - 18:00' },
  { key: 'TOI', label: 'Tối', range: '18:00 - 22:00' },
] as const;

const TIMETABLE_DAYS = [
  { dayOfWeek: 2, label: 'Thứ 2' },
  { dayOfWeek: 3, label: 'Thứ 3' },
  { dayOfWeek: 4, label: 'Thứ 4' },
  { dayOfWeek: 5, label: 'Thứ 5' },
  { dayOfWeek: 6, label: 'Thứ 6' },
  { dayOfWeek: 7, label: 'Thứ 7' },
  { dayOfWeek: 8, label: 'CN' },
] as const;

const cellKey = (dayOfWeek: number, shiftKey: string) => `${dayOfWeek}:${shiftKey}`;

const mapScheduleToCellKey = (s: { dayOfWeek: number; slotStart: string }): string | null => {
  const startH = parseInt((s.slotStart || '00:00').split(':')[0], 10);
  if (isNaN(startH)) return null;
  if (startH < 12) return cellKey(s.dayOfWeek, 'SANG');
  if (startH < 18) return cellKey(s.dayOfWeek, 'CHIEU');
  return cellKey(s.dayOfWeek, 'TOI');
};

const formatDisplayDate = (iso?: string) => {
  if (!iso) return '—';
  const s = String(iso).split('T')[0];
  const [y, m, d] = s.split('-');
  if (!y || !m || !d) return s;
  return `${d}/${m}/${y}`;
};

const maskCccd = (val?: string) => {
  if (!val) return '—';
  const s = String(val).trim();
  if (s.length <= 4) return s;
  return '*'.repeat(s.length - 4) + s.slice(-4);
};

const KYC_STATUS_META: Record<string, { label: string; cls: string }> = {
  PENDING_REVIEW: { label: 'Chờ duyệt', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  NEED_UPDATE: { label: 'Yêu cầu bổ sung', cls: 'bg-orange-50 text-orange-700 border-orange-200' },
  APPROVED: { label: 'Đã duyệt', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Từ chối', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const CLASS_STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  TRIAL: { label: 'Dạy thử', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  ACTIVE: { label: 'Đang dạy', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  PAUSED: { label: 'Tạm dừng', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  COMPLETED: { label: 'Hoàn thành', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const FieldView = ({ label, value, mono }: { label: string; value?: string | null; mono?: boolean }) => (
  <div className="min-w-0">
    <div className="text-[11px] text-slate-400 font-medium">{label}</div>
    <div className={`text-xs font-semibold text-slate-800 mt-0.5 break-words whitespace-pre-wrap ${mono ? 'font-mono' : ''}`}>
      {value && String(value).trim() ? value : <span className="text-slate-300 font-normal">—</span>}
    </div>
  </div>
);

const SectionCard = ({
  id,
  title,
  icon: Icon,
  badge,
  isOpen,
  onToggle,
  children,
}: {
  id: SectionKey;
  title: string;
  icon: any;
  badge?: React.ReactNode;
  isOpen: boolean;
  onToggle: (id: SectionKey) => void;
  children: React.ReactNode;
}) => (
  <section
    id={`admin-tutor-sec-${id}`}
    className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden scroll-mt-24"
  >
    <button
      type="button"
      onClick={() => onToggle(id)}
      className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors cursor-pointer text-left"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon size={16} className="text-indigo-500 shrink-0" />
        <h3 className="text-[13px] font-bold text-slate-800 truncate">{title}</h3>
        {badge}
      </div>
      {isOpen ? (
        <ChevronUp size={16} className="text-slate-400 shrink-0" />
      ) : (
        <ChevronDown size={16} className="text-slate-400 shrink-0" />
      )}
    </button>
    {isOpen && <div className="px-5 pb-5 pt-3 border-t border-slate-100">{children}</div>}
  </section>
);

export default function AdminTutorDetail({
  tutorId: propTutorId,
  embedded = false,
  onBack,
  onChanged,
}: {
  tutorId?: string;
  embedded?: boolean;
  onBack?: () => void;
  onChanged?: () => void;
} = {}) {
  const params = useParams<{ tutorId: string }>();
  const tutorId = propTutorId || params.tutorId;
  const navigate = useNavigate();
  const handleBack = () => {
    if (onBack) onBack();
    else navigate('/admin?tab=pending-tutors');
  };

  const [loading, setLoading] = useState(true);
  const [tutor, setTutor] = useState<any | null>(null);
  const [revealCccd, setRevealCccd] = useState(false);
  const [activeNav, setActiveNav] = useState<SectionKey>('a1-personal');
  const isManualScrollRef = useRef(false);
  const manualTimerRef = useRef<number | null>(null);

  const [expanded, setExpanded] = useState<Record<SectionKey, boolean>>({
    'a1-personal': true,
    'a2-contact': true,
    'a3-address': true,
    'b1-exp': true,
    'b2-edu': true,
    'b3-teaching': true,
    'b4-schedule': true,
    'c1-identity': true,
    'c2-docs': true,
    'd-history': true,
    'e-classes': true,
  });
  const [expandedChangeIds, setExpandedChangeIds] = useState<Record<string, boolean>>({});
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // Review KYC modal
  const [reviewModal, setReviewModal] = useState<{
    isOpen: boolean;
    status: 'APPROVED' | 'REJECTED' | 'NEED_UPDATE';
    reason: string;
    sections: string[];
  }>({ isOpen: false, status: 'APPROVED', reason: '', sections: [] });
  const [submittingReview, setSubmittingReview] = useState(false);

  // Change request review
  const [changeReviewNote, setChangeReviewNote] = useState('');
  const [submittingChangeReview, setSubmittingChangeReview] = useState(false);

  const fetchDetail = async () => {
    if (!tutorId) return;
    setLoading(true);
    try {
      const res = await api.get(`/api/v1/crm/tutors/${tutorId}/detail`);
      const data = res.data;
      setTutor(data);
      const list: TutorChangeRequestItem[] = Array.isArray(data?.changeRequests) ? data.changeRequests : [];
      const pending = list.find((c) => c.status === 'PENDING');
      if (pending) {
        setExpandedChangeIds({ [pending.id]: true });
      } else if (list.length > 0) {
        setExpandedChangeIds({ [list[0].id]: true });
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Không thể tải chi tiết hồ sơ gia sư');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [tutorId]);

  useEffect(() => {
    if (loading || !tutor) return;
    const ids: SectionKey[] = [
      'a1-personal',
      'a2-contact',
      'a3-address',
      'b1-exp',
      'b2-edu',
      'b3-teaching',
      'b4-schedule',
      'c1-identity',
      'c2-docs',
      'd-history',
      'e-classes',
    ];
    const els = ids
      .map((id) => document.getElementById(`admin-tutor-sec-${id}`))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualScrollRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveNav(visible[0].target.id.replace('admin-tutor-sec-', '') as SectionKey);
        }
      },
      { rootMargin: '-110px 0px -60% 0px', threshold: [0, 0.15, 0.5] },
    );

    els.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      if (manualTimerRef.current) window.clearTimeout(manualTimerRef.current);
    };
  }, [loading, tutor]);

  const scrollToSection = (key: SectionKey) => {
    setActiveNav(key);
    setExpanded((prev) => ({ ...prev, [key]: true }));
    isManualScrollRef.current = true;
    if (manualTimerRef.current) window.clearTimeout(manualTimerRef.current);
    manualTimerRef.current = window.setTimeout(() => {
      isManualScrollRef.current = false;
    }, 700);
    setTimeout(() => {
      const el = document.getElementById(`admin-tutor-sec-${key}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const toggleExpand = (key: SectionKey) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmitKycReview = async () => {
    if (!tutor) return;
    if (reviewModal.status === 'REJECTED' && !reviewModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do từ chối hồ sơ!');
      return;
    }
    if (
      reviewModal.status === 'NEED_UPDATE' &&
      reviewModal.sections.length === 0 &&
      !reviewModal.reason.trim()
    ) {
      toast.error('Vui lòng chọn ít nhất 1 mục cần bổ sung hoặc nhập ghi chú chi tiết!');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/api/v1/crm/tutors/${tutor.id}/review`, {
        status: reviewModal.status,
        notes: reviewModal.reason.trim() || undefined,
        sections: reviewModal.status === 'NEED_UPDATE' ? reviewModal.sections : undefined,
      });
      toast.success(
        reviewModal.status === 'APPROVED'
          ? 'Đã phê duyệt hồ sơ KYC gia sư!'
          : reviewModal.status === 'NEED_UPDATE'
            ? 'Đã gửi yêu cầu bổ sung hồ sơ cho gia sư!'
            : 'Đã từ chối hồ sơ gia sư!',
      );
      setReviewModal({ isOpen: false, status: 'APPROVED', reason: '', sections: [] });
      await fetchDetail();
      onChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Thẩm định hồ sơ thất bại');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReviewChangeRequest = async (reqId: string, decision: 'APPROVED' | 'REJECTED') => {
    if (!tutor) return;
    if (decision === 'REJECTED' && !changeReviewNote.trim()) {
      toast.error('Vui lòng nhập lý do từ chối yêu cầu thay đổi!');
      return;
    }
    setSubmittingChangeReview(true);
    try {
      await api.post(`/api/v1/crm/tutors/${tutor.id}/change-requests/${reqId}/review`, {
        decision,
        note: changeReviewNote.trim() || undefined,
      });
      toast.success(
        decision === 'APPROVED'
          ? 'Đã duyệt và áp dụng thay đổi hồ sơ mới!'
          : 'Đã từ chối yêu cầu thay đổi (giữ nguyên hồ sơ cũ đã duyệt).',
      );
      setChangeReviewNote('');
      await fetchDetail();
      onChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Xử lý yêu cầu thay đổi thất bại');
    } finally {
      setSubmittingChangeReview(false);
    }
  };

  const selectedCells = useMemo(() => {
    const set = new Set<string>();
    const list = Array.isArray(tutor?.tutorSchedules) ? tutor.tutorSchedules : [];
    list.forEach((s: any) => {
      const k = mapScheduleToCellKey(s);
      if (k) set.add(k);
    });
    return set;
  }, [tutor]);

  const pub = (tutor?.publicProfile as any) || {};
  const certs = (tutor?.certificatesJson as any) || {};
  const degList: string[] = Array.isArray(certs.degreeDocs)
    ? certs.degreeDocs.filter(Boolean)
    : certs.degree
      ? [certs.degree]
      : [];
  const teachList: string[] = Array.isArray(certs.teachingDocs) ? certs.teachingDocs.filter(Boolean) : [];
  const extraDocs: any[] = Array.isArray(certs.extraDocs) ? certs.extraDocs : [];
  const changeRequests: TutorChangeRequestItem[] = Array.isArray(tutor?.changeRequests) ? tutor.changeRequests : [];
  const subjects: any[] = Array.isArray(tutor?.tutorSubjects) ? tutor.tutorSubjects : [];
  const classesList: any[] = Array.isArray(tutor?.classes) ? tutor.classes : [];
  const reviewsList: any[] = Array.isArray(tutor?.reviews) ? tutor.reviews : [];

  const isApproved = tutor?.approvalStatus === 'APPROVED';
  const pendingEditReq = isApproved
    ? changeRequests.find((c) => c.status === 'PENDING' && c.changedFields.length > 0) || null
    : null;
  const pendingKycReq = !isApproved ? changeRequests.find((c) => c.status === 'PENDING') || null : null;

  const statusMeta = KYC_STATUS_META[tutor?.approvalStatus] || {
    label: tutor?.approvalStatus || 'Chưa rõ',
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const teachingModes: string[] = Array.isArray(pub.teachingModes) ? pub.teachingModes : [];
  const teachingModeLabel =
    teachingModes.includes('OFFLINE') && teachingModes.includes('ONLINE')
      ? 'Cả hai (Offline & Online)'
      : teachingModes.includes('ONLINE')
        ? 'Trực tuyến (Online)'
        : teachingModes.includes('OFFLINE')
          ? 'Tại nhà (Offline)'
          : '—';

  const uploadedDocsCount = [Boolean(pub.avatarUrl), Boolean(certs.idFront), degList.length > 0, teachList.length > 0].filter(Boolean).length;

  const navGroups: Array<{ groupTitle: string; items: Array<{ key: SectionKey; label: string; icon: any; dot?: boolean }> }> = [
    {
      groupTitle: 'A. THÔNG TIN CÁ NHÂN',
      items: [
        { key: 'a1-personal', label: 'Thông tin cá nhân', icon: User },
        { key: 'a2-contact', label: 'Liên hệ & tài khoản', icon: Phone },
        { key: 'a3-address', label: 'Địa chỉ & khu vực dạy', icon: MapPin },
      ],
    },
    {
      groupTitle: 'B. HỒ SƠ CHUYÊN MÔN',
      items: [
        { key: 'b1-exp', label: 'Kinh nghiệm & thành tích', icon: Award },
        { key: 'b2-edu', label: 'Học vấn', icon: GraduationCap },
        { key: 'b3-teaching', label: `Môn dạy (${subjects.length})`, icon: BookOpen },
        { key: 'b4-schedule', label: `Lịch dạy (${selectedCells.size} ca)`, icon: Calendar },
      ],
    },
    {
      groupTitle: 'C. HÌNH ẢNH XÁC THỰC',
      items: [
        { key: 'c1-identity', label: 'Xác thực danh tính', icon: ShieldCheck },
        { key: 'c2-docs', label: 'Bằng cấp & bằng khen', icon: FileImage },
      ],
    },
    {
      groupTitle: 'D. PHIÊN BẢN & DUYỆT',
      items: [
        {
          key: 'd-history',
          label: `Lịch sử thay đổi (${changeRequests.length})`,
          icon: History,
          dot: Boolean(pendingEditReq || pendingKycReq),
        },
      ],
    },
    {
      groupTitle: 'E. VẬN HÀNH',
      items: [
        {
          key: 'e-classes',
          label: `Lớp & đánh giá (${tutor?._count?.classes || 0})`,
          icon: Briefcase,
        },
      ],
    },
  ];

  const headerBarContent = (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={handleBack}
          className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
        >
          <ArrowLeft size={14} /> Quay lại
        </button>

        {tutor && (
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl overflow-hidden bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-extrabold text-base shrink-0">
              {pub.avatarUrl ? (
                <img src={pub.avatarUrl} alt={tutor.fullName} className="w-full h-full object-cover" />
              ) : (
                (tutor.fullName || 'G').charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                  {tutor.fullName}
                </h1>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {tutor.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.cls}`}>
                  {statusMeta.label}
                </span>
                {!tutor.user?.isActive && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                    Đang khóa
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2.5 mt-0.5">
                <span className="font-mono font-semibold text-slate-700">{tutor.user?.phone || '—'}</span>
                <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                  • <Star size={11} fill="#d97706" /> {Number(tutor.ratingAvg || 5).toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-0.5 text-indigo-600 font-semibold">
                  • <Sparkles size={11} /> {tutor.karmaScore ?? 100}/150 Karma
                </span>
                <span>• Minh chứng: <strong>{uploadedDocsCount}/4</strong></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {!embedded && <ThemeToggle />}
        <button
          type="button"
          onClick={fetchDetail}
          className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer"
          title="Làm mới dữ liệu"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
        {tutor && tutor.approvalStatus !== 'REJECTED' && (
          <button
            type="button"
            onClick={() => setReviewModal({ isOpen: true, status: 'REJECTED', reason: '', sections: [] })}
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
          >
            <XCircle size={14} /> Từ chối
          </button>
        )}
        {tutor && tutor.approvalStatus !== 'REJECTED' && (
          <button
            type="button"
            onClick={() => setReviewModal({ isOpen: true, status: 'NEED_UPDATE', reason: '', sections: [] })}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
          >
            <Edit size={14} /> Yêu cầu bổ sung
          </button>
        )}
        {tutor && tutor.approvalStatus !== 'APPROVED' && (
          <button
            type="button"
            onClick={() => setReviewModal({ isOpen: true, status: 'APPROVED', reason: '', sections: [] })}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
          >
            <Check size={14} /> Phê duyệt KYC
          </button>
        )}
      </div>
    </div>
  );

  const mainBody = loading ? (
    <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-sm text-slate-400">
      Đang tải chi tiết hồ sơ gia sư...
    </div>
  ) : !tutor ? (
    <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center space-y-3">
      <AlertTriangle size={36} className="mx-auto text-rose-400" />
      <div className="text-sm font-bold text-slate-700">Không tìm thấy hồ sơ gia sư</div>
      <button
        type="button"
        onClick={handleBack}
        className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl cursor-pointer"
      >
        Về danh sách Duyệt hồ sơ KYC
      </button>
    </div>
  ) : (
    <div className="flex flex-col lg:flex-row gap-5 items-start text-left">
      {/* LEFT STICKY NAVIGATION */}
      <aside
        className={`w-full lg:w-60 shrink-0 lg:sticky ${
          embedded ? 'lg:top-[84px]' : 'lg:top-[88px]'
        } bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3.5 space-y-4`}
      >
              {navGroups.map((grp) => (
                <div key={grp.groupTitle} className="space-y-1">
                  <div className="px-2.5 text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                    {grp.groupTitle}
                  </div>
                  <div className="space-y-0.5">
                    {grp.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeNav === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => scrollToSection(item.key)}
                          className={`w-full px-2.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer text-left ${
                            active
                              ? 'bg-indigo-50 text-indigo-700 font-bold'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <Icon size={14} className={active ? 'text-indigo-600 shrink-0' : 'text-slate-400 shrink-0'} />
                          <span className="truncate flex-1">{item.label}</span>
                          {item.dot && <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </aside>

            {/* RIGHT MAIN CONTENT */}
            <div className="flex-1 min-w-0 w-full space-y-4">
              {tutor.approvalNotes && (
                <div className="px-4 py-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900">
                  <strong>Ghi chú thẩm định gần nhất:</strong> {tutor.approvalNotes}
                </div>
              )}

              {/* Highlighted Pending Edit Request (Maker-Checker for APPROVED tutors) */}
              {pendingEditReq && (
                <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/50 p-5 space-y-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-amber-600 text-white text-[11px] font-mono font-bold">
                        v{pendingEditReq.version}
                      </span>
                      <h2 className="text-sm font-extrabold text-amber-900">
                        Yêu cầu chỉnh sửa đang chờ duyệt ({pendingEditReq.changedFields.length} trường)
                      </h2>
                    </div>
                    <span className="text-xs text-amber-800/80">
                      Gửi lúc: {formatDateTime(pendingEditReq.createdAt)}
                    </span>
                  </div>

                  <TutorChangeDiff
                    oldSnapshot={pendingEditReq.oldSnapshot}
                    newSnapshot={pendingEditReq.newSnapshot}
                    changedFields={pendingEditReq.changedFields}
                    onPreviewImage={(url, title) => setPreviewImage({ url, title })}
                  />

                  <div className="pt-3 border-t border-amber-200/80 space-y-2.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Ghi chú / Lý do phản hồi cho gia sư{' '}
                      <span className="font-normal text-slate-400">(bắt buộc nếu Từ chối)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={changeReviewNote}
                      onChange={(e) => setChangeReviewNote(e.target.value)}
                      placeholder="VD: Ảnh bằng cấp bị mờ góc phải, vui lòng chụp lại rõ nét..."
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-500 resize-none"
                    />
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={submittingChangeReview}
                        onClick={() => handleReviewChangeRequest(pendingEditReq.id, 'REJECTED')}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <XCircle size={14} /> Từ chối thay đổi
                      </button>
                      <button
                        type="button"
                        disabled={submittingChangeReview}
                        onClick={() => handleReviewChangeRequest(pendingEditReq.id, 'APPROVED')}
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                      >
                        <CheckCircle2 size={14} /> Duyệt thay đổi
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Highlighted Pending KYC Submission (for !APPROVED tutors) */}
              {pendingKycReq && (
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-indigo-600" />
                      <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-mono font-bold">
                        v{pendingKycReq.version}
                      </span>
                      <h2 className="text-sm font-extrabold text-indigo-900">
                        Hồ sơ đang chờ thẩm định KYC
                        {pendingKycReq.changedFields.length > 0 ? ` (${pendingKycReq.changedFields.length} trường thay đổi)` : ''}
                      </h2>
                    </div>
                    <span className="text-xs text-indigo-700/80">
                      Gửi lúc: {formatDateTime(pendingKycReq.createdAt)}
                    </span>
                  </div>
                  {pendingKycReq.changedFields.length > 0 && (
                    <TutorChangeDiff
                      oldSnapshot={pendingKycReq.oldSnapshot}
                      newSnapshot={pendingKycReq.newSnapshot}
                      changedFields={pendingKycReq.changedFields}
                      onPreviewImage={(url, title) => setPreviewImage({ url, title })}
                    />
                  )}
                </div>
              )}

              {/* A1. Thông tin cá nhân */}
              <SectionCard id="a1-personal" title="A1. Thông tin cá nhân" icon={User} isOpen={expanded['a1-personal']} onToggle={toggleExpand}>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  <FieldView label="Họ và tên" value={tutor.fullName} />
                  <FieldView label="Giới tính" value={tutor.gender} />
                  <FieldView label="Quê quán" value={pub.hometown} />
                  <FieldView label="Ngày sinh" value={formatDisplayDate(tutor.dateOfBirth)} />
                  <FieldView label="Giọng nói" value={pub.voiceAccent} />
                </div>
              </SectionCard>

              {/* A2. Liên hệ & tài khoản */}
              <SectionCard id="a2-contact" title="A2. Thông tin liên hệ & tài khoản" icon={Phone} isOpen={expanded['a2-contact']} onToggle={toggleExpand}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FieldView label="Số điện thoại" value={tutor.user?.phone} mono />
                  <FieldView label="Email" value={tutor.user?.email} />
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-400 font-medium">Số CCCD / CMND</div>
                    <div className="text-xs font-semibold text-slate-800 mt-0.5 inline-flex items-center gap-1.5 font-mono">
                      <span>{revealCccd ? tutor.identityNumber || '—' : maskCccd(tutor.identityNumber)}</span>
                      {tutor.identityNumber && (
                        <button
                          type="button"
                          onClick={() => setRevealCccd((v) => !v)}
                          className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                          title={revealCccd ? 'Ẩn CCCD' : 'Hiện CCCD'}
                        >
                          {revealCccd ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                      )}
                    </div>
                  </div>
                  <FieldView label="Ngày tham gia" value={formatDisplayDate(tutor.user?.createdAt)} />
                </div>
              </SectionCard>

              {/* A3. Địa chỉ & khu vực dạy */}
              <SectionCard id="a3-address" title="A3. Địa chỉ & khu vực dạy" icon={MapPin} isOpen={expanded['a3-address']} onToggle={toggleExpand}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FieldView label="Khu vực dạy (Tỉnh / TP)" value={pub.province} />
                  <div className="sm:col-span-2">
                    <FieldView label="Địa chỉ hiện tại" value={pub.currentAddress} />
                  </div>
                </div>
              </SectionCard>

              {/* B1. Kinh nghiệm & thành tích */}
              <SectionCard id="b1-exp" title="B1. Kinh nghiệm & thành tích" icon={Award} isOpen={expanded['b1-exp']} onToggle={toggleExpand}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100">
                    <FieldView label="Kinh nghiệm gia sư & dạy học" value={pub.experience || pub.bio} />
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100">
                    <FieldView label="Thành tích học tập & dạy học" value={pub.achievements} />
                  </div>
                </div>
              </SectionCard>

              {/* B2. Học vấn */}
              <SectionCard id="b2-edu" title="B2. Học vấn" icon={GraduationCap} isOpen={expanded['b2-edu']} onToggle={toggleExpand}>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  <FieldView label="Đối tượng" value={tutor.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'} />
                  <FieldView label={tutor.tutorType === 'TEACHER' ? 'Tốt nghiệp trường' : 'Trường đang học'} value={pub.university} />
                  {tutor.tutorType === 'TEACHER' ? (
                    <FieldView label="Năm tốt nghiệp" value={pub.graduationYear} />
                  ) : (
                    <FieldView label="Sinh viên năm" value={pub.studentYear} />
                  )}
                  <FieldView label="Chuyên ngành" value={pub.major} />
                  <FieldView label={tutor.tutorType === 'TEACHER' ? 'Bằng cấp cao nhất' : 'Bậc học'} value={pub.educationLevel} />
                  {tutor.tutorType === 'TEACHER' && (
                    <div className="col-span-2 sm:col-span-3">
                      <FieldView label="Nơi công tác / Làm việc" value={pub.workplace} />
                    </div>
                  )}
                </div>
              </SectionCard>

              {/* B3. Thông tin dạy học & Môn đăng ký */}
              <SectionCard id="b3-teaching" title="B3. Hình thức & môn dạy đăng ký" icon={BookOpen} isOpen={expanded['b3-teaching']} onToggle={toggleExpand}>
                <div className="space-y-3">
                  <FieldView label="Hình thức dạy" value={teachingModeLabel} />
                  <div className="pt-2 border-t border-slate-100">
                    <div className="text-[11px] text-slate-400 font-medium mb-2">
                      Môn dạy đã đăng ký ({subjects.length})
                    </div>
                    {subjects.length === 0 ? (
                      <div className="text-xs italic text-slate-400">Chưa đăng ký môn dạy nào</div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {subjects.map((sub: any) => (
                          <span
                            key={sub.id}
                            className="inline-flex items-center px-3 py-1 rounded-lg bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold"
                          >
                            {sub.subject} — {sub.grade}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* B4. Lịch dạy 3x8 */}
              <SectionCard
                id="b4-schedule"
                title={`B4. Lịch rảnh dạy học (${selectedCells.size} ca)`}
                icon={Calendar}
                isOpen={expanded['b4-schedule']}
                onToggle={toggleExpand}
              >
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-[580px] border-collapse text-center text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold text-[11px]">
                        <th className="py-2.5 px-3 text-left w-28 border-r border-slate-200">Ca / Thứ</th>
                        {TIMETABLE_DAYS.map((d) => (
                          <th key={d.dayOfWeek} className="py-2.5 px-2 border-r last:border-r-0 border-slate-200">
                            {d.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {TIMETABLE_SHIFTS.map((shift) => (
                        <tr key={shift.key}>
                          <td className="py-2.5 px-3 text-left bg-slate-50/70 border-r border-slate-200">
                            <div className="font-bold text-slate-800">{shift.label}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{shift.range}</div>
                          </td>
                          {TIMETABLE_DAYS.map((d) => {
                            const active = selectedCells.has(cellKey(d.dayOfWeek, shift.key));
                            return (
                              <td key={d.dayOfWeek} className="p-1.5 border-r last:border-r-0 border-slate-200">
                                <div
                                  className={`w-full h-9 rounded-lg border text-xs font-bold flex items-center justify-center ${
                                    active
                                      ? 'bg-emerald-500 border-emerald-500 text-white'
                                      : 'bg-slate-50 border-slate-200 text-slate-300'
                                  }`}
                                >
                                  {active ? <Check size={14} /> : '—'}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>

              {/* C1. Xác thực danh tính */}
              <SectionCard id="c1-identity" title="C1. Hình ảnh xác thực danh tính" icon={ShieldCheck} isOpen={expanded['c1-identity']} onToggle={toggleExpand}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="text-xs font-bold text-slate-700">Ảnh đại diện</div>
                    {pub.avatarUrl ? (
                      <button
                        type="button"
                        onClick={() => setPreviewImage({ url: pub.avatarUrl, title: 'Ảnh đại diện' })}
                        className="w-full h-64 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden cursor-pointer hover:border-indigo-400 transition-colors"
                      >
                        <img src={pub.avatarUrl} alt="Ảnh đại diện" className="max-h-full max-w-full object-contain" />
                      </button>
                    ) : (
                      <div className="h-64 rounded-xl bg-white border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400 italic">
                        Chưa tải ảnh đại diện
                      </div>
                    )}
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="text-xs font-bold text-slate-700">CCCD mặt trước</div>
                    {certs.idFront ? (
                      <button
                        type="button"
                        onClick={() => setPreviewImage({ url: certs.idFront, title: 'CCCD mặt trước' })}
                        className="w-full h-64 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden cursor-pointer hover:border-indigo-400 transition-colors"
                      >
                        <SecureImage src={certs.idFront} alt="CCCD mặt trước" className="max-h-full max-w-full object-contain" />
                      </button>
                    ) : (
                      <div className="h-64 rounded-xl bg-white border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400 italic">
                        Chưa tải ảnh CCCD mặt trước
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* C2. Bằng cấp & bằng khen */}
              <SectionCard id="c2-docs" title="C2. Bằng cấp, chứng chỉ & bằng khen" icon={FileImage} isOpen={expanded['c2-docs']} onToggle={toggleExpand}>
                <div className="space-y-5">
                  <div className="space-y-2.5">
                    <div className="text-xs font-bold text-slate-700">
                      Bằng cấp / chứng chỉ <span className="font-normal text-slate-400">({degList.length}/3 ảnh)</span>
                    </div>
                    {degList.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl italic">
                        Chưa tải ảnh bằng cấp / chứng chỉ
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {degList.map((u, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setPreviewImage({ url: u, title: `Bằng cấp / chứng chỉ #${idx + 1}` })}
                            className="h-48 p-2 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-400 flex items-center justify-center overflow-hidden cursor-pointer transition-colors"
                          >
                            <SecureImage src={u} alt={`Bằng cấp ${idx + 1}`} className="max-h-full max-w-full object-contain rounded-lg" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5 pt-4 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-700">
                      Dạy học / bằng khen <span className="font-normal text-slate-400">({teachList.length}/6 ảnh)</span>
                    </div>
                    {teachList.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl italic">
                        Chưa tải ảnh dạy học / bằng khen
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {teachList.map((u, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setPreviewImage({ url: u, title: `Dạy học / bằng khen #${idx + 1}` })}
                            className="h-48 p-2 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-400 flex items-center justify-center overflow-hidden cursor-pointer transition-colors"
                          >
                            <SecureImage src={u} alt={`Bằng khen ${idx + 1}`} className="max-h-full max-w-full object-contain rounded-lg" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {extraDocs.length > 0 && (
                    <div className="space-y-2 pt-4 border-t border-slate-100">
                      <div className="text-xs font-bold text-slate-700">Chứng chỉ bổ sung ({extraDocs.length})</div>
                      <div className="flex flex-wrap gap-2">
                        {extraDocs.map((ed: any, idx: number) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setPreviewImage({ url: ed.url, title: ed.title || `Chứng chỉ #${idx + 1}` })}
                            className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <FileText size={13} /> {ed.title || `Chứng chỉ #${idx + 1}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </SectionCard>

              {/* D. Lịch sử phiên bản & thay đổi */}
              <SectionCard
                id="d-history"
                title={`D. Lịch sử thay đổi & duyệt hồ sơ (${changeRequests.length})`}
                icon={History}
                isOpen={expanded['d-history']}
                onToggle={toggleExpand}
              >
                {changeRequests.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                    Chưa có lịch sử phiên bản nào cho gia sư này.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {changeRequests.map((cr) => {
                      const isExp = Boolean(expandedChangeIds[cr.id]);
                      const isDraftBatch =
                        cr.status === 'APPLIED' &&
                        Boolean(cr.reviewNote && cr.reviewNote.includes('chưa gửi duyệt'));
                      const isNeedUpdateRow =
                        cr.status === 'REJECTED' &&
                        Boolean(cr.reviewNote && cr.reviewNote.toLowerCase().includes('yêu cầu bổ sung'));
                      const badgeMeta =
                        cr.status === 'PENDING'
                          ? { label: 'Chờ duyệt', cls: 'bg-amber-50 text-amber-700 border-amber-200' }
                          : cr.status === 'APPROVED'
                            ? { label: 'Đã duyệt', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
                            : cr.status === 'APPLIED'
                              ? isDraftBatch
                                ? { label: 'Chưa gửi duyệt', cls: 'bg-slate-100 text-slate-700 border-slate-300' }
                                : { label: 'Đã cập nhật', cls: 'bg-sky-50 text-sky-700 border-sky-200' }
                              : isNeedUpdateRow
                                ? { label: 'Yêu cầu bổ sung', cls: 'bg-orange-50 text-orange-700 border-orange-200' }
                                : { label: 'Từ chối', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
                      return (
                        <div key={cr.id} className="rounded-xl border border-slate-200 overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() => setExpandedChangeIds((prev) => ({ ...prev, [cr.id]: !prev[cr.id] }))}
                            className="w-full px-4 py-3 bg-slate-50/70 hover:bg-slate-100/70 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2 py-0.5 rounded-md bg-slate-800 text-white text-[10px] font-mono font-bold">
                                v{cr.version}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeMeta.cls}`}>
                                {badgeMeta.label}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {cr.changedFields.length === 0
                                  ? cr.status === 'PENDING'
                                    ? 'Gửi duyệt hồ sơ KYC'
                                    : cr.status === 'REJECTED'
                                      ? 'Kết quả thẩm định KYC'
                                      : 'Bản chốt duyệt gốc KYC'
                                  : `${cr.changedFields.length} trường thay đổi`}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400">
                              <span>
                                {cr.reviewedAt
                                  ? `Xử lý: ${formatDateTime(cr.reviewedAt)}`
                                  : `Gửi: ${formatDateTime(cr.createdAt)}`}
                              </span>
                              {isExp ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </div>
                          </button>
                          {isExp && (
                            <div className="p-4 border-t border-slate-100 space-y-3">
                              {cr.reviewNote && (
                                <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                                  <strong>Ghi chú:</strong> {cr.reviewNote.replace(/^\[Yêu cầu bổ sung\]\s*/i, '')}
                                </div>
                              )}
                              {cr.changedFields.length > 0 ? (
                                <TutorChangeDiff
                                  oldSnapshot={cr.oldSnapshot}
                                  newSnapshot={cr.newSnapshot}
                                  changedFields={cr.changedFields}
                                  onPreviewImage={(url, title) => setPreviewImage({ url, title })}
                                />
                              ) : (
                                <div className="text-xs text-slate-500 italic">
                                  Bản ghi mốc gửi/duyệt hồ sơ (không có diff trường dữ liệu).
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </SectionCard>

              {/* E. Lớp học & Đánh giá */}
              <SectionCard
                id="e-classes"
                title={`E. Lớp học (${tutor._count?.classes || 0}) & Đánh giá (${tutor._count?.reviews || 0})`}
                icon={Briefcase}
                isOpen={expanded['e-classes']}
                onToggle={toggleExpand}
              >
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-700">Danh sách lớp phụ trách</div>
                    {classesList.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                        Gia sư chưa phụ trách lớp học nào
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                            <tr>
                              <th className="px-3 py-2.5">Môn / Lớp</th>
                              <th className="px-3 py-2.5">Học sinh</th>
                              <th className="px-3 py-2.5">Phụ huynh</th>
                              <th className="px-3 py-2.5 text-center">Trạng thái</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {classesList.map((cl: any) => {
                              const cm = CLASS_STATUS_LABEL[cl.status] || {
                                label: cl.status,
                                cls: 'bg-slate-100 text-slate-600 border-slate-200',
                              };
                              return (
                                <tr key={cl.id} className="hover:bg-slate-50/70">
                                  <td className="px-3 py-2.5 font-semibold text-slate-800">
                                    {cl.tutorRequest?.subject || '—'} — {cl.tutorRequest?.grade || cl.student?.grade || '—'}
                                  </td>
                                  <td className="px-3 py-2.5 text-slate-600">{cl.student?.fullName || '—'}</td>
                                  <td className="px-3 py-2.5 text-slate-600">{cl.parent?.fullName || '—'}</td>
                                  <td className="px-3 py-2.5 text-center">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${cm.cls}`}>
                                      {cm.label}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-700">Đánh giá từ phụ huynh</div>
                    {reviewsList.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                        Chưa có đánh giá nào
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {reviewsList.map((rv: any) => (
                          <div key={rv.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-slate-800">
                                {rv.parent?.fullName || 'Phụ huynh'}{' '}
                                {rv.class?.tutorRequest?.subject && (
                                  <span className="font-normal text-slate-400">• {rv.class.tutorRequest.subject}</span>
                                )}
                              </span>
                              <span className="text-amber-600 font-bold inline-flex items-center gap-0.5">
                                <Star size={12} fill="#d97706" /> {rv.rating}/5
                              </span>
                            </div>
                            {rv.comment && <p className="text-xs text-slate-600">{rv.comment}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>
            </div>
          </div>
  );

  const modals = (
    <>
      {/* Modal Phê duyệt / Yêu cầu bổ sung / Từ chối */}
      {reviewModal.isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 text-left">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="text-sm font-extrabold text-slate-800">
                  {reviewModal.status === 'APPROVED'
                    ? 'Phê duyệt hồ sơ KYC'
                    : reviewModal.status === 'NEED_UPDATE'
                      ? 'Yêu cầu bổ sung hồ sơ'
                      : 'Từ chối hồ sơ gia sư'}
                </h4>
                <button
                  type="button"
                  onClick={() => setReviewModal((p) => ({ ...p, isOpen: false }))}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              {reviewModal.status === 'NEED_UPDATE' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Chọn các mục cần gia sư sửa / bổ sung
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {KYC_SECTIONS.map((sec) => {
                      const checked = reviewModal.sections.includes(sec.key);
                      return (
                        <label
                          key={sec.key}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors ${
                            checked
                              ? 'bg-orange-50 border-orange-300 text-orange-800'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setReviewModal((prev) => ({
                                ...prev,
                                sections: checked
                                  ? prev.sections.filter((k) => k !== sec.key)
                                  : [...prev.sections, sec.key],
                              }))
                            }
                            className="accent-orange-500 rounded"
                          />
                          <span className="truncate">{sec.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Ghi chú / Lý do phản hồi{' '}
                  {reviewModal.status === 'REJECTED' && <span className="text-rose-500">*</span>}
                  {reviewModal.status === 'NEED_UPDATE' && (
                    <span className="font-normal text-slate-400">(tùy chọn nếu đã tích mục)</span>
                  )}
                </label>
                <textarea
                  rows={3}
                  value={reviewModal.reason}
                  onChange={(e) => setReviewModal((p) => ({ ...p, reason: e.target.value }))}
                  placeholder={
                    reviewModal.status === 'APPROVED'
                      ? 'Ghi chú nội bộ (không bắt buộc)...'
                      : 'Nhập rõ lý do hoặc mục gia sư cần bổ sung...'
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-indigo-500 resize-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModal((p) => ({ ...p, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={submittingReview}
                  onClick={handleSubmitKycReview}
                  className={`px-4 py-2 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50 ${
                    reviewModal.status === 'APPROVED'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : reviewModal.status === 'NEED_UPDATE'
                        ? 'bg-amber-500 hover:bg-amber-600'
                        : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {submittingReview ? 'Đang xử lý...' : 'Xác nhận'}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Modal phóng to ảnh */}
      {previewImage &&
        createPortal(
          <div
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-[80] bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-4xl w-full p-4 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="text-sm font-bold text-slate-800">{previewImage.title}</h4>
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="max-h-[78vh] flex items-center justify-center overflow-hidden bg-slate-50 rounded-xl p-2">
                {previewImage.url.startsWith('data:') ? (
                  <img src={previewImage.url} alt={previewImage.title} className="max-h-[74vh] object-contain" />
                ) : (
                  <SecureImage src={previewImage.url} alt={previewImage.title} className="max-h-[74vh] object-contain" />
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );

  if (embedded) {
    return (
      <div className="space-y-4">
        <div className="sticky -top-4 sm:-top-6 z-20 -mt-1 pt-2 pb-2 bg-[#f8fafc]/95 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm px-5 py-3.5">
            {headerBarContent}
          </div>
        </div>
        {mainBody}
        {modals}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-700 relative">
      <AnimatedStudyBackground intensity="subtle" position="fixed" showIcons={false} />
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">{headerBarContent}</div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10">{mainBody}</main>
      {modals}
    </div>
  );
}
