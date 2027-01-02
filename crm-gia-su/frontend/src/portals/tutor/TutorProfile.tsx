import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  User,
  Phone,
  MapPin,
  Award,
  GraduationCap,
  BookOpen,
  Calendar,
  ShieldCheck,
  FileImage,
  ChevronUp,
  ChevronDown,
  Edit3,
  Check,
  X,
  Send,
  Upload,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Star,
  Sparkles,
  Camera,
  History,
  Lock,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import DateInput from '../../components/DateInput';
import SecureImage from '../../components/SecureImage';
import ConfirmModal from '../../components/ConfirmModal';
import TutorChangeDiff, { type TutorChangeRequestItem } from '../../components/TutorChangeDiff';
import { getKycSectionLabel } from '../../utils/kycSections';
import { formatDateTime } from '../../utils/date';
import TutorKarmaCard from './TutorKarmaCard';
import toast from 'react-hot-toast';
import { PROVINCE_NAMES, getDistrictsByProvince, normalizeProvinceName } from '../../data/vietnamLocations';
import { SUBJECT_LIST, TUTOR_GRADE_OPTIONS as GRADE_LIST } from '../../constants/grades';
import { TIMETABLE_DAYS, TIMETABLE_SHIFTS } from '../../constants/weekdays';

const VOICE_OPTIONS = ['Miền Bắc', 'Miền Trung', 'Miền Nam'];
const GENDER_OPTIONS = ['Nam', 'Nữ', 'Khác'];
const EDUCATION_LEVELS = ['Tiến sĩ', 'Thạc sĩ', 'Đại học', 'Cao đẳng', 'Trung cấp'];
const STUDENT_YEARS = ['Năm 1', 'Năm 2', 'Năm 3', 'Năm 4', 'Năm 5', 'Năm 6', 'Đã tốt nghiệp'];

const cellKey = (dayOfWeek: number, shiftKey: string) => `${dayOfWeek}:${shiftKey}`;

const mapScheduleToCellKey = (s: { dayOfWeek: number; slotStart: string; slotEnd: string }): string | null => {
  const startH = parseInt((s.slotStart || '00:00').split(':')[0], 10);
  if (isNaN(startH)) return null;
  if (startH < 12) return cellKey(s.dayOfWeek, 'SANG');
  if (startH < 18) return cellKey(s.dayOfWeek, 'CHIEU');
  return cellKey(s.dayOfWeek, 'TOI');
};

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
  | 'c3-history';

const formatDisplayDate = (iso?: string) => {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
};

const RequiredMark = () => <span className="text-rose-500 ml-0.5">*</span>;

const inputCls =
  'w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-colors';

const FieldView = ({ label, value, mono }: { label: string; value?: string | null; mono?: boolean }) => (
  <div className="min-w-0">
    <div className="text-[11px] text-slate-400 font-medium">{label}</div>
    <div className={`text-xs font-semibold text-slate-800 mt-0.5 break-words ${mono ? 'font-mono' : ''}`}>
      {value && value.trim() ? value : <span className="text-slate-300 font-normal">—</span>}
    </div>
  </div>
);

const SectionCard = ({
  id,
  title,
  icon: Icon,
  done,
  needUpdate = false,
  isOpen,
  onToggle,
  children,
}: {
  id: SectionKey;
  title: string;
  icon: any;
  done: boolean;
  needUpdate?: boolean;
  isOpen: boolean;
  onToggle: (id: SectionKey) => void;
  children: React.ReactNode;
}) => (
  <section
    id={`tutor-sec-${id}`}
    className={`bg-white rounded-xl border shadow-2xs overflow-hidden scroll-mt-[104px] ${
      needUpdate ? 'border-orange-300 ring-1 ring-orange-200/80' : 'border-slate-200/90'
    }`}
  >
    <button
      type="button"
      onClick={() => onToggle(id)}
      className={`w-full px-5 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left ${
        needUpdate ? 'bg-orange-50/40 hover:bg-orange-50/70' : 'hover:bg-slate-50/80'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon size={16} className={needUpdate ? 'text-orange-500 shrink-0' : 'text-slate-500 shrink-0'} />
        <h3 className="text-xs sm:text-[13px] font-bold text-slate-800 truncate">{title}</h3>
        {needUpdate ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-300 shrink-0">
            Cần bổ sung
          </span>
        ) : done ? (
          <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
        ) : (
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 border border-rose-200/80 shrink-0">
            Thiếu
          </span>
        )}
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

const compressImageToBase64 = (file: File, maxWidth = 700, quality = 0.85): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File ảnh không hợp lệ'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

export default function TutorProfile() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [activeNav, setActiveNav] = useState<SectionKey>('a1-personal');
  const isManualScrollRef = useRef(false);
  const manualScrollTimerRef = useRef<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [submittingApproval, setSubmittingApproval] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);
  const [changeRequests, setChangeRequests] = useState<TutorChangeRequestItem[]>([]);
  const [expandedChangeIds, setExpandedChangeIds] = useState<Record<string, boolean>>({});
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [discardingDraft, setDiscardingDraft] = useState(false);
  const [discardDraftModalOpen, setDiscardDraftModalOpen] = useState(false);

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
    'c3-history': true,
  });

  // Phần A
  const [formA, setFormA] = useState({
    fullName: '',
    gender: 'Nam',
    hometown: '',
    dateOfBirth: '2000-01-01',
    identityNumber: '',
    voiceAccent: 'Miền Bắc',
    phone: '',
    email: '',
    province: '',
    currentAddress: '',
    teachingAreas: [] as string[],
  });
  const [schedulesLoadFailed, setSchedulesLoadFailed] = useState(false);

  // Phần B
  const [formB, setFormB] = useState({
    experience: '',
    achievements: '',
    tutorType: 'STUDENT' as 'STUDENT' | 'TEACHER',
    university: '',
    studentYear: 'Năm 1',
    graduationYear: '',
    major: '',
    educationLevel: 'Đại học',
    workplace: '',
    teachingMode: 'BOTH' as 'OFFLINE' | 'ONLINE' | 'BOTH',
  });
  const [newSubject, setNewSubject] = useState({ subject: 'Toán', grade: 'Lớp 9' });
  const [addingSubject, setAddingSubject] = useState(false);

  // Phần C
  const [avatarUrl, setAvatarUrl] = useState('');
  const [docs, setDocs] = useState<{
    idFront: string;
    degreeDocs: string[];
    teachingDocs: string[];
  }>({
    idFront: '',
    degreeDocs: [],
    teachingDocs: [],
  });

  const fetchChangeRequests = async () => {
    try {
      const res = await api.get('/api/v1/crm/tutor/change-requests');
      const list: TutorChangeRequestItem[] = Array.isArray(res.data) ? res.data : [];
      setChangeRequests(list);
      const pending = list.find((c) => c.status === 'PENDING');
      if (pending) {
        setExpandedChangeIds((prev) => ({ ...prev, [pending.id]: true }));
      }
    } catch {
      // ignore if endpoint not ready or empty
    }
  };

  const fetchProfileData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      let schedFailed = false;
      const [profRes, schedRes, changeRes] = await Promise.all([
        api.get('/api/v1/crm/tutor/profile'),
        api.get('/api/v1/crm/tutor/schedules').catch(() => {
          schedFailed = true;
          return { data: null };
        }),
        api.get('/api/v1/crm/tutor/change-requests').catch(() => ({ data: [] })),
      ]);
      setSchedulesLoadFailed(schedFailed);

      const crList: TutorChangeRequestItem[] = Array.isArray(changeRes.data) ? changeRes.data : [];
      setChangeRequests(crList);
      const pendingCr = crList.find((c) => c.status === 'PENDING');
      if (pendingCr) {
        setExpandedChangeIds((prev) => ({ ...prev, [pendingCr.id]: true }));
      }

      const p = profRes.data || {};
      const isAppr = p.approvalStatus === 'APPROVED';
      // Nếu đã duyệt KYC và đang có bản nháp (APPLIED) hoặc yêu cầu chờ duyệt (PENDING), phủ dữ liệu bản đó lên form để gia sư thấy đúng những gì mình đã sửa
      const overlayReq = isAppr
        ? crList.find((c) => c.status === 'PENDING' && c.changedFields.length > 0) ||
          crList.find((c) => c.status === 'APPLIED' && c.changedFields.length > 0) ||
          null
        : null;
      const ov = overlayReq ? ((overlayReq.newSnapshot as any) || {}) : null;

      const pub = (p.publicProfile as any) || {};
      const certs = (p.certificatesJson as any) || {};

      setProfile(p);
      if (ov && Array.isArray(ov.subjects)) {
        setSubjects(
          ov.subjects.map((s: any) => ({
            id: `draft:${s.subject}||${s.grade}`,
            subject: s.subject,
            grade: s.grade,
          })),
        );
      } else {
        setSubjects(Array.isArray(p.tutorSubjects) ? p.tutorSubjects : []);
      }

      const rawIdNum = ov?.identityNumber ?? p.identityNumber ?? '';
      const cleanIdNum = rawIdNum && rawIdNum !== 'Chưa cập nhật' ? rawIdNum : '';
      const rawAreas: string[] = Array.isArray(ov?.teachingAreas)
        ? ov.teachingAreas
        : Array.isArray(pub.teachingAreas)
          ? pub.teachingAreas
          : [];

      setFormA({
        fullName: ov?.fullName ?? (p.fullName && p.fullName !== 'Gia sư chưa đặt tên' ? p.fullName : ''),
        gender: ov?.gender ?? (p.gender && p.gender !== 'Chưa rõ' ? p.gender : 'Nam'),
        hometown: normalizeProvinceName(ov?.hometown ?? pub.hometown ?? ''),
        dateOfBirth: (ov?.dateOfBirth || (p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().split('T')[0] : '2000-01-01')),
        identityNumber: cleanIdNum,
        voiceAccent: VOICE_OPTIONS.includes(ov?.voiceAccent ?? pub.voiceAccent) ? (ov?.voiceAccent ?? pub.voiceAccent) : 'Miền Bắc',
        phone: p.user?.phone || '',
        email: ov?.email ?? (p.user?.email || ''),
        province: normalizeProvinceName(ov?.province ?? pub.province ?? ''),
        currentAddress: ov?.currentAddress ?? (pub.currentAddress || ''),
        teachingAreas: rawAreas,
      });

      const modes: string[] = Array.isArray(ov?.teachingModes)
        ? ov.teachingModes
        : Array.isArray(pub.teachingModes)
          ? pub.teachingModes
          : [];
      const derivedMode: 'OFFLINE' | 'ONLINE' | 'BOTH' =
        modes.includes('OFFLINE') && modes.includes('ONLINE')
          ? 'BOTH'
          : modes.includes('ONLINE')
            ? 'ONLINE'
            : modes.includes('OFFLINE')
              ? 'OFFLINE'
              : 'BOTH';

      setFormB({
        experience: ov?.experience ?? (pub.experience || pub.bio || ''),
        achievements: ov?.achievements ?? (pub.achievements || ''),
        tutorType: (ov?.tutorType ?? p.tutorType) === 'TEACHER' ? 'TEACHER' : 'STUDENT',
        university: ov?.university ?? (pub.university || ''),
        studentYear: ov?.studentYear ?? (pub.studentYear || 'Năm 1'),
        graduationYear: ov?.graduationYear ?? (pub.graduationYear || ''),
        major: ov?.major ?? (pub.major || ''),
        educationLevel: ov?.educationLevel ?? (pub.educationLevel || 'Đại học'),
        workplace: ov?.workplace ?? (pub.workplace || ''),
        teachingMode: derivedMode,
      });

      if (ov && Array.isArray(ov.schedules)) {
        const cells = new Set<string>();
        ov.schedules.forEach((s: any) => {
          const k = mapScheduleToCellKey(s);
          if (k) cells.add(k);
        });
        setSelectedCells(cells);
      } else if (Array.isArray(schedRes.data)) {
        const cells = new Set<string>();
        schedRes.data.forEach((s: any) => {
          const k = mapScheduleToCellKey(s);
          if (k) cells.add(k);
        });
        setSelectedCells(cells);
      }

      setAvatarUrl(ov?.avatarUrl ?? (pub.avatarUrl || ''));
      const degreeArr: string[] = Array.isArray(ov?.degreeDocs)
        ? ov.degreeDocs.filter(Boolean)
        : Array.isArray(certs.degreeDocs)
          ? certs.degreeDocs.filter(Boolean)
          : certs.degree
            ? [certs.degree]
            : [];
      const teachingArr: string[] = Array.isArray(ov?.teachingDocs)
        ? ov.teachingDocs.filter(Boolean)
        : Array.isArray(certs.teachingDocs)
          ? certs.teachingDocs.filter(Boolean)
          : [];
      setDocs({
        idFront: ov?.idFront ?? (certs.idFront || ''),
        degreeDocs: degreeArr.slice(0, 3),
        teachingDocs: teachingArr.slice(0, 6),
      });
    } catch (err) {
      console.error('Không thể tải hồ sơ gia sư', err);
      toast.error('Không thể tải dữ liệu hồ sơ gia sư');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  // Scroll-spy: tự động đổi mục active ở menu bên trái khi cuộn trang
  useEffect(() => {
    if (loading) return;
    const sectionIds: SectionKey[] = [
      'a1-personal',
      'a2-contact',
      'a3-address',
      'b1-exp',
      'b2-edu',
      'b3-teaching',
      'b4-schedule',
      'c1-identity',
      'c2-docs',
      'c3-history',
    ];
    const els = sectionIds
      .map((id) => document.getElementById(`tutor-sec-${id}`))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualScrollRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const hitId = visible[0].target.id.replace('tutor-sec-', '') as SectionKey;
          setActiveNav(hitId);
        }
      },
      {
        rootMargin: '-130px 0px -60% 0px',
        threshold: [0, 0.15, 0.5],
      },
    );

    els.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      if (manualScrollTimerRef.current) window.clearTimeout(manualScrollTimerRef.current);
    };
  }, [loading]);

  // Kiểm tra trạng thái hoàn thành từng mục
  const sectionStatus = useMemo<Record<SectionKey, boolean>>(() => {
    return {
      'a1-personal': Boolean(
        formA.fullName.trim().length >= 2 &&
          formA.gender &&
          formA.hometown &&
          formA.dateOfBirth &&
          formA.voiceAccent,
      ),
      'a2-contact': Boolean(formA.phone.trim() && formA.email.trim()),
      'a3-address': Boolean(formA.province && formA.currentAddress.trim()),
      'b1-exp': Boolean(formB.experience.trim() && formB.achievements.trim()),
      'b2-edu':
        formB.tutorType === 'STUDENT'
          ? Boolean(formB.university.trim() && formB.studentYear && formB.major.trim() && formB.educationLevel)
          : Boolean(
              formB.university.trim() &&
                formB.graduationYear.trim() &&
                formB.major.trim() &&
                formB.educationLevel &&
                formB.workplace.trim(),
            ),
      'b3-teaching': Boolean(formB.teachingMode && subjects.length > 0),
      'b4-schedule': selectedCells.size > 0,
      'c1-identity': Boolean(avatarUrl && docs.idFront),
      'c2-docs': docs.degreeDocs.length >= 1,
      'c3-history': true,
    };
  }, [formA, formB, subjects, selectedCells, avatarUrl, docs]);

  const scrollToSection = (key: SectionKey) => {
    setActiveNav(key);
    setExpanded((prev) => ({ ...prev, [key]: true }));
    isManualScrollRef.current = true;
    if (manualScrollTimerRef.current) window.clearTimeout(manualScrollTimerRef.current);
    manualScrollTimerRef.current = window.setTimeout(() => {
      isManualScrollRef.current = false;
    }, 700);
    setTimeout(() => {
      const el = document.getElementById(`tutor-sec-${key}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const toggleExpand = (key: SectionKey) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Lưu toàn bộ Phần A + Phần B + Lịch dạy 3x8
  const handleSaveAll = async () => {
    if (!formA.fullName.trim() || !formA.email.trim() || !formA.province || !formA.currentAddress.trim() || !formA.hometown) {
      toast.error('Vui lòng điền đầy đủ các trường bắt buộc (*) ở Phần A');
      setActiveNav('a1-personal');
      return;
    }
    if (!formB.experience.trim() || !formB.achievements.trim() || !formB.university.trim() || !formB.major.trim()) {
      toast.error('Vui lòng điền đầy đủ các trường bắt buộc (*) ở Phần B');
      setActiveNav('b1-exp');
      return;
    }
    if (formB.tutorType === 'TEACHER' && (!formB.graduationYear.trim() || !formB.workplace.trim())) {
      toast.error('Giáo viên vui lòng nhập đầy đủ Năm tốt nghiệp và Nơi công tác');
      setActiveNav('b2-edu');
      return;
    }

    setSaving(true);
    try {
      const existingPub = (profile?.publicProfile as any) || {};
      const teachingModes = formB.teachingMode === 'BOTH' ? ['OFFLINE', 'ONLINE'] : [formB.teachingMode];
      const derivedQualification =
        formB.tutorType === 'STUDENT'
          ? `Sinh viên ${formB.studentYear} (${formB.educationLevel})`
          : `${formB.educationLevel} — ${formB.major.trim()}`;
      const derivedOccupation =
        formB.tutorType === 'STUDENT'
          ? `Sinh viên ${formB.university.trim()}`
          : `Giáo viên — ${formB.workplace.trim()}`;

      const schedulesPayload: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }> = [];
      selectedCells.forEach((k) => {
        const [dStr, shiftKey] = k.split(':');
        const shift = TIMETABLE_SHIFTS.find((s) => s.key === shiftKey);
        if (shift) {
          schedulesPayload.push({
            dayOfWeek: Number(dStr),
            slotStart: shift.slotStart,
            slotEnd: shift.slotEnd,
          });
        }
      });

      // Lưu tuần tự để hồ sơ & lịch rảnh luôn gom chung vào đúng 1 bản nháp vX (tránh race condition)
      const trimmedIdNum = formA.identityNumber.trim();
      const profRes = await api.post('/api/v1/crm/tutor/profile', {
        fullName: formA.fullName.trim(),
        gender: formA.gender,
        dateOfBirth: formA.dateOfBirth,
        ...(trimmedIdNum ? { identityNumber: trimmedIdNum } : {}),
        email: formA.email.trim(),
        tutorType: formB.tutorType,
        qualification: derivedQualification,
        occupation: derivedOccupation,
        publicProfile: {
          ...existingPub,
          hometown: formA.hometown,
          voiceAccent: formA.voiceAccent,
          province: formA.province,
          currentAddress: formA.currentAddress.trim(),
          teachingAreas: formA.teachingAreas,
          experience: formB.experience.trim(),
          bio: formB.experience.trim(),
          achievements: formB.achievements.trim(),
          university: formB.university.trim(),
          studentYear: formB.tutorType === 'STUDENT' ? formB.studentYear : undefined,
          graduationYear: formB.tutorType === 'TEACHER' ? formB.graduationYear.trim() : undefined,
          major: formB.major.trim(),
          educationLevel: formB.educationLevel,
          workplace: formB.tutorType === 'TEACHER' ? formB.workplace.trim() : undefined,
          teachingModes,
          avatarUrl: avatarUrl || existingPub.avatarUrl || '',
        },
      });
      // Tránh ghi đè xóa trắng lịch rảnh cũ nếu GET /schedules bị lỗi mạng khi mở trang
      if (!schedulesLoadFailed || schedulesPayload.length > 0) {
        await api.post('/api/v1/crm/tutor/schedules', { schedules: schedulesPayload });
      }

      if (profRes.data?.draftSaved) {
        toast.success(
          profRes.data.message || 'Đã lưu thay đổi vào bản nháp (chưa gửi duyệt). Bấm "Gửi duyệt thay đổi" khi hoàn tất!',
        );
      } else {
        toast.success('Đã lưu toàn bộ thay đổi hồ sơ thành công!');
      }
      setIsEditing(false);
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lưu hồ sơ thất bại');
    } finally {
      setSaving(false);
    }
  };

  // Môn dạy (cập nhật trực tiếp vào state, không reload toàn trang / không mất dữ liệu đang nhập)
  const handleAddSubject = async () => {
    setAddingSubject(true);
    try {
      const res = await api.post('/api/v1/crm/tutor/subjects', newSubject);
      const created = res.data;
      if (created && created.id) {
        setSubjects((prev) => {
          const exists = prev.some((s) => s.id === created.id);
          return exists ? prev : [...prev, created];
        });
      }
      toast.success(`Đã thêm môn ${newSubject.subject} — ${newSubject.grade}`);
      await fetchChangeRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể thêm môn dạy');
    } finally {
      setAddingSubject(false);
    }
  };

  const handleDeleteSubject = async (id: string) => {
    try {
      await api.delete(`/api/v1/crm/tutor/subjects/${encodeURIComponent(id)}`);
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      toast.success('Đã xóa môn dạy');
      await fetchChangeRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể xóa môn dạy');
    }
  };

  const toggleTimetableCell = (dayOfWeek: number, shiftKey: string) => {
    const key = cellKey(dayOfWeek, shiftKey);
    setSelectedCells((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  // Upload ảnh
  const uploadKycFile = async (file: File): Promise<string> => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Error('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Dung lượng tối đa 5MB mỗi ảnh');
    }
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/api/v1/uploads/kyc', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.url;
  };

  const syncDocsFromCerts = (certs: any) => {
    const degreeArr: string[] = Array.isArray(certs?.degreeDocs)
      ? certs.degreeDocs.filter(Boolean)
      : certs?.degree
        ? [certs.degree]
        : [];
    const teachingArr: string[] = Array.isArray(certs?.teachingDocs)
      ? certs.teachingDocs.filter(Boolean)
      : [];
    setDocs({
      idFront: certs?.idFront || '',
      degreeDocs: degreeArr.slice(0, 3),
      teachingDocs: teachingArr.slice(0, 6),
    });
  };

  const saveCerts = async (nextDocs: { idFront: string; degreeDocs: string[]; teachingDocs: string[] }) => {
    const existingCerts = (profile?.certificatesJson as any) || {};
    const res = await api.post('/api/v1/crm/tutor/profile', {
      certificatesJson: {
        ...existingCerts,
        idFront: nextDocs.idFront,
        degreeDocs: nextDocs.degreeDocs,
        degree: nextDocs.degreeDocs[0] || '',
        teachingDocs: nextDocs.teachingDocs,
      },
    });
    if (res.data?.draftSaved) {
      await fetchChangeRequests();
      return { pending: false as const, draftSaved: true as const, message: res.data.message as string };
    }
    if (res.data) {
      const mergedCerts = {
        ...existingCerts,
        idFront: nextDocs.idFront,
        degreeDocs: nextDocs.degreeDocs,
        degree: nextDocs.degreeDocs[0] || '',
        teachingDocs: nextDocs.teachingDocs,
      };
      setProfile((prev: any) => (prev ? { ...prev, ...res.data, certificatesJson: mergedCerts } : prev));
    }
    return { pending: false as const, draftSaved: false as const, message: '' };
  };

  const handleUploadAvatar = async (file: File) => {
    setUploadingKey('avatar');
    try {
      const base64 = await compressImageToBase64(file, 600, 0.85);
      setAvatarUrl(base64);
      // Chỉ gửi duy nhất avatarUrl trong publicProfile để tránh tạo diff giả với bản nháp đang mở
      const res = await api.post('/api/v1/crm/tutor/profile', {
        publicProfile: { avatarUrl: base64 },
      });
      if (res.data?.draftSaved) {
        toast.success(res.data.message || 'Đã lưu ảnh đại diện vào bản nháp (chưa gửi duyệt)!');
      } else {
        setProfile((prev: any) =>
          prev
            ? { ...prev, publicProfile: { ...((prev.publicProfile as any) || {}), avatarUrl: base64 } }
            : prev,
        );
        toast.success('Đã cập nhật ảnh đại diện!');
      }
      await fetchChangeRequests();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Tải ảnh đại diện thất bại');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleUploadIdFront = async (file: File) => {
    setUploadingKey('idFront');
    try {
      const url = await uploadKycFile(file);
      const nextDocs = { ...docs, idFront: url };
      setDocs(nextDocs);
      const result = await saveCerts(nextDocs);
      if (result.draftSaved) {
        toast.success(result.message || 'Đã lưu ảnh CCCD vào bản nháp (chưa gửi duyệt)!');
      } else {
        toast.success('Đã tải ảnh CCCD mặt trước!');
        await fetchChangeRequests();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Tải ảnh thất bại');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleUploadMultiDocs = async (bucket: 'degreeDocs' | 'teachingDocs', files: FileList | null) => {
    if (!files || files.length === 0) return;
    const limit = bucket === 'degreeDocs' ? 3 : 6;
    const current = docs[bucket];
    const remaining = limit - current.length;
    if (remaining <= 0) {
      toast.error(`Tối đa ${limit} ảnh cho mục này`);
      return;
    }
    const toUpload = Array.from(files).slice(0, remaining);
    setUploadingKey(bucket);
    try {
      const urls: string[] = [];
      for (const f of toUpload) urls.push(await uploadKycFile(f));
      const nextDocs = { ...docs, [bucket]: [...current, ...urls] };
      setDocs(nextDocs);
      const result = await saveCerts(nextDocs);
      if (result.draftSaved) {
        toast.success(result.message || `Đã lưu ${urls.length} ảnh vào bản nháp (chưa gửi duyệt)!`);
      } else {
        toast.success(`Đã tải lên ${urls.length} ảnh thành công!`);
        await fetchChangeRequests();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Tải ảnh thất bại');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleRemoveMultiDoc = async (bucket: 'degreeDocs' | 'teachingDocs', index: number) => {
    const nextDocs = { ...docs, [bucket]: docs[bucket].filter((_, i) => i !== index) };
    setDocs(nextDocs);
    try {
      const result = await saveCerts(nextDocs);
      if (result.draftSaved) {
        toast.success(result.message || 'Đã cập nhật xóa ảnh trong bản nháp (chưa gửi duyệt)!');
      } else {
        toast.success('Đã xóa ảnh');
        await fetchChangeRequests();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Không thể xóa ảnh');
    }
  };

  const handleRequestApproval = async () => {
    setSubmittingApproval(true);
    try {
      const res = await api.post('/api/v1/crm/tutor/request-approval');
      toast.success(res.data?.message || 'Đã gửi hồ sơ chờ Admin thẩm định KYC!');
      setIsEditing(false);
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Hồ sơ chưa đủ thông tin bắt buộc');
    } finally {
      setSubmittingApproval(false);
    }
  };

  const handleConfirmDiscardDraft = async () => {
    if (!openDraftReq) return;
    setDiscardingDraft(true);
    try {
      const res = await api.delete(`/api/v1/crm/tutor/change-requests/${openDraftReq.id}`);
      toast.success(res.data?.message || 'Đã hủy bản nháp thay đổi!');
      setDiscardDraftModalOpen(false);
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể hủy bản nháp');
    } finally {
      setDiscardingDraft(false);
    }
  };

  const handleConfirmWithdraw = async () => {
    if (!activePendingReq) return;
    setWithdrawing(true);
    try {
      const res = await api.post(`/api/v1/crm/tutor/change-requests/${activePendingReq.id}/withdraw`);
      toast.success(res.data?.message || 'Đã rút lại yêu cầu thành công!');
      setWithdrawModalOpen(false);
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể rút lại yêu cầu');
    } finally {
      setWithdrawing(false);
    }
  };

  const isApproved = profile?.approvalStatus === 'APPROVED';
  const isPending = profile?.approvalStatus === 'PENDING_REVIEW';
  const isNeedUpdate = profile?.approvalStatus === 'NEED_UPDATE';
  const isRejected = profile?.approvalStatus === 'REJECTED';
  const needUpdateSections: string[] =
    isNeedUpdate && Array.isArray((profile?.publicProfile as any)?.kycNeedUpdateSections)
      ? (profile.publicProfile as any).kycNeedUpdateSections
      : [];
  const isSectionFlagged = (key: SectionKey) => needUpdateSections.includes(key);
  const pendingChangeReq = useMemo(
    () =>
      isApproved
        ? changeRequests.find((c) => c.status === 'PENDING' && c.changedFields.length > 0) || null
        : null,
    [changeRequests, isApproved],
  );
  const pendingKycSubmission = useMemo(
    () => (!isApproved ? changeRequests.find((c) => c.status === 'PENDING') || null : null),
    [changeRequests, isApproved],
  );
  const activePendingReq = pendingChangeReq || pendingKycSubmission;
  const isLockedByPending = Boolean(activePendingReq);
  const openDraftReq = useMemo(
    () =>
      !activePendingReq
        ? changeRequests.find((c) => c.status === 'APPLIED' && c.changedFields.length > 0) || null
        : null,
    [changeRequests, activePendingReq],
  );
  const latestRejectedChangeReq = useMemo(() => {
    if (pendingChangeReq || pendingKycSubmission) return null;
    return changeRequests.length > 0 && changeRequests[0].status === 'REJECTED' ? changeRequests[0] : null;
  }, [changeRequests, pendingChangeReq, pendingKycSubmission]);
  const teachingModeLabel =
    formB.teachingMode === 'OFFLINE'
      ? 'Tại nhà (Offline)'
      : formB.teachingMode === 'ONLINE'
        ? 'Trực tuyến (Online)'
        : 'Cả hai (Offline & Online)';

  const navGroups: Array<{
    groupTitle: string;
    items: Array<{ key: SectionKey; label: string; icon: any }>;
  }> = [
    {
      groupTitle: 'A. THÔNG TIN CÁ NHÂN',
      items: [
        { key: 'a1-personal', label: 'Thông tin cá nhân', icon: User },
        { key: 'a2-contact', label: 'Liên hệ', icon: Phone },
        { key: 'a3-address', label: 'Địa chỉ & khu vực dạy', icon: MapPin },
      ],
    },
    {
      groupTitle: 'B. HỒ SƠ CHUYÊN MÔN',
      items: [
        { key: 'b1-exp', label: 'Kinh nghiệm & thành tích', icon: Award },
        { key: 'b2-edu', label: 'Học vấn', icon: GraduationCap },
        { key: 'b3-teaching', label: 'Thông tin dạy học', icon: BookOpen },
        { key: 'b4-schedule', label: 'Lịch dạy (3×8)', icon: Calendar },
      ],
    },
    {
      groupTitle: 'C. HÌNH ẢNH XÁC THỰC',
      items: [
        { key: 'c1-identity', label: 'Xác thực danh tính', icon: ShieldCheck },
        { key: 'c2-docs', label: 'Hồ sơ học vấn', icon: FileImage },
      ],
    },
    {
      groupTitle: 'D. THEO DÕI & PHIÊN BẢN',
      items: [
        { key: 'c3-history', label: `Lịch sử thay đổi (${changeRequests.length})`, icon: History },
      ],
    },
  ];

  return (
    <PageTemplate
      title="Hồ sơ năng lực & Xác thực"
      subtitle="Xem tổng quan và cập nhật hồ sơ gia sư theo từng mục"
      badge="Hồ sơ & KYC"
    >
      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-xs text-slate-400">
          Đang tải hồ sơ gia sư...
        </div>
      ) : (
        <div className="space-y-4 text-left font-sans text-slate-700">
          {/* TOP PROFILE HEADER BAR (Cố định khi cuộn - Enterprise Style) */}
          <div className="sticky -top-4 sm:-top-6 lg:-top-7 z-20 -mt-1 pt-2 pb-2 bg-[#f8fafc]/95 backdrop-blur-sm">
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={formA.fullName} className="w-full h-full object-cover" />
                  ) : (
                    (formA.fullName || 'G').charAt(0).toUpperCase()
                  )}
                </div>
                {!isLockedByPending && (
                  <label
                    title="Đổi ảnh đại diện"
                    className="absolute -bottom-1 -right-1 w-5 h-5 rounded-md bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-500 hover:text-indigo-600 cursor-pointer"
                  >
                    <Camera size={11} />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleUploadAvatar(e.target.files[0])}
                    />
                  </label>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-extrabold text-slate-900 truncate">
                    {profile?.fullName || 'Gia sư'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {formB.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border inline-flex items-center gap-1 ${
                      isApproved
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : isPending
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : isNeedUpdate
                            ? 'bg-orange-50 text-orange-700 border-orange-200'
                            : isRejected
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {isApproved ? (
                      <ShieldCheck size={11} />
                    ) : isPending ? (
                      <Clock size={11} />
                    ) : isNeedUpdate ? (
                      <Edit3 size={11} />
                    ) : isRejected ? (
                      <X size={11} />
                    ) : (
                      <AlertTriangle size={11} />
                    )}
                    {isApproved
                      ? 'Đã duyệt'
                      : isPending
                        ? 'Chờ duyệt'
                        : isNeedUpdate
                          ? 'Yêu cầu bổ sung'
                          : isRejected
                            ? 'Từ chối'
                            : 'Chưa gửi duyệt'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2">
                  <span>{formB.university || 'Chưa cập nhật trường'}</span>
                  {formB.major && <span>• {formB.major}</span>}
                  <span className="text-amber-600 font-semibold inline-flex items-center gap-0.5">
                    • <Star size={11} fill="#d97706" /> {Number(profile?.ratingAvg || 5).toFixed(1)}
                  </span>
                  <span className="text-indigo-600 font-semibold inline-flex items-center gap-0.5">
                    • <Sparkles size={11} /> {profile?.karmaScore ?? 100}/150 Karma
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!isApproved && !isEditing && !isLockedByPending && (
                <button
                  type="button"
                  onClick={handleRequestApproval}
                  disabled={submittingApproval}
                  className="px-3.5 py-2 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-700 text-xs font-bold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send size={13} />
                  {submittingApproval ? 'Đang gửi...' : 'Gửi duyệt KYC'}
                </button>
              )}

              {isApproved && openDraftReq && !isEditing && !isLockedByPending && (
                <>
                  <button
                    type="button"
                    onClick={() => setDiscardDraftModalOpen(true)}
                    disabled={discardingDraft}
                    className="px-3 py-2 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-600 hover:text-rose-700 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 size={13} /> Hủy nháp
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestApproval}
                    disabled={submittingApproval}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                  >
                    <Send size={13} />
                    {submittingApproval ? 'Đang gửi...' : `Gửi duyệt thay đổi (v${openDraftReq.version})`}
                  </button>
                </>
              )}

              {isLockedByPending ? (
                <>
                  <button
                    type="button"
                    disabled
                    title="Hồ sơ tạm khóa chỉnh sửa trong khi chờ Admin duyệt"
                    className="px-3.5 py-2 bg-slate-100 border border-slate-200 text-slate-400 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-not-allowed"
                  >
                    <Lock size={13} /> Đang chờ duyệt
                  </button>
                  <button
                    type="button"
                    disabled={withdrawing}
                    onClick={() => setWithdrawModalOpen(true)}
                    className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw size={13} /> {withdrawing ? 'Đang rút...' : 'Rút lại yêu cầu'}
                  </button>
                </>
              ) : isEditing ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      fetchProfileData();
                    }}
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <X size={13} /> Hủy
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveAll}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <Check size={14} /> {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Edit3 size={13} /> Chỉnh sửa
                </button>
              )}
            </div>
            </div>
          </div>

          {(profile?.approvalNotes || needUpdateSections.length > 0) && (
            <div className="px-4 py-3 bg-orange-50 border border-orange-200 rounded-xl text-xs text-orange-900 space-y-2">
              {profile?.approvalNotes && (
                <div>
                  <strong>Ghi chú từ Admin:</strong> {profile.approvalNotes}
                </div>
              )}
              {needUpdateSections.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-orange-800 mr-1">Mục cần sửa ngay:</span>
                  {needUpdateSections.map((secKey) => (
                    <button
                      key={secKey}
                      type="button"
                      onClick={() => scrollToSection(secKey as SectionKey)}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-orange-100 border border-orange-300 text-orange-700 text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      {getKycSectionLabel(secKey)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {isApproved && openDraftReq && (
            <div className="px-4 py-3 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2">
                <Edit3 size={16} className="text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">
                    Bạn có bản nháp thay đổi (v{openDraftReq.version}) — {openDraftReq.changedFields.length} mục chưa gửi duyệt
                  </div>
                  <div className="text-[11px] text-sky-800/90 mt-0.5">
                    Bạn có thể tiếp tục sửa thêm (tất cả sẽ tự gộp vào <strong>v{openDraftReq.version}</strong>). Admin <strong>chưa thấy</strong> bản nháp này cho tới khi bạn bấm <strong>Gửi duyệt thay đổi</strong>.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setExpandedChangeIds((prev) => ({ ...prev, [openDraftReq.id]: true }));
                    scrollToSection('c3-history');
                  }}
                  className="px-3 py-1.5 bg-white hover:bg-sky-100 border border-sky-300 text-sky-800 font-semibold rounded-lg cursor-pointer"
                >
                  Xem thay đổi
                </button>
              </div>
            </div>
          )}

          {pendingChangeReq && (
            <div className="px-4 py-3 bg-amber-50 border border-amber-300/80 rounded-xl text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2">
                <Clock size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">
                    Yêu cầu chỉnh sửa hồ sơ (v{pendingChangeReq.version}) đang chờ Admin duyệt
                  </div>
                  <div className="text-[11px] text-amber-800/90 mt-0.5">
                    Trong lúc chờ duyệt, hồ sơ đã xác thực trước đó vẫn hiển thị bình thường cho phụ huynh và tạm khóa chỉnh sửa để tránh xung đột với Admin. Bấm <strong>Rút lại yêu cầu</strong> nếu bạn muốn sửa lại.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setWithdrawModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 font-bold text-[11px] cursor-pointer transition-colors"
                >
                  Rút lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExpandedChangeIds((prev) => ({ ...prev, [pendingChangeReq.id]: true }));
                    scrollToSection('c3-history');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] cursor-pointer transition-colors"
                >
                  Xem so sánh thay đổi
                </button>
              </div>
            </div>
          )}

          {pendingKycSubmission && !pendingChangeReq && (
            <div className="px-4 py-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2">
                <Clock size={16} className="text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">
                    Đã gửi duyệt hồ sơ KYC (v{pendingKycSubmission.version}) — Đang chờ Admin thẩm định
                  </div>
                  <div className="text-[11px] text-indigo-700/90 mt-0.5">
                    Gửi lúc: {formatDateTime(pendingKycSubmission.createdAt)}. Hồ sơ tạm khóa chỉnh sửa trong khi chờ duyệt — bấm <strong>Rút lại yêu cầu</strong> nếu muốn sửa lại rồi gửi lại.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setWithdrawModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 font-bold text-[11px] cursor-pointer transition-colors"
                >
                  Rút lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExpandedChangeIds((prev) => ({ ...prev, [pendingKycSubmission.id]: true }));
                    scrollToSection('c3-history');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer transition-colors"
                >
                  Xem lịch sử
                </button>
              </div>
            </div>
          )}

          {latestRejectedChangeReq && (() => {
            const isNeedUpdateBanner = Boolean(
              latestRejectedChangeReq.reviewNote &&
                latestRejectedChangeReq.reviewNote.toLowerCase().includes('yêu cầu bổ sung'),
            );
            return (
              <div
                className={`px-4 py-3 rounded-xl text-xs border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                  isNeedUpdateBanner
                    ? 'bg-orange-50 border-orange-200 text-orange-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    size={16}
                    className={`${isNeedUpdateBanner ? 'text-orange-600' : 'text-rose-600'} shrink-0 mt-0.5`}
                  />
                  <div>
                    <div className="font-bold">
                      {isNeedUpdateBanner
                        ? `Admin yêu cầu bổ sung hồ sơ (v${latestRejectedChangeReq.version})`
                        : `Yêu cầu chỉnh sửa / hồ sơ gần nhất (v${latestRejectedChangeReq.version}) đã bị từ chối`}
                    </div>
                    {latestRejectedChangeReq.reviewNote && (
                      <div className={`text-[11px] mt-0.5 ${isNeedUpdateBanner ? 'text-orange-800' : 'text-rose-800'}`}>
                        <strong>Lý do từ Admin:</strong>{' '}
                        {latestRejectedChangeReq.reviewNote.replace(/^\[Yêu cầu bổ sung\]\s*/i, '')}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setExpandedChangeIds((prev) => ({ ...prev, [latestRejectedChangeReq.id]: true }));
                    scrollToSection('c3-history');
                  }}
                  className={`px-3 py-1.5 rounded-lg bg-white border font-bold text-[11px] shrink-0 cursor-pointer transition-colors ${
                    isNeedUpdateBanner
                      ? 'hover:bg-orange-100 border-orange-300 text-orange-700'
                      : 'hover:bg-rose-100 border-rose-300 text-rose-700'
                  }`}
                >
                  Xem chi tiết
                </button>
              </div>
            );
          })()}

          {/* 2-COLUMN ENTERPRISE LAYOUT: Sticky Left Anchor Menu + Right Collapsible Cards */}
          <div className="flex flex-col lg:flex-row gap-4 items-start">
            {/* LEFT ANCHOR SIDEBAR */}
            <aside className="w-full lg:w-60 shrink-0 lg:sticky lg:top-[76px] bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3 space-y-4">
              {navGroups.map((grp) => (
                <div key={grp.groupTitle} className="space-y-1">
                  <div className="px-2.5 text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                    {grp.groupTitle}
                  </div>
                  <div className="space-y-0.5">
                    {grp.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeNav === item.key;
                      const done = sectionStatus[item.key];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => scrollToSection(item.key)}
                          className={`w-full px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer text-left ${
                            active
                              ? 'bg-indigo-50 text-indigo-700 font-bold'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <Icon size={14} className={active ? 'text-indigo-600 shrink-0' : isSectionFlagged(item.key) ? 'text-orange-500 shrink-0' : 'text-slate-400 shrink-0'} />
                          <span className="truncate flex-1">{item.label}</span>
                          {isSectionFlagged(item.key) ? (
                            <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" title="Admin yêu cầu bổ sung mục này" />
                          ) : !done ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </aside>

            {/* RIGHT MAIN ACCORDION SECTIONS */}
            <div className="flex-1 min-w-0 w-full space-y-3">
              <TutorKarmaCard />

              {/* A1. Thông tin cá nhân */}
              <SectionCard id="a1-personal" title="A1. Thông tin cá nhân" icon={User} done={sectionStatus['a1-personal']} needUpdate={isSectionFlagged('a1-personal')} isOpen={expanded['a1-personal']} onToggle={toggleExpand}>
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Họ và tên <RequiredMark /></label>
                      <input type="text" value={formA.fullName} onChange={(e) => setFormA((p) => ({ ...p, fullName: e.target.value }))} className={inputCls} />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Giới tính <RequiredMark /></label>
                      <select value={formA.gender} onChange={(e) => setFormA((p) => ({ ...p, gender: e.target.value }))} className={inputCls}>
                        {GENDER_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Quê quán <RequiredMark /></label>
                      <select value={formA.hometown} onChange={(e) => setFormA((p) => ({ ...p, hometown: e.target.value }))} className={inputCls}>
                        <option value="">-- Chọn Tỉnh / TP --</option>
                        {PROVINCE_NAMES.map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Ngày sinh (≥18 tuổi) <RequiredMark /></label>
                      <DateInput value={formA.dateOfBirth} onChange={(iso) => setFormA((p) => ({ ...p, dateOfBirth: iso }))} className={inputCls} />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Giọng nói <RequiredMark /></label>
                      <select value={formA.voiceAccent} onChange={(e) => setFormA((p) => ({ ...p, voiceAccent: e.target.value }))} className={inputCls}>
                        {VOICE_OPTIONS.map((v) => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Số CCCD / CMND (9–12 số)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={12}
                        placeholder="VD: 001200012345"
                        value={formA.identityNumber}
                        onChange={(e) => setFormA((p) => ({ ...p, identityNumber: e.target.value.replace(/\D/g, '').slice(0, 12) }))}
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    <FieldView label="Họ và tên" value={formA.fullName} />
                    <FieldView label="Giới tính" value={formA.gender} />
                    <FieldView label="Quê quán" value={formA.hometown} />
                    <FieldView label="Ngày sinh" value={formatDisplayDate(formA.dateOfBirth)} />
                    <FieldView label="Giọng nói" value={formA.voiceAccent} />
                    <FieldView label="Số CCCD / CMND" value={formA.identityNumber || 'Chưa cập nhật'} mono />
                  </div>
                )}
              </SectionCard>

              {/* A2. Thông tin liên hệ */}
              <SectionCard id="a2-contact" title="A2. Thông tin liên hệ" icon={Phone} done={sectionStatus['a2-contact']} needUpdate={isSectionFlagged('a2-contact')} isOpen={expanded['a2-contact']} onToggle={toggleExpand}>
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Số điện thoại <RequiredMark /></label>
                      <input type="text" readOnly value={formA.phone} className={`${inputCls} bg-slate-100 text-slate-500 font-mono cursor-not-allowed`} />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Email <RequiredMark /></label>
                      <input type="email" value={formA.email} onChange={(e) => setFormA((p) => ({ ...p, email: e.target.value }))} className={inputCls} />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <FieldView label="Số điện thoại" value={formA.phone} mono />
                    <FieldView label="Email" value={formA.email} />
                  </div>
                )}
              </SectionCard>

              {/* A3. Địa chỉ & khu vực dạy */}
              <SectionCard id="a3-address" title="A3. Địa chỉ & khu vực dạy" icon={MapPin} done={sectionStatus['a3-address']} needUpdate={isSectionFlagged('a3-address')} isOpen={expanded['a3-address']} onToggle={toggleExpand}>
                {isEditing ? (
                  <div className="space-y-3.5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">Khu vực dạy (Tỉnh / TP) <RequiredMark /></label>
                        <select
                          value={formA.province}
                          onChange={(e) =>
                            setFormA((p) => ({ ...p, province: e.target.value, teachingAreas: [] }))
                          }
                          className={inputCls}
                        >
                          <option value="">-- Chọn Tỉnh / TP --</option>
                          {PROVINCE_NAMES.map((p) => <option key={p} value={p}>{p}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">Địa chỉ hiện tại <RequiredMark /></label>
                        <input type="text" value={formA.currentAddress} onChange={(e) => setFormA((p) => ({ ...p, currentAddress: e.target.value }))} className={inputCls} />
                      </div>
                    </div>
                    {formA.province && getDistrictsByProvince(formA.province).length > 0 && (
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1.5">
                          Quận / Huyện ưu tiên nhận dạy tại nhà (chọn nhiều để tăng điểm Smart Matching)
                        </label>
                        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                          {getDistrictsByProvince(formA.province).map((dist) => {
                            const active = formA.teachingAreas.includes(dist);
                            return (
                              <button
                                key={dist}
                                type="button"
                                onClick={() =>
                                  setFormA((p) => ({
                                    ...p,
                                    teachingAreas: active
                                      ? p.teachingAreas.filter((d) => d !== dist)
                                      : [...p.teachingAreas, dist],
                                  }))
                                }
                                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                                }`}
                              >
                                {dist}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <FieldView label="Khu vực dạy (Tỉnh / Thành phố)" value={formA.province} />
                      <div className="sm:col-span-2">
                        <FieldView label="Địa chỉ hiện tại" value={formA.currentAddress} />
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-100">
                      <div className="text-[11px] text-slate-400 font-medium mb-1.5">
                        Quận / Huyện ưu tiên nhận dạy tại nhà
                      </div>
                      {formA.teachingAreas.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {formA.teachingAreas.map((dist) => (
                            <span
                              key={dist}
                              className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold"
                            >
                              {dist}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400 italic">Chưa chọn quận/huyện ưu tiên</div>
                      )}
                    </div>
                  </div>
                )}
              </SectionCard>

              {/* B1. Kinh nghiệm & thành tích */}
              <SectionCard id="b1-exp" title="B1. Kinh nghiệm & thành tích" icon={Award} done={sectionStatus['b1-exp']} needUpdate={isSectionFlagged('b1-exp')} isOpen={expanded['b1-exp']} onToggle={toggleExpand}>
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Kinh nghiệm gia sư & dạy học <RequiredMark /></label>
                      <textarea rows={3} value={formB.experience} onChange={(e) => setFormB((p) => ({ ...p, experience: e.target.value }))} className={`${inputCls} resize-none`} />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Thành tích học tập & dạy học <RequiredMark /></label>
                      <textarea rows={3} value={formB.achievements} onChange={(e) => setFormB((p) => ({ ...p, achievements: e.target.value }))} className={`${inputCls} resize-none`} />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldView label="Kinh nghiệm gia sư & dạy học" value={formB.experience} />
                    <FieldView label="Thành tích học tập & dạy học" value={formB.achievements} />
                  </div>
                )}
              </SectionCard>

              {/* B2. Học vấn */}
              <SectionCard id="b2-edu" title="B2. Học vấn" icon={GraduationCap} done={sectionStatus['b2-edu']} needUpdate={isSectionFlagged('b2-edu')} isOpen={expanded['b2-edu']} onToggle={toggleExpand}>
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Bạn đang là <RequiredMark /></label>
                      <select
                        value={formB.tutorType}
                        onChange={(e) => setFormB((p) => ({ ...p, tutorType: e.target.value as 'STUDENT' | 'TEACHER' }))}
                        className={inputCls}
                      >
                        <option value="STUDENT">Sinh viên</option>
                        <option value="TEACHER">Giáo viên</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        {formB.tutorType === 'STUDENT' ? 'Trường đang học' : 'Tốt nghiệp trường'} <RequiredMark />
                      </label>
                      <input type="text" value={formB.university} onChange={(e) => setFormB((p) => ({ ...p, university: e.target.value }))} className={inputCls} />
                    </div>
                    {formB.tutorType === 'STUDENT' ? (
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">Sinh viên năm <RequiredMark /></label>
                        <select value={formB.studentYear} onChange={(e) => setFormB((p) => ({ ...p, studentYear: e.target.value }))} className={inputCls}>
                          {STUDENT_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">Năm tốt nghiệp <RequiredMark /></label>
                        <input type="text" value={formB.graduationYear} onChange={(e) => setFormB((p) => ({ ...p, graduationYear: e.target.value }))} className={inputCls} />
                      </div>
                    )}
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Chuyên ngành <RequiredMark /></label>
                      <input type="text" value={formB.major} onChange={(e) => setFormB((p) => ({ ...p, major: e.target.value }))} className={inputCls} />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        {formB.tutorType === 'STUDENT' ? 'Bậc học' : 'Bằng cấp cao nhất'} <RequiredMark />
                      </label>
                      <select value={formB.educationLevel} onChange={(e) => setFormB((p) => ({ ...p, educationLevel: e.target.value }))} className={inputCls}>
                        {EDUCATION_LEVELS.map((lv) => <option key={lv} value={lv}>{lv}</option>)}
                      </select>
                    </div>
                    {formB.tutorType === 'TEACHER' && (
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">Nơi công tác / Làm việc <RequiredMark /></label>
                        <input type="text" value={formB.workplace} onChange={(e) => setFormB((p) => ({ ...p, workplace: e.target.value }))} className={inputCls} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    <FieldView label="Đối tượng" value={formB.tutorType === 'STUDENT' ? 'Sinh viên' : 'Giáo viên'} />
                    <FieldView label={formB.tutorType === 'STUDENT' ? 'Trường đang học' : 'Tốt nghiệp trường'} value={formB.university} />
                    {formB.tutorType === 'STUDENT' ? (
                      <FieldView label="Sinh viên năm" value={formB.studentYear} />
                    ) : (
                      <FieldView label="Năm tốt nghiệp" value={formB.graduationYear} />
                    )}
                    <FieldView label="Chuyên ngành" value={formB.major} />
                    <FieldView label={formB.tutorType === 'STUDENT' ? 'Bậc học' : 'Bằng cấp cao nhất'} value={formB.educationLevel} />
                    {formB.tutorType === 'TEACHER' && <FieldView label="Nơi công tác / Làm việc" value={formB.workplace} />}
                  </div>
                )}
              </SectionCard>

              {/* B3. Thông tin dạy học */}
              <SectionCard id="b3-teaching" title="B3. Thông tin dạy học" icon={BookOpen} done={sectionStatus['b3-teaching']} needUpdate={isSectionFlagged('b3-teaching')} isOpen={expanded['b3-teaching']} onToggle={toggleExpand}>
                <div className="space-y-4">
                  {isEditing ? (
                    <div className="max-w-xs text-xs">
                      <label className="block font-semibold text-slate-600 mb-1">Hình thức dạy <RequiredMark /></label>
                      <select
                        value={formB.teachingMode}
                        onChange={(e) => setFormB((p) => ({ ...p, teachingMode: e.target.value as 'OFFLINE' | 'ONLINE' | 'BOTH' }))}
                        className={inputCls}
                      >
                        <option value="OFFLINE">Tại nhà (Offline)</option>
                        <option value="ONLINE">Trực tuyến (Online)</option>
                        <option value="BOTH">Cả hai (Offline & Online)</option>
                      </select>
                    </div>
                  ) : (
                    <FieldView label="Hình thức dạy" value={teachingModeLabel} />
                  )}

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="text-[11px] text-slate-400 font-medium">
                      Gia sư môn ({subjects.length})
                    </div>
                    {isEditing && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <select value={newSubject.subject} onChange={(e) => setNewSubject((p) => ({ ...p, subject: e.target.value }))} className={`${inputCls} min-w-0 sm:flex-1`}>
                          {SUBJECT_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <select value={newSubject.grade} onChange={(e) => setNewSubject((p) => ({ ...p, grade: e.target.value }))} className={`${inputCls} min-w-0 sm:flex-1`}>
                          {GRADE_LIST.map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                        <button
                          type="button"
                          disabled={addingSubject}
                          onClick={handleAddSubject}
                          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg cursor-pointer inline-flex items-center justify-center gap-1 shrink-0"
                        >
                          <Plus size={13} /> Thêm môn
                        </button>
                      </div>
                    )}
                    {subjects.length === 0 ? (
                      <div className="text-xs text-slate-400 italic">Chưa đăng ký môn dạy nào</div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {subjects.map((sub) => (
                          <span key={sub.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold">
                            {sub.subject} — {sub.grade}
                            {isEditing && (
                              <button type="button" onClick={() => handleDeleteSubject(sub.id)} className="text-indigo-400 hover:text-rose-600 cursor-pointer">
                                <X size={12} />
                              </button>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* B4. Lịch dạy 3x8 */}
              <SectionCard id="b4-schedule" title={`B4. Lịch dạy (${selectedCells.size} ca đã chọn)`} icon={Calendar} done={sectionStatus['b4-schedule']} needUpdate={isSectionFlagged('b4-schedule')} isOpen={expanded['b4-schedule']} onToggle={toggleExpand}>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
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
                          </td>
                          {TIMETABLE_DAYS.map((d) => {
                            const active = selectedCells.has(cellKey(d.dayOfWeek, shift.key));
                            return (
                              <td key={d.dayOfWeek} className="p-1.5 border-r last:border-r-0 border-slate-200">
                                <button
                                  type="button"
                                  disabled={!isEditing}
                                  onClick={() => isEditing && toggleTimetableCell(d.dayOfWeek, shift.key)}
                                  className={`w-full h-9 rounded-lg border text-xs font-bold flex items-center justify-center transition-colors ${
                                    active
                                      ? 'bg-emerald-500 border-emerald-500 text-white'
                                      : 'bg-slate-50 border-slate-200 text-slate-300'
                                  } ${isEditing ? 'cursor-pointer hover:border-indigo-300' : 'cursor-default'}`}
                                >
                                  {active ? <Check size={14} /> : isEditing ? '+' : '—'}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {!isEditing && (
                  <p className="text-[11px] text-slate-400 mt-2">Bấm nút <strong>Chỉnh sửa</strong> ở góc trên để cập nhật thời khóa biểu.</p>
                )}
              </SectionCard>

              {/* C1. Xác thực danh tính */}
              <SectionCard id="c1-identity" title="C1. Xác thực danh tính" icon={ShieldCheck} done={sectionStatus['c1-identity']} needUpdate={isSectionFlagged('c1-identity')} isOpen={expanded['c1-identity']} onToggle={toggleExpand}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5">
                    <div className="text-xs font-bold text-slate-700">Ảnh đại diện <RequiredMark /></div>
                    <div className="h-36 rounded-lg bg-white border border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt="Ảnh đại diện"
                          onClick={() => setPreviewImage({ url: avatarUrl, title: 'Ảnh đại diện' })}
                          className="max-h-full max-w-full object-contain cursor-pointer"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">Chưa tải ảnh</span>
                      )}
                    </div>
                    {isLockedByPending ? (
                      <div className="w-full py-2 bg-slate-100 border border-slate-200 rounded-lg text-center text-xs font-semibold text-slate-400 flex items-center justify-center gap-1.5 cursor-not-allowed">
                        <Lock size={12} /> Tạm khóa khi chờ duyệt
                      </div>
                    ) : (
                      <label className="w-full py-2 bg-white hover:bg-indigo-50 border border-slate-200 rounded-lg text-center text-xs font-semibold text-slate-700 cursor-pointer flex items-center justify-center gap-1.5">
                        <Upload size={13} />
                        {uploadingKey === 'avatar' ? 'Đang tải...' : avatarUrl ? 'Đổi ảnh' : 'Tải ảnh'}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUploadAvatar(e.target.files[0])} />
                      </label>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5">
                    <div className="text-xs font-bold text-slate-700">CCCD mặt trước <RequiredMark /></div>
                    <div className="h-36 rounded-lg bg-white border border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                      {docs.idFront ? (
                        <div onClick={() => setPreviewImage({ url: docs.idFront, title: 'CCCD mặt trước' })} className="w-full h-full flex items-center justify-center cursor-pointer">
                          <SecureImage src={docs.idFront} alt="CCCD mặt trước" className="max-h-full max-w-full object-contain" />
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Chưa tải ảnh</span>
                      )}
                    </div>
                    {isLockedByPending ? (
                      <div className="w-full py-2 bg-slate-100 border border-slate-200 rounded-lg text-center text-xs font-semibold text-slate-400 flex items-center justify-center gap-1.5 cursor-not-allowed">
                        <Lock size={12} /> Tạm khóa khi chờ duyệt
                      </div>
                    ) : (
                      <label className="w-full py-2 bg-white hover:bg-indigo-50 border border-slate-200 rounded-lg text-center text-xs font-semibold text-slate-700 cursor-pointer flex items-center justify-center gap-1.5">
                        <Upload size={13} />
                        {uploadingKey === 'idFront' ? 'Đang tải...' : docs.idFront ? 'Đổi ảnh' : 'Tải ảnh'}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUploadIdFront(e.target.files[0])} />
                      </label>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* C2. Hồ sơ học vấn */}
              <SectionCard id="c2-docs" title="C2. Hồ sơ & Bằng khen" icon={FileImage} done={sectionStatus['c2-docs']} needUpdate={isSectionFlagged('c2-docs')} isOpen={expanded['c2-docs']} onToggle={toggleExpand}>
                <div className="space-y-4">
                  {/* Hồ sơ (Bằng cấp, Chứng chỉ, Thẻ sinh viên, Căn cước...) (<=3) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold text-slate-700">
                        Hồ sơ (Ví dụ: Bằng cấp, Chứng chỉ, Thẻ sinh viên, Căn cước...) <RequiredMark />{' '}
                        <span className="font-normal text-slate-400">({docs.degreeDocs.length}/3)</span>
                      </div>
                      {docs.degreeDocs.length < 3 && !isLockedByPending && (
                        <label className="px-3 py-1.5 bg-white hover:bg-indigo-50 border border-slate-200 rounded-lg text-xs font-semibold text-indigo-700 cursor-pointer inline-flex items-center gap-1 shrink-0">
                          <Upload size={12} /> {uploadingKey === 'degreeDocs' ? 'Đang tải...' : 'Thêm ảnh'}
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                              handleUploadMultiDocs('degreeDocs', e.target.files);
                              e.target.value = '';
                            }}
                          />
                        </label>
                      )}
                    </div>
                    {docs.degreeDocs.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
                        Chưa tải ảnh hồ sơ (Bằng cấp, Chứng chỉ, Thẻ sinh viên, Căn cước...)
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {docs.degreeDocs.map((u, idx) => (
                          <div key={idx} className="relative p-1.5 rounded-lg border border-slate-200 bg-slate-50">
                            <div onClick={() => setPreviewImage({ url: u, title: `Hồ sơ #${idx + 1}` })} className="h-28 bg-white rounded flex items-center justify-center overflow-hidden cursor-pointer">
                              <SecureImage src={u} alt={`Hồ sơ ${idx + 1}`} className="max-h-full max-w-full object-contain" />
                            </div>
                            {!isLockedByPending && (
                              <button type="button" onClick={() => handleRemoveMultiDoc('degreeDocs', idx)} className="absolute top-2.5 right-2.5 w-6 h-6 rounded bg-white border border-slate-200 text-rose-500 flex items-center justify-center cursor-pointer">
                                <X size={12} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Dạy học / bằng khen (<=6, không bắt buộc) */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold text-slate-700">
                        Dạy học / Bằng khen{' '}
                        <span className="font-normal text-slate-400">(Không bắt buộc • {docs.teachingDocs.length}/6)</span>
                      </div>
                      {docs.teachingDocs.length < 6 && !isLockedByPending && (
                        <label className="px-3 py-1.5 bg-white hover:bg-indigo-50 border border-slate-200 rounded-lg text-xs font-semibold text-indigo-700 cursor-pointer inline-flex items-center gap-1 shrink-0">
                          <Upload size={12} /> {uploadingKey === 'teachingDocs' ? 'Đang tải...' : 'Thêm ảnh'}
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                              handleUploadMultiDocs('teachingDocs', e.target.files);
                              e.target.value = '';
                            }}
                          />
                        </label>
                      )}
                    </div>
                    {docs.teachingDocs.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
                        Chưa tải ảnh dạy học / bằng khen (không bắt buộc)
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {docs.teachingDocs.map((u, idx) => (
                          <div key={idx} className="relative p-1.5 rounded-lg border border-slate-200 bg-slate-50">
                            <div onClick={() => setPreviewImage({ url: u, title: `Dạy học / bằng khen #${idx + 1}` })} className="h-28 bg-white rounded flex items-center justify-center overflow-hidden cursor-pointer">
                              <SecureImage src={u} alt={`Bằng khen ${idx + 1}`} className="max-h-full max-w-full object-contain" />
                            </div>
                            {!isLockedByPending && (
                              <button type="button" onClick={() => handleRemoveMultiDoc('teachingDocs', idx)} className="absolute top-2.5 right-2.5 w-6 h-6 rounded bg-white border border-slate-200 text-rose-500 flex items-center justify-center cursor-pointer">
                                <X size={12} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* D. Lịch sử thay đổi & duyệt hồ sơ */}
              <SectionCard
                id="c3-history"
                title={`Lịch sử thay đổi & duyệt hồ sơ (${changeRequests.length})`}
                icon={History}
                done={true}
                isOpen={expanded['c3-history']}
                onToggle={toggleExpand}
              >
                {changeRequests.length === 0 ? (
                  <div className="p-5 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                    Chưa có lịch sử phiên bản. Mọi thay đổi thông tin hồ sơ từ bây giờ (trước hoặc sau khi duyệt KYC) đều sẽ được tự động lưu vết tại đây để đối chiếu trước/sau.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {changeRequests.map((cr) => {
                      const isExpandedItem = Boolean(expandedChangeIds[cr.id]);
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
                      const createdText = formatDateTime(cr.createdAt);
                      const reviewedText = cr.reviewedAt ? formatDateTime(cr.reviewedAt) : null;
                      return (
                        <div key={cr.id} className="rounded-xl border border-slate-200 overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedChangeIds((prev) => ({ ...prev, [cr.id]: !prev[cr.id] }))
                            }
                            className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 hover:bg-slate-100/70 transition-colors text-left cursor-pointer"
                          >
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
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
                                {cr.status === 'APPLIED'
                                  ? `Cập nhật: ${createdText}`
                                  : reviewedText
                                    ? `Duyệt: ${reviewedText}`
                                    : `Gửi: ${createdText}`}
                              </span>
                              {isExpandedItem ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </div>
                          </button>

                          {isExpandedItem && (
                            <div className="p-4 border-t border-slate-100 space-y-3">
                              {cr.reviewNote && (
                                <div
                                  className={`px-3 py-2 rounded-lg text-xs border ${
                                    cr.status === 'REJECTED'
                                      ? isNeedUpdateRow
                                        ? 'bg-orange-50 border-orange-200 text-orange-800'
                                        : 'bg-rose-50 border-rose-200 text-rose-800'
                                      : cr.status === 'PENDING'
                                        ? 'bg-amber-50 border-amber-200 text-amber-800'
                                        : cr.status === 'APPLIED'
                                          ? isDraftBatch
                                            ? 'bg-slate-50 border-slate-200 text-slate-700'
                                            : 'bg-sky-50 border-sky-200 text-sky-800'
                                          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                  }`}
                                >
                                  <strong>
                                    {cr.status === 'APPLIED' || cr.status === 'PENDING'
                                      ? 'Trạng thái:'
                                      : 'Phản hồi từ Admin:'}
                                  </strong>{' '}
                                  {cr.reviewNote.replace(/^\[Yêu cầu bổ sung\]\s*/i, '')}
                                </div>
                              )}
                              {cr.changedFields.length === 0 ? (
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                                  {cr.status === 'PENDING'
                                    ? 'Hồ sơ đầy đủ đã được gửi sang hàng chờ Admin thẩm định KYC.'
                                    : cr.status === 'APPROVED'
                                      ? 'Mốc chốt hồ sơ KYC đã được Admin phê duyệt.'
                                      : 'Phiên bản gửi duyệt KYC đã được Admin xử lý.'}
                                </div>
                              ) : (
                                <TutorChangeDiff
                                  oldSnapshot={cr.oldSnapshot}
                                  newSnapshot={cr.newSnapshot}
                                  changedFields={cr.changedFields}
                                  onPreviewImage={(url, title) => setPreviewImage({ url, title })}
                                />
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </SectionCard>
            </div>
          </div>
        </div>
      )}

      {/* Modal xác nhận hủy bản nháp chưa gửi duyệt */}
      <ConfirmModal
        isOpen={discardDraftModalOpen}
        isDestructive
        title="Hủy bản nháp thay đổi?"
        confirmText={discardingDraft ? 'Đang hủy...' : 'Xác nhận hủy nháp'}
        message={
          openDraftReq
            ? `Bạn có chắc muốn hủy toàn bộ bản nháp v${openDraftReq.version} (${openDraftReq.changedFields.length} mục chưa gửi duyệt)? Hồ sơ sẽ khôi phục về phiên bản đã duyệt.`
            : ''
        }
        onConfirm={handleConfirmDiscardDraft}
        onCancel={() => !discardingDraft && setDiscardDraftModalOpen(false)}
      />

      {/* Modal xác nhận rút lại yêu cầu */}
      <ConfirmModal
        isOpen={withdrawModalOpen}
        onCancel={() => setWithdrawModalOpen(false)}
        onConfirm={handleConfirmWithdraw}
        isDestructive
        title="Rút lại yêu cầu chờ duyệt?"
        confirmText={withdrawing ? 'Đang xử lý...' : 'Xác nhận rút lại'}
        message={
          activePendingReq
            ? `Bạn có chắc muốn rút lại yêu cầu (v${activePendingReq.version}) về trạng thái bản nháp? Toàn bộ thay đổi vẫn được giữ nguyên để bạn sửa thêm rồi gửi duyệt lại.`
            : ''
        }
      />

      {/* Modal phóng to ảnh */}
      {previewImage &&
        createPortal(
          <div onClick={() => setPreviewImage(null)} className="fixed inset-0 z-[70] bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl max-w-3xl w-full p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="text-sm font-bold text-slate-800">{previewImage.title}</h4>
                <button type="button" onClick={() => setPreviewImage(null)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer">
                  <X size={18} />
                </button>
              </div>
              <div className="max-h-[75vh] flex items-center justify-center overflow-hidden bg-slate-50 rounded-xl p-2">
                {previewImage.url.startsWith('data:') ? (
                  <img src={previewImage.url} alt={previewImage.title} className="max-h-[70vh] object-contain" />
                ) : (
                  <SecureImage src={previewImage.url} alt={previewImage.title} className="max-h-[70vh] object-contain" />
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </PageTemplate>
  );
}
