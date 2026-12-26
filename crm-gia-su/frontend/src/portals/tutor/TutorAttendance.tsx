import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import {
  Loader,
  CheckCircle2,
  Calendar,
  Plus,
  RefreshCw,
  AlertTriangle,
  Clock,
  X,
  BookOpen,
  MessageSquare,
  ShieldAlert,
  Star,
  Search,
  ChevronDown,
  Check,
  ArrowLeft,
  Phone,
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
import { formatDate, formatDateWithWeekday, formatDateTime, toLocalDateKey } from '../../utils/date';
import DateInput from '../../components/DateInput';

const DAY_LABELS: Record<number, string> = {
  0: 'Chủ Nhật',
  2: 'Thứ 2',
  3: 'Thứ 3',
  4: 'Thứ 4',
  5: 'Thứ 5',
  6: 'Thứ 6',
  7: 'Thứ 7',
  8: 'Chủ Nhật',
};

export default function TutorAttendance({ forcedView }: { forcedView?: 'WEEKLY' | 'LEAVES' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get('tab');
  const resolveView = (qt: string | null): 'WEEKLY' | 'LEAVES' | 'MONTHLY' => {
    if (forcedView === 'LEAVES') return 'LEAVES';
    if (qt === 'LEAVES' || qt === 'MONTHLY') return qt;
    return forcedView || 'WEEKLY';
  };
  const initialTab = resolveView(queryTab);
  const [classes, setClasses] = useState<any[]>([]);
  const [allSessions, setAllSessions] = useState<any[]>([]);
  const [selectedClassFilter, setSelectedClassFilterState] = useState<string>(
    () => searchParams.get('classId') || 'ALL',
  );
  const [classDropdownOpen, setClassDropdownOpen] = useState(false);
  const [classSearchQuery, setClassSearchQuery] = useState('');
  const classDropdownRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (classDropdownRef.current && !classDropdownRef.current.contains(e.target as Node)) {
        setClassDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setClassDropdownOpen(false);
    };
    if (classDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [classDropdownOpen]);

  const selectedClassObj = useMemo(
    () => classes.find((c) => c.id === selectedClassFilter) || null,
    [classes, selectedClassFilter],
  );

  const filteredDropdownClasses = useMemo(() => {
    const q = classSearchQuery.trim().toLowerCase();
    if (!q) return classes;
    return classes.filter((cls) => {
      const subject = (cls.tutorRequest?.subject || '').toLowerCase();
      const student = (cls.student?.fullName || '').toLowerCase();
      const grade = (cls.student?.grade || cls.tutorRequest?.grade || '').toLowerCase();
      return subject.includes(q) || student.includes(q) || grade.includes(q);
    });
  }, [classes, classSearchQuery]);

  const [viewMode, setViewModeState] = useState<'WEEKLY' | 'LEAVES' | 'MONTHLY'>(initialTab);

  const setViewMode = (mode: 'WEEKLY' | 'LEAVES' | 'MONTHLY') => {
    setViewModeState(mode);
    const next = new URLSearchParams(searchParams);
    if (mode !== 'WEEKLY') next.set('tab', mode);
    else next.delete('tab');
    setSearchParams(next, { replace: true });
  };

  const setSelectedClassFilter = (classId: string) => {
    setSelectedClassFilterState(classId);
    const next = new URLSearchParams(searchParams);
    if (classId && classId !== 'ALL') next.set('classId', classId);
    else next.delete('classId');
    setSearchParams(next, { replace: true });
  };

  const navigate = useNavigate();

  useEffect(() => {
    if (queryTab === 'LEAVES' && !forcedView) {
      navigate('/tutor/leaves', { replace: true });
      return;
    }
    setViewModeState(resolveView(queryTab));
  }, [queryTab, forcedView, navigate]);
  const [leaveFilter, setLeaveFilter] = useState<'ALL' | 'PENDING' | 'TUTOR' | 'STUDENT' | 'APPROVED'>('ALL');
  const [approvingLeaveId, setApprovingLeaveId] = useState<string | null>(null);
  const [detailSessionId, setDetailSessionId] = useState<string | null>(null);
  const detailSession = useMemo(
    () => (detailSessionId ? allSessions.find((s) => s.id === detailSessionId) || null : null),
    [detailSessionId, allSessions],
  );
  const [weekAnchorDate, setWeekAnchorDate] = useState<Date>(() => new Date());
  const [selectedMonthYear, setSelectedMonthYear] = useState<{ month: number; year: number }>(() => {
    const now = new Date();
    return { month: now.getMonth() + 1, year: now.getFullYear() };
  });
  const [sessionTab, setSessionTab] = useState<'ALL' | 'SCHEDULED' | 'ATTENDED' | 'CONFIRMED'>('ALL');

  // Đơn nghỉ phép để hiển thị trạng thái chờ duyệt
  const [tutorLeaves, setTutorLeaves] = useState<any[]>([]);
  const [studentLeaves, setStudentLeaves] = useState<any[]>([]);

  // Modal Điểm danh nhanh từ ca có sẵn HOẶC tạo mới ngoài lịch
  const [attendModal, setAttendModal] = useState<{
    isOpen: boolean;
    session: any | null;
    classObj: any | null;
    classId: string;
    dateIso: string;
    startHM: string;
    endHM: string;
    notes: string;
  }>({
    isOpen: false,
    session: null,
    classObj: null,
    classId: '',
    dateIso: toLocalDateKey(new Date()),
    startHM: '19:30',
    endHM: '21:00',
    notes: '',
  });
  const [attendSubmitting, setAttendSubmitting] = useState(false);

  // Modal Báo dời lịch dạy (UC-TUT-12)
  const [leaveModal, setLeaveModal] = useState<{
    isOpen: boolean;
    sessionId: string;
    session: any | null;
    reason: string;
    withMakeup: boolean;
    rescheduleDate: string;
    rescheduleTime: string;
  }>({
    isOpen: false,
    sessionId: '',
    session: null,
    reason: '',
    withMakeup: true,
    rescheduleDate: '',
    rescheduleTime: '19:30',
  });
  const [submittingLeave, setSubmittingLeave] = useState(false);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [clsRes, leavesRes] = await Promise.allSettled([
        api.get('/api/v1/crm/tutor/classes'),
        api.get('/api/v1/leaves'),
      ]);

      const clsList = clsRes.status === 'fulfilled' ? clsRes.value.data || [] : [];
      // Ưu tiên hiển thị các lớp đang giảng dạy chính thức hoặc dạy thử
      const activeClasses = clsList.filter((c: any) => c.status === 'TEACHING' || c.status === 'TRIAL');
      setClasses(activeClasses);

      if (leavesRes.status === 'fulfilled' && leavesRes.value.data) {
        setTutorLeaves(leavesRes.value.data.tutorLeaves || []);
        setStudentLeaves(leavesRes.value.data.studentLeaves || []);
      }

      if (activeClasses.length > 0) {
        const sessResults = await Promise.allSettled(
          activeClasses.map((c: any) => api.get(`/api/v1/sessions?classId=${c.id}`))
        );
        const merged: any[] = [];
        sessResults.forEach((r, idx) => {
          if (r.status === 'fulfilled' && Array.isArray(r.value.data)) {
            r.value.data.forEach((s: any) => {
              merged.push({ ...s, classInfo: activeClasses[idx] });
            });
          }
        });
        setAllSessions(merged);

        // Tự động nhảy tới tuần đầu tiên có buổi học nếu tuần hiện tại trống
        if (merged.length > 0) {
          const weekDays = getWeekDays(new Date());
          const startKey = toLocalDateKey(weekDays[0]);
          const endKey = toLocalDateKey(weekDays[6]);
          const hasInThisWeek = merged.some((s) => {
            const raw = s.scheduledTime || s.sessionDate;
            if (!raw) return false;
            const k = toLocalDateKey(raw);
            return k >= startKey && k <= endKey;
          });
          if (!hasInThisWeek) {
            const firstRaw = merged[0]?.scheduledTime || merged[0]?.sessionDate;
            if (firstRaw) setWeekAnchorDate(new Date(firstRaw));
          }
        }
      } else {
        setAllSessions([]);
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu lịch dạy', err);
      toast.error('Không thể tải dữ liệu lịch dạy');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const getWeekDays = (anchor: Date) => {
    const d = new Date(anchor);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const item = new Date(d);
      item.setDate(d.getDate() + i);
      return item;
    });
  };

  const getShiftFromTime = (slotStart?: string): 'MORNING' | 'AFTERNOON' | 'EVENING' => {
    const hour = parseInt((slotStart || '19:00').split(':')[0], 10);
    if (hour < 12) return 'MORNING';
    if (hour < 18) return 'AFTERNOON';
    return 'EVENING';
  };

  const formatSessionTimeSlot = (session: any, classObj?: any): string => {
    const cls = classObj || session?.classInfo;
    const raw = session?.scheduledTime || session?.actualStart || session?.sessionDate;
    const d = raw ? new Date(raw) : null;

    if (session?.actualStart && session?.actualEnd) {
      const sD = new Date(session.actualStart);
      const eD = new Date(session.actualEnd);
      const dur = Math.round((eD.getTime() - sD.getTime()) / 60000);
      const sStr = `${String(sD.getHours()).padStart(2, '0')}:${String(sD.getMinutes()).padStart(2, '0')}`;
      const eStr = `${String(eD.getHours()).padStart(2, '0')}:${String(eD.getMinutes()).padStart(2, '0')}`;
      return `${sStr} – ${eStr} (${dur > 0 ? dur : 90} phút)`;
    }

    if (d && !isNaN(d.getTime()) && cls?.classSchedules?.length > 0) {
      const dayOfWeek = d.getDay();
      const matchedSch = cls.classSchedules.find((cs: any) => {
        if (cs.dayOfWeek === 8 || cs.dayOfWeek === 0) return dayOfWeek === 0;
        return cs.dayOfWeek === dayOfWeek + 1;
      });
      if (matchedSch?.slotStart && matchedSch?.slotEnd) {
        const [sh, sm] = matchedSch.slotStart.split(':').map(Number);
        const [eh, em] = matchedSch.slotEnd.split(':').map(Number);
        const dur = eh * 60 + em - (sh * 60 + sm);
        return `${matchedSch.slotStart} – ${matchedSch.slotEnd} (${dur > 0 ? dur : 90} phút)`;
      }
    }

    if (d && !isNaN(d.getTime())) {
      const startH = String(d.getHours()).padStart(2, '0');
      const startM = String(d.getMinutes()).padStart(2, '0');
      const endObj = new Date(d.getTime() + 90 * 60 * 1000);
      const endH = String(endObj.getHours()).padStart(2, '0');
      const endM = String(endObj.getMinutes()).padStart(2, '0');
      return `${startH}:${startM} – ${endH}:${endM} (90 phút)`;
    }

    return '19:30 – 21:00 (90 phút)';
  };

  const getSessionPendingLeave = (sessionId: string) => {
    const tLeave = tutorLeaves.find((l) => l.sessionId === sessionId && l.status === 'PENDING');
    if (tLeave) return { type: 'TUTOR_PENDING', leave: tLeave };
    const sLeave = studentLeaves.find((l) => l.sessionId === sessionId && l.status === 'PENDING');
    if (sLeave) return { type: 'STUDENT_PENDING', leave: sLeave };
    return null;
  };

  // Chỉ cho phép điểm danh khi đã đến trước giờ bắt đầu tối đa 30 phút (khớp backend)
  const getAttendanceWindow = (session: any): { canAttend: boolean; reason: string } => {
    const raw = session?.scheduledTime || session?.sessionDate;
    if (!raw) return { canAttend: true, reason: '' };
    const startMs = new Date(raw).getTime();
    if (isNaN(startMs)) return { canAttend: true, reason: '' };
    const openAtMs = startMs - 30 * 60 * 1000;
    if (Date.now() < openAtMs) {
      const openDate = new Date(openAtMs);
      const hh = String(openDate.getHours()).padStart(2, '0');
      const mm = String(openDate.getMinutes()).padStart(2, '0');
      const dd = String(openDate.getDate()).padStart(2, '0');
      const mo = String(openDate.getMonth() + 1).padStart(2, '0');
      return { canAttend: false, reason: `Chưa đến giờ học — mở điểm danh từ ${hh}:${mm} ngày ${dd}/${mo}` };
    }
    return { canAttend: true, reason: '' };
  };

  const openQuickAttendModal = (session: any | null, classObj: any | null) => {
    if (session) {
      const win = getAttendanceWindow(session);
      if (!win.canAttend) {
        toast.error(win.reason);
        return;
      }
    }
    const cls = classObj || session?.classInfo || classes[0];
    if (!cls) return;
    const raw = session?.scheduledTime || session?.sessionDate;
    const d = raw ? new Date(raw) : new Date();
    const dateIso = toLocalDateKey(d);
    const startHM = session
      ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      : '19:30';
    const endD = new Date(d.getTime() + 90 * 60 * 1000);
    const endHM = session
      ? `${String(endD.getHours()).padStart(2, '0')}:${String(endD.getMinutes()).padStart(2, '0')}`
      : '21:00';

    setAttendModal({
      isOpen: true,
      session,
      classObj: cls,
      classId: cls.id,
      dateIso,
      startHM,
      endHM,
      notes: session?.tutorNotes || '',
    });
  };

  const handleAttendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attendModal.classId || !attendModal.dateIso || !attendModal.startHM || !attendModal.endHM) {
      toast.error('Vui lòng chọn đầy đủ lớp, ngày và khung giờ dạy');
      return;
    }
    const start = new Date(`${attendModal.dateIso}T${attendModal.startHM}:00`);
    const end = new Date(`${attendModal.dateIso}T${attendModal.endHM}:00`);
    if (end <= start) {
      toast.error('Giờ kết thúc phải lớn hơn giờ bắt đầu');
      return;
    }

    setAttendSubmitting(true);
    try {
      const res = await api.post('/api/v1/sessions/attendance', {
        sessionId: attendModal.session?.id || undefined,
        classId: attendModal.classId,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        description: attendModal.notes.trim() || undefined,
      });
      toast.success(res.data?.message || 'Điểm danh buổi dạy thành công! Chờ phụ huynh xác nhận.');
      setAttendModal((prev) => ({ ...prev, isOpen: false }));
      await fetchAllData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể ghi nhận điểm danh');
    } finally {
      setAttendSubmitting(false);
    }
  };

  const filteredSourceSessions = useMemo(() => {
    if (selectedClassFilter === 'ALL') return allSessions;
    return allSessions.filter((s) => s.classId === selectedClassFilter || s.classInfo?.id === selectedClassFilter);
  }, [allSessions, selectedClassFilter]);

  const availableSessionsForLeave = useMemo(() => {
    const nowMs = Date.now();
    return filteredSourceSessions
      .filter(
        (s) =>
          s.status === 'SCHEDULED' &&
          new Date(s.scheduledTime || s.sessionDate || 0).getTime() > nowMs &&
          !getSessionPendingLeave(s.id),
      )
      .sort(
        (a, b) =>
          new Date(a.scheduledTime || a.sessionDate || 0).getTime() -
          new Date(b.scheduledTime || b.sessionDate || 0).getTime(),
      );
  }, [filteredSourceSessions, tutorLeaves, studentLeaves]);

  const mergedLeaves = useMemo(() => {
    const classById = new Map(classes.map((c) => [c.id, c]));
    return [
      ...tutorLeaves.map((l) => ({
        ...l,
        senderType: 'TUTOR' as const,
        rescheduleTime: l.rescheduleSuggested,
        classInfo: l.session?.classId ? classById.get(l.session.classId) : null,
      })),
      ...studentLeaves.map((l) => ({
        ...l,
        senderType: 'STUDENT' as const,
        rescheduleTime: l.rescheduledTo,
        classInfo: l.session?.classId ? classById.get(l.session.classId) : null,
      })),
    ]
      .filter((l) => {
        if (selectedClassFilter === 'ALL') return true;
        return l.session?.classId === selectedClassFilter;
      })
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }, [tutorLeaves, studentLeaves, classes, selectedClassFilter]);

  const pendingLeavesCount = useMemo(
    () => mergedLeaves.filter((l) => l.status === 'PENDING').length,
    [mergedLeaves],
  );

  const handleOpenLeaveModal = (ses: any | null = null) => {
    const chosen = ses || availableSessionsForLeave[0] || null;
    const raw = chosen?.scheduledTime || chosen?.sessionDate;
    const baseDate = raw ? new Date(raw) : new Date();
    const suggested = new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000);
    setLeaveModal({
      isOpen: true,
      sessionId: chosen?.id || '',
      session: chosen,
      reason: '',
      withMakeup: true,
      rescheduleDate: toLocalDateKey(suggested),
      rescheduleTime: '19:30',
    });
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetSession =
      leaveModal.session || allSessions.find((s) => s.id === leaveModal.sessionId);
    if (!targetSession || !leaveModal.reason.trim()) {
      toast.error('Vui lòng chọn buổi học và nhập lý do xin nghỉ');
      return;
    }
    if (new Date(targetSession.scheduledTime || targetSession.sessionDate || 0).getTime() <= Date.now()) {
      toast.error('Không thể xin nghỉ cho buổi học đã qua hoặc đang diễn ra');
      return;
    }
    if (leaveModal.withMakeup && !leaveModal.rescheduleDate) {
      toast.error('Vui lòng chọn ngày đề xuất dạy bù hoặc chuyển sang "Nghỉ không dạy bù"');
      return;
    }
    if (leaveModal.withMakeup) {
      const proposedDt = new Date(`${leaveModal.rescheduleDate}T${leaveModal.rescheduleTime}:00`);
      if (isNaN(proposedDt.getTime()) || proposedDt.getTime() <= Date.now()) {
        toast.error('Ngày giờ đề xuất dạy bù phải nằm ở tương lai');
        return;
      }
    }
    setSubmittingLeave(true);
    try {
      const rescheduleSuggested = leaveModal.withMakeup
        ? new Date(`${leaveModal.rescheduleDate}T${leaveModal.rescheduleTime}:00`).toISOString()
        : undefined;
      await api.post('/api/v1/leaves/tutor', {
        sessionId: targetSession.id,
        reason: leaveModal.reason.trim(),
        ...(rescheduleSuggested ? { rescheduleSuggested } : {}),
      });
      toast.success(
        leaveModal.withMakeup
          ? 'Đã gửi đơn báo dời lịch tới Phụ huynh!'
          : 'Đã gửi đơn báo nghỉ (không dạy bù) tới Phụ huynh!',
      );
      setLeaveModal({
        isOpen: false,
        sessionId: '',
        session: null,
        reason: '',
        withMakeup: true,
        rescheduleDate: '',
        rescheduleTime: '19:30',
      });
      await fetchAllData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi đơn báo dời lịch thất bại');
    } finally {
      setSubmittingLeave(false);
    }
  };

  const handleApproveStudentLeave = async (leaveId: string) => {
    setApprovingLeaveId(leaveId);
    try {
      const res = await api.post(`/api/v1/leaves/student/${leaveId}/approve`);
      toast.success(res.data?.message || 'Đã phê duyệt đơn nghỉ học và tự động tạo buổi dạy bù!');
      await fetchAllData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Phê duyệt đơn dời lịch thất bại');
    } finally {
      setApprovingLeaveId(null);
    }
  };

  const handleRejectStudentLeave = async (leaveId: string) => {
    setApprovingLeaveId(leaveId);
    try {
      const res = await api.post(`/api/v1/leaves/student/${leaveId}/reject`);
      toast.success(res.data?.message || 'Đã từ chối đơn xin nghỉ học.');
      await fetchAllData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Từ chối đơn xin nghỉ thất bại');
    } finally {
      setApprovingLeaveId(null);
    }
  };

  return (
    <PageTemplate
      title={viewMode === 'LEAVES' ? 'Quản Lý Dời Lịch' : 'Lịch Dạy & Điểm Danh'}
      subtitle={
        viewMode === 'LEAVES'
          ? 'Gửi đơn báo dời lịch dạy và phê duyệt yêu cầu xin nghỉ / học bù từ phụ huynh'
          : 'Xem thời khóa biểu tuần, điểm danh buổi học và báo dời lịch'
      }
      badge="Quản lý giảng dạy"
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 py-16 text-slate-400 text-xs flex flex-col items-center gap-3">
            <Loader size={24} className="animate-spin text-indigo-600" />
            <span>Đang tải thời khóa biểu giảng dạy...</span>
          </div>
        ) : detailSession ? (() => {
          const detailClass =
            detailSession.classInfo || classes.find((c: any) => c.id === detailSession.classId);
          const schedDate = new Date(
            detailSession.scheduledTime || detailSession.actualStart || detailSession.sessionDate,
          );
          const isConfirmed = detailSession.status === 'CONFIRMED';
          const isAttended = detailSession.status === 'ATTENDED';
          const isScheduled = detailSession.status === 'SCHEDULED';
          const isDisputed = detailSession.status === 'DISPUTED';
          const pendingLeave = getSessionPendingLeave(detailSession.id);
          const isMakeup =
            detailSession.status === 'MAKEUP' ||
            detailSession.isMakeup ||
            Boolean(detailSession.tutorNotes?.includes('Dạy bù') || detailSession.lessonSummary?.includes('Dạy bù'));
          const isCancelled =
            detailSession.status === 'CANCELLED_BY_TUTOR' ||
            detailSession.status === 'CANCELLED_BY_STUDENT' ||
            detailSession.status === 'CANCELLED';

          const statusBadge = pendingLeave?.type === 'TUTOR_PENDING' ? (
            <span className="px-3 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <Clock size={14} /> Chờ phụ huynh duyệt dời lịch
            </span>
          ) : pendingLeave?.type === 'STUDENT_PENDING' ? (
            <span className="px-3 py-1 bg-purple-100 text-purple-800 border border-purple-300 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <AlertTriangle size={14} /> Học sinh xin nghỉ (Chờ bạn duyệt)
            </span>
          ) : isMakeup ? (
            <span className="px-3 py-1 bg-purple-100 text-purple-800 border border-purple-200 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              Buổi dạy bù
            </span>
          ) : isConfirmed ? (
            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} /> PH đã xác nhận
            </span>
          ) : isAttended ? (
            <span className="px-3 py-1 bg-amber-100 text-amber-800 border border-amber-200 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <Clock size={14} /> Đã điểm danh (Chờ PH xác nhận)
            </span>
          ) : isCancelled ? (
            <span className="px-3 py-1 bg-rose-100 text-rose-800 border border-rose-200 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <AlertTriangle size={14} /> {detailSession.status === 'CANCELLED_BY_TUTOR' ? 'Gia sư báo nghỉ' : 'Gia đình báo nghỉ'}
            </span>
          ) : isDisputed ? (
            <span className="px-3 py-1 bg-rose-100 text-rose-800 border border-rose-200 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <ShieldAlert size={14} /> Đang khiếu nại
            </span>
          ) : (
            <span className="px-3 py-1 bg-sky-100 text-sky-800 border border-sky-200 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <Calendar size={14} /> Lịch sắp tới
            </span>
          );

          const feeNumber =
            detailClass?.tutorWageRate ||
            detailClass?.hourlyRate ||
            detailClass?.tutorRequest?.budgetPerSession ||
            200000;
          const parentPhone = detailClass?.parent?.user?.phone || detailClass?.parent?.phone;
          const win = isScheduled ? getAttendanceWindow(detailSession) : null;
          const canRequestLeave =
            isScheduled &&
            !pendingLeave &&
            schedDate.getTime() > Date.now();

          return (
            <div className="space-y-5">
              {/* Banner đơn xin nghỉ / dời lịch nếu có */}
              {pendingLeave?.type === 'TUTOR_PENDING' && (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-900 shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <Clock size={18} className="text-amber-600 shrink-0" />
                    <div>
                      <strong className="block text-sm">Đơn báo dời lịch của bạn đang chờ phụ huynh phản hồi</strong>
                      <span className="text-slate-600">
                        Lý do: <em>"{pendingLeave.leave?.reason}"</em>.
                        Lịch dạy bù đề xuất:{' '}
                        <strong className="text-amber-800">
                          {pendingLeave.leave?.rescheduleSuggested
                            ? formatDateTime(pendingLeave.leave.rescheduleSuggested)
                            : 'Nghỉ không dạy bù'}
                        </strong>
                      </span>
                    </div>
                  </div>
                  <Link
                    to="/tutor/leaves"
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shrink-0 transition-all inline-flex items-center gap-1"
                  >
                    Xem đơn nghỉ &rarr;
                  </Link>
                </div>
              )}

              {pendingLeave?.type === 'STUDENT_PENDING' && (
                <div className="bg-purple-50 border border-purple-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-purple-900 shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle size={18} className="text-purple-600 shrink-0" />
                    <div>
                      <strong className="block text-sm">Phụ huynh xin phép cho học sinh nghỉ ca học này</strong>
                      <span className="text-slate-600">
                        Lý do: <em>"{pendingLeave.leave?.reason}"</em>.
                        Lịch học bù phụ huynh đề xuất:{' '}
                        <strong className="text-purple-800">
                          {pendingLeave.leave?.rescheduledTo
                            ? formatDateTime(pendingLeave.leave.rescheduledTo)
                            : 'Nghỉ không học bù'}
                        </strong>
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={approvingLeaveId === pendingLeave.leave?.id}
                      onClick={() => handleRejectStudentLeave(pendingLeave.leave.id)}
                      className="px-3 py-1.5 bg-white border border-rose-300 hover:bg-rose-50 text-rose-700 font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50"
                    >
                      Từ chối
                    </button>
                    <button
                      type="button"
                      disabled={approvingLeaveId === pendingLeave.leave?.id}
                      onClick={() => handleApproveStudentLeave(pendingLeave.leave.id)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Check size={13} />
                      {approvingLeaveId === pendingLeave.leave?.id ? 'Đang duyệt...' : 'Đồng ý lịch bù'}
                    </button>
                  </div>
                </div>
              )}

              {/* Thanh điều hướng quay lại & Tiêu đề buổi dạy */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setDetailSessionId(null)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                  >
                    <ArrowLeft size={15} /> Quay lại Thời khóa biểu tuần
                  </button>
                  <div>
                    <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {detailClass?.tutorRequest?.subject || 'Lớp học'} • Bé {detailClass?.student?.fullName || 'Học sinh'}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                      Chi Tiết Ca Dạy
                    </h3>
                  </div>
                </div>
                <div>{statusBadge}</div>
              </div>

              {/* Card Thông tin ca học */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 space-y-4">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Clock size={16} className="text-indigo-600" /> Thông tin ca học
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 text-[11px] block font-medium">Thời gian dạy</span>
                    <strong className="text-slate-800 text-sm block">
                      {formatDateWithWeekday(schedDate)}
                    </strong>
                    <span className="text-indigo-700 font-bold block text-sm">
                      {formatSessionTimeSlot(detailSession, detailClass)}
                    </span>
                    <span className="text-slate-500 text-[10px] block font-medium">
                      Thời lượng cố định: 90 phút (1 ca)
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 text-[11px] block font-medium">Học sinh & Khối lớp</span>
                    <strong className="text-slate-800 text-sm block">
                      {detailClass?.student?.fullName || 'Học sinh'}
                    </strong>
                    <span className="text-slate-500 font-medium block">
                      Khối {detailClass?.student?.grade || detailClass?.tutorRequest?.grade || 'Lớp học'}
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 text-[11px] block font-medium">Phụ huynh liên hệ</span>
                    <strong className="text-indigo-700 text-sm block truncate">
                      {detailClass?.parent?.fullName || 'Phụ huynh'}
                    </strong>
                    {parentPhone && (
                      <a
                        href={`tel:${parentPhone}`}
                        className="text-[11px] text-slate-600 hover:text-indigo-600 inline-flex items-center gap-1 font-semibold"
                      >
                        <Phone size={11} /> {parentPhone}
                      </a>
                    )}
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 text-[11px] block font-medium">Thù lao ca này</span>
                    <strong className="text-emerald-700 text-sm block">
                      {Number(feeNumber).toLocaleString('vi-VN')} đ/buổi
                    </strong>
                    <span className="text-slate-400 text-[10px] block">
                      Phụ huynh thanh toán trực tiếp cuối tháng
                    </span>
                  </div>
                </div>

                {/* Nhật ký bài giảng & Ghi chú của gia sư */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <MessageSquare size={14} className="text-indigo-600" />
                    <span>Nhật ký bài học &amp; Nhận xét của gia sư:</span>
                  </div>
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed min-h-[60px]">
                    {detailSession.tutorNotes || detailSession.lessonSummary ? (
                      <p className="whitespace-pre-line">
                        {detailSession.tutorNotes || detailSession.lessonSummary}
                      </p>
                    ) : isScheduled ? (
                      <p className="text-slate-400 italic">
                        Buổi dạy chưa diễn ra. Khi tới giờ học, bạn bấm &ldquo;Điểm danh&rdquo; để ghi nhận nội dung bài giảng và nhận xét học sinh.
                      </p>
                    ) : (
                      <p className="text-slate-400 italic">
                        Chưa có ghi chép nội dung bài học cho ca này.
                      </p>
                    )}
                  </div>
                </div>

                {/* Đánh giá của phụ huynh nếu ca đã hoàn thành */}
                {isConfirmed && (detailSession.parentRating || detailSession.parentFeedback) && (
                  <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
                    <div className="font-bold flex items-center gap-1">
                      <Star size={13} className="fill-amber-400 text-amber-400" />
                      <span>
                        Đánh giá của phụ huynh: {'★'.repeat(detailSession.parentRating || 5)} ({detailSession.parentRating || 5}/5 sao)
                      </span>
                    </div>
                    {detailSession.parentFeedback && (
                      <p className="text-emerald-800">{detailSession.parentFeedback}</p>
                    )}
                  </div>
                )}

                {/* Khiếu nại nếu có */}
                {isDisputed && detailSession.disputeReason && (
                  <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-800">
                    <strong>Lý do phụ huynh khiếu nại:</strong> {detailSession.disputeReason}
                  </div>
                )}

                {/* Thanh thao tác của Gia sư cho ca học này */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="text-xs text-slate-500">
                    {isScheduled && !pendingLeave && 'Cần dời lịch hoặc có việc bận? Bạn nên gửi đơn báo nghỉ trước ca dạy tối thiểu 24 tiếng.'}
                    {isAttended && 'Bạn đã điểm danh buổi dạy này. Đang chờ phụ huynh xác nhận hoàn thành.'}
                    {isConfirmed && '✓ Ca dạy đã được phụ huynh xác nhận và tính vào đối soát thu nhập tháng.'}
                    {isCancelled && 'Buổi dạy này đã được hủy / dời lịch theo thỏa thuận.'}
                    {isDisputed && 'Buổi dạy đang có khiếu nại từ phụ huynh và chờ Admin kiểm tra.'}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {isScheduled && !pendingLeave && win && (
                      <button
                        type="button"
                        disabled={!win.canAttend}
                        title={win.reason || 'Điểm danh buổi học'}
                        onClick={() => openQuickAttendModal(detailSession, detailClass)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
                          win.canAttend
                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-xs'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <CheckCircle2 size={14} />
                        {win.canAttend ? 'Điểm danh buổi dạy' : 'Chưa tới giờ điểm danh'}
                      </button>
                    )}
                    {canRequestLeave && (
                      <button
                        type="button"
                        onClick={() => handleOpenLeaveModal(detailSession)}
                        className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-bold rounded-xl cursor-pointer shadow-xs inline-flex items-center gap-1.5"
                      >
                        <Calendar size={14} /> Báo nghỉ &amp; Dời lịch ca này
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })() : classes.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-12 text-center space-y-3">
            <BookOpen size={42} className="mx-auto text-slate-300" />
            <h4 className="text-sm font-bold text-slate-800">Bạn chưa có lớp học nào đang giảng dạy</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Hãy vào Sàn nhận lớp để ứng tuyển các lớp phù hợp hoặc kiểm tra lớp đang chờ nộp cọc.
            </p>
            <div className="pt-2">
              <Link
                to="/tutor/jobs"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm inline-flex items-center gap-1.5"
              >
                Vào Sàn nhận lớp &rarr;
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* THANH ĐIỀU KHIỂN: TIÊU ĐỀ + LỌC LỚP + HÀNH ĐỘNG */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 sm:p-5 space-y-4">
              <div className="pb-3 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-800">
                  {viewMode === 'LEAVES' ? 'Quản Lý Đơn Báo Dời Lịch' : 'Lịch Dạy & Điểm Danh Theo Tuần'}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {viewMode === 'LEAVES'
                    ? 'Gửi đơn báo dời lịch dạy và phê duyệt yêu cầu xin nghỉ / học bù từ phụ huynh'
                    : 'Xem thời khóa biểu tuần, điểm danh buổi học và báo dời lịch'}
                </p>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative w-full lg:w-72 shrink-0" ref={classDropdownRef}>
                <button
                  type="button"
                  onClick={() => setClassDropdownOpen((prev) => !prev)}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    classDropdownOpen
                      ? 'bg-indigo-50/70 border-indigo-400 text-indigo-700 ring-2 ring-indigo-100'
                      : selectedClassFilter !== 'ALL'
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate flex items-center gap-1.5 min-w-0">
                    <BookOpen size={13} className="shrink-0 opacity-85" />
                    <span className="truncate">
                      {selectedClassObj
                        ? `${selectedClassObj.tutorRequest?.subject || 'Lớp'} • ${selectedClassObj.student?.fullName || 'HS'}`
                        : `Tất cả lớp (${classes.length})`}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {selectedClassFilter !== 'ALL' && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedClassFilter('ALL');
                          setClassSearchQuery('');
                          setClassDropdownOpen(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.stopPropagation();
                            setSelectedClassFilter('ALL');
                            setClassSearchQuery('');
                            setClassDropdownOpen(false);
                          }
                        }}
                        title="Bỏ lọc lớp"
                        className="p-0.5 rounded-full hover:bg-white/25 transition-colors"
                      >
                        <X size={12} />
                      </span>
                    )}
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-150 ${classDropdownOpen ? 'rotate-180' : ''}`}
                    />
                  </span>
                </button>

                {classDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-30 overflow-hidden">
                    {/* Ô tìm kiếm nhanh khi có nhiều học sinh/lớp */}
                    <div className="p-2 border-b border-slate-100 bg-slate-50/70">
                      <div className="relative">
                        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          autoFocus
                          value={classSearchQuery}
                          onChange={(e) => setClassSearchQuery(e.target.value)}
                          placeholder="Tìm học sinh, môn học, khối..."
                          className="w-full pl-8 pr-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    {/* Danh sách cuộn gọn */}
                    <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedClassFilter('ALL');
                          setClassSearchQuery('');
                          setClassDropdownOpen(false);
                        }}
                        className={`w-full px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${
                          selectedClassFilter === 'ALL'
                            ? 'bg-indigo-50 text-indigo-700 font-bold'
                            : 'text-slate-700 hover:bg-slate-50 font-semibold'
                        }`}
                      >
                        <span>Tất cả lớp ({classes.length})</span>
                        {selectedClassFilter === 'ALL' && <Check size={13} className="shrink-0 text-indigo-600" />}
                      </button>

                      {filteredDropdownClasses.length === 0 ? (
                        <div className="px-3 py-5 text-center text-[11px] text-slate-400">
                          Không tìm thấy lớp phù hợp
                        </div>
                      ) : (
                        filteredDropdownClasses.map((cls) => {
                          const isActive = selectedClassFilter === cls.id;
                          const rawGrade = cls.student?.grade || cls.tutorRequest?.grade || '';
                          const gradeLabel = rawGrade
                            ? String(rawGrade).toLowerCase().startsWith('lớp')
                              ? rawGrade
                              : `Lớp ${rawGrade}`
                            : '';
                          return (
                            <button
                              key={cls.id}
                              type="button"
                              onClick={() => {
                                setSelectedClassFilter(cls.id);
                                setClassSearchQuery('');
                                setClassDropdownOpen(false);
                              }}
                              className={`w-full px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${
                                isActive
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className={`truncate ${isActive ? 'font-bold' : 'font-semibold'}`}>
                                  {cls.student?.fullName || 'Học sinh'}
                                </p>
                                <p className="text-[11px] text-slate-400 truncate">
                                  {cls.tutorRequest?.subject || 'Lớp'}
                                  {gradeLabel ? ` • ${gradeLabel}` : ''}
                                </p>
                              </div>
                              {isActive && <Check size={13} className="shrink-0 text-indigo-600" />}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenLeaveModal(null)}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Clock size={14} /> Báo dời lịch
                </button>
              </div>
              </div>
            </div>

            {/* NỘI DUNG CHÍNH */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 sm:p-6 space-y-4">
              {viewMode === 'WEEKLY' && (() => {
                const weekDays = getWeekDays(weekAnchorDate);
                const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
                const shifts: Array<{ key: 'MORNING' | 'AFTERNOON' | 'EVENING'; label: string }> = [
                  { key: 'MORNING', label: 'Sáng' },
                  { key: 'AFTERNOON', label: 'Chiều' },
                  { key: 'EVENING', label: 'Tối' },
                ];

                return (
                  <div className="space-y-4">
                    {/* Điều hướng tuần */}
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                      <div className="text-xs font-bold text-slate-700">
                        Tuần: <span className="text-indigo-700">{formatDate(weekDays[0])}</span> –{' '}
                        <span className="text-indigo-700">{formatDate(weekDays[6])}</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <div className="w-36">
                          <DateInput
                            value={toLocalDateKey(weekAnchorDate)}
                            onChange={(iso) => {
                              if (iso) setWeekAnchorDate(new Date(iso));
                            }}
                            className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs text-slate-700"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setWeekAnchorDate(new Date())}
                          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Hiện tại
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const prev = new Date(weekAnchorDate);
                            prev.setDate(prev.getDate() - 7);
                            setWeekAnchorDate(prev);
                          }}
                          className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                        >
                          &lt; Trở về
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = new Date(weekAnchorDate);
                            next.setDate(next.getDate() + 7);
                            setWeekAnchorDate(next);
                          }}
                          className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Tiếp &gt;
                        </button>
                      </div>
                    </div>

                    {/* Lưới Lịch Tuần */}
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full min-w-[780px] border-collapse text-xs">
                        <thead>
                          <tr className="bg-sky-50/90 text-sky-900 border-b border-slate-200">
                            <th className="w-20 p-2.5 font-bold border-r border-slate-200 text-center">Ca dạy</th>
                            {weekDays.map((d, idx) => (
                              <th key={idx} className="p-2 font-bold border-r last:border-r-0 border-slate-200 text-center">
                                <div>{dayNames[idx]}</div>
                                <div className="text-[11px] font-semibold text-slate-500">{formatDate(d)}</div>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {shifts.map((shift) => (
                            <tr key={shift.key} className="border-b last:border-b-0 border-slate-200">
                              <td className="p-2.5 font-bold text-slate-700 bg-amber-50/70 border-r border-slate-200 text-center align-middle">
                                {shift.label}
                              </td>
                              {weekDays.map((d, idx) => {
                                const dayKey = toLocalDateKey(d);
                                const cellSessions = filteredSourceSessions.filter((s) => {
                                  const rawDate = s.scheduledTime || s.actualStart || s.sessionDate;
                                  if (!rawDate) return false;
                                  const dObj = new Date(rawDate);
                                  const sDate = toLocalDateKey(dObj);
                                  const timeStr = `${String(dObj.getHours()).padStart(2, '0')}:${String(dObj.getMinutes()).padStart(2, '0')}`;
                                  return sDate === dayKey && getShiftFromTime(timeStr) === shift.key;
                                });

                                return (
                                  <td key={idx} className="p-1.5 align-top border-r last:border-r-0 border-slate-200 min-h-[92px] h-24 bg-white">
                                    <div className="space-y-1.5">
                                      {cellSessions.map((s) => {
                                        const clsObj = s.classInfo;
                                        const pendingLeave = getSessionPendingLeave(s.id);
                                        const isConfirmed = s.status === 'CONFIRMED';
                                        const isAttended = s.status === 'ATTENDED';
                                        const isScheduled = s.status === 'SCHEDULED';
                                        const isMakeup =
                                          s.status === 'MAKEUP' ||
                                          s.isMakeup ||
                                          Boolean(s.tutorNotes?.includes('Dạy bù') || s.lessonSummary?.includes('Dạy bù'));
                                        const isCancelled =
                                          s.status === 'CANCELLED_BY_TUTOR' ||
                                          s.status === 'CANCELLED_BY_STUDENT' ||
                                          s.status === 'CANCELLED';

                                        const cardStyle = pendingLeave?.type === 'TUTOR_PENDING'
                                          ? 'bg-amber-50 border-amber-300 text-amber-900 ring-1 ring-amber-400'
                                          : pendingLeave?.type === 'STUDENT_PENDING'
                                          ? 'bg-purple-50 border-purple-300 text-purple-900 ring-1 ring-purple-400'
                                          : isMakeup
                                          ? 'bg-purple-50 border-purple-300 text-purple-900'
                                          : isConfirmed
                                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                                          : isAttended
                                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                                          : isCancelled
                                          ? 'bg-rose-50 border-rose-300 text-rose-900'
                                          : 'bg-sky-50 border-sky-300 text-sky-900';

                                        return (
                                          <div
                                            key={s.id}
                                            onClick={() => setDetailSessionId(s.id)}
                                            title="Bấm để xem chi tiết ca dạy"
                                            className={`p-2 rounded-lg border text-[11px] space-y-1 transition-all cursor-pointer hover:shadow-md hover:brightness-[0.98] ${cardStyle}`}
                                          >
                                            <div className="font-bold truncate">
                                              {clsObj?.tutorRequest?.subject || 'Dạy học'} • {clsObj?.student?.fullName || 'HS'}
                                            </div>
                                            <div className="text-[10px] opacity-90 font-medium">
                                              {formatSessionTimeSlot(s, clsObj)}
                                            </div>
                                            <div className="text-[10px] font-bold">
                                              {pendingLeave?.type === 'TUTOR_PENDING'
                                                ? '⏳ Chờ PH duyệt dời'
                                                : pendingLeave?.type === 'STUDENT_PENDING'
                                                ? '🔔 HS xin nghỉ'
                                                : isMakeup
                                                ? 'Buổi dạy bù'
                                                : isConfirmed
                                                ? '✓ PH đã xác nhận'
                                                : isAttended
                                                ? 'Đã điểm danh (Chờ PH)'
                                                : isCancelled
                                                ? 'Đã hoãn / nghỉ'
                                                : 'Lịch sắp tới'}
                                            </div>

                                            {isScheduled && !pendingLeave && (() => {
                                              const win = getAttendanceWindow(s);
                                              return (
                                                <div className="flex items-center gap-1 pt-1 border-t border-black/10">
                                                  <button
                                                    type="button"
                                                    disabled={!win.canAttend}
                                                    title={win.reason || 'Điểm danh buổi học'}
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      openQuickAttendModal(s, clsObj);
                                                    }}
                                                    className={`flex-1 py-1 rounded text-[10px] font-bold transition-colors ${
                                                      win.canAttend
                                                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                                                        : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                                    }`}
                                                  >
                                                    {win.canAttend ? 'Điểm danh' : 'Chưa tới giờ'}
                                                  </button>
                                                  {new Date(s.scheduledTime || s.sessionDate || 0).getTime() > Date.now() && (
                                                    <button
                                                      type="button"
                                                      onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleOpenLeaveModal(s);
                                                      }}
                                                      className="px-1.5 py-1 bg-white hover:bg-amber-100 text-amber-800 border border-amber-300 rounded text-[10px] font-semibold cursor-pointer"
                                                    >
                                                      Dời lịch
                                                    </button>
                                                  )}
                                                </div>
                                              );
                                            })()}
                                            {pendingLeave?.type === 'STUDENT_PENDING' && (
                                              <div className="pt-1 border-t border-black/10">
                                                <button
                                                  type="button"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleApproveStudentLeave(pendingLeave.leave.id);
                                                  }}
                                                  disabled={approvingLeaveId === pendingLeave.leave.id}
                                                  className="w-full py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-[10px] font-bold cursor-pointer"
                                                >
                                                  {approvingLeaveId === pendingLeave.leave.id ? 'Đang duyệt...' : '✓ Duyệt HS dời lịch'}
                                                </button>
                                              </div>
                                            )}
                                            {pendingLeave?.type === 'TUTOR_PENDING' && (
                                              <div className="pt-1 border-t border-black/10">
                                                <button
                                                  type="button"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate('/tutor/leaves');
                                                  }}
                                                  className="w-full py-1 bg-white/80 hover:bg-white text-amber-900 border border-amber-300 rounded text-[10px] font-semibold cursor-pointer"
                                                >
                                                  Xem đơn dời lịch &rarr;
                                                </button>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}

              {/* TAB QUẢN LÝ DỜI LỊCH & HỌC BÙ */}
              {viewMode === 'LEAVES' && (() => {
                const tutorPendingCount = mergedLeaves.filter((l) => l.senderType === 'TUTOR' && l.status === 'PENDING').length;
                const studentPendingCount = mergedLeaves.filter((l) => l.senderType === 'STUDENT' && l.status === 'PENDING').length;
                const approvedLeavesCount = mergedLeaves.filter((l) => l.status === 'APPROVED').length;
                const visibleLeaves = mergedLeaves.filter((l) => {
                  if (leaveFilter === 'ALL') return true;
                  if (leaveFilter === 'PENDING') return l.status === 'PENDING';
                  if (leaveFilter === 'APPROVED') return l.status === 'APPROVED';
                  if (leaveFilter === 'TUTOR') return l.senderType === 'TUTOR';
                  if (leaveFilter === 'STUDENT') return l.senderType === 'STUDENT';
                  return true;
                });

                return (
                  <div className="space-y-4">
                    {/* 4 thẻ tóm tắt */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                        <span className="text-[11px] font-bold text-slate-500 uppercase block">Tổng đơn dời lịch</span>
                        <div className="text-2xl font-black text-slate-800">{mergedLeaves.length}</div>
                      </div>
                      <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 space-y-1">
                        <span className="text-[11px] font-bold text-amber-800 uppercase block">Đơn bạn gửi (Chờ PH)</span>
                        <div className="text-2xl font-black text-amber-700">{tutorPendingCount}</div>
                      </div>
                      <div className="p-4 rounded-xl bg-purple-50/80 border border-purple-200/80 space-y-1">
                        <span className="text-[11px] font-bold text-purple-800 uppercase block">HS xin nghỉ (Chờ bạn duyệt)</span>
                        <div className="text-2xl font-black text-purple-700">{studentPendingCount}</div>
                      </div>
                      <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200/80 space-y-1">
                        <span className="text-[11px] font-bold text-emerald-800 uppercase block">Đã duyệt & Xếp lịch bù</span>
                        <div className="text-2xl font-black text-emerald-700">{approvedLeavesCount}</div>
                      </div>
                    </div>

                    {/* Thanh lọc & nút tạo mới */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[
                          { key: 'ALL' as const, label: `Tất cả (${mergedLeaves.length})` },
                          { key: 'PENDING' as const, label: `Chờ xử lý (${pendingLeavesCount})` },
                          { key: 'TUTOR' as const, label: `Tôi báo dời (${mergedLeaves.filter((l) => l.senderType === 'TUTOR').length})` },
                          { key: 'STUDENT' as const, label: `Học sinh xin nghỉ (${mergedLeaves.filter((l) => l.senderType === 'STUDENT').length})` },
                          { key: 'APPROVED' as const, label: `Đã duyệt (${approvedLeavesCount})` },
                        ].map((tab) => (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => setLeaveFilter(tab.key)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                              leaveFilter === tab.key
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={fetchAllData}
                          className="p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 cursor-pointer"
                          title="Làm mới"
                        >
                          <RefreshCw size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenLeaveModal(null)}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Plus size={14} /> Tạo đơn báo dời lịch
                        </button>
                      </div>
                    </div>

                    {/* Danh sách đơn dời lịch dạng bảng quản lý */}
                    {visibleLeaves.length === 0 ? (
                      <div className="p-10 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400 space-y-2">
                        <Clock size={32} className="mx-auto text-slate-300" />
                        <p className="font-semibold text-slate-600">Chưa có yêu cầu dời lịch nào phù hợp bộ lọc</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full text-left text-xs min-w-[860px] border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              <th className="px-4 py-3 whitespace-nowrap">Người gửi</th>
                              <th className="px-3.5 py-3 whitespace-nowrap">Lớp / Buổi gốc</th>
                              <th className="px-3.5 py-3 min-w-[190px]">Lý do</th>
                              <th className="px-3.5 py-3 whitespace-nowrap">Lịch dạy bù đề xuất</th>
                              <th className="px-3.5 py-3 text-center whitespace-nowrap">Trạng thái</th>
                              <th className="px-4 py-3 text-right whitespace-nowrap">Thao tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {visibleLeaves.map((leave) => {
                              const isTutorSender = leave.senderType === 'TUTOR';
                              const isPending = leave.status === 'PENDING';
                              const isApproved = leave.status === 'APPROVED';
                              const clsInfo = leave.classInfo;
                              const originalTime = leave.session?.scheduledTime;
                              const isBusy = approvingLeaveId === leave.id;

                              return (
                                <tr key={`${leave.senderType}-${leave.id}`} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span
                                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                                          isTutorSender
                                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                            : 'bg-purple-50 text-purple-700 border-purple-200'
                                        }`}
                                      >
                                        {isTutorSender ? 'Bạn báo dời' : 'Học sinh xin nghỉ'}
                                      </span>
                                      {leave.isLateLeave && (
                                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                          Báo gấp
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  <td className="px-3.5 py-3 whitespace-nowrap">
                                    <div className="font-bold text-slate-800">
                                      {clsInfo?.tutorRequest?.subject || 'Lớp học'} • Bé{' '}
                                      {leave.student?.fullName || clsInfo?.student?.fullName || 'Học sinh'}
                                    </div>
                                    <div className="text-[11px] text-slate-500 mt-0.5">
                                      {originalTime ? formatDateTime(originalTime) : '—'}
                                    </div>
                                  </td>

                                  <td className="px-3.5 py-3 max-w-[260px]">
                                    <p className="text-slate-600 line-clamp-2" title={leave.reason}>
                                      {leave.reason}
                                    </p>
                                  </td>

                                  <td className="px-3.5 py-3 whitespace-nowrap">
                                    {leave.rescheduleTime ? (
                                      <span className="font-semibold text-emerald-700">
                                        {formatDateTime(leave.rescheduleTime)}
                                      </span>
                                    ) : (
                                      <span className="text-slate-400">Không dạy bù / Thỏa thuận lại</span>
                                    )}
                                  </td>

                                  <td className="px-3.5 py-3 text-center whitespace-nowrap">
                                    <span
                                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                        isApproved
                                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                          : isPending
                                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                                            : 'bg-rose-50 text-rose-700 border-rose-200'
                                      }`}
                                    >
                                      {isApproved
                                        ? 'Đã duyệt'
                                        : isPending
                                          ? isTutorSender
                                            ? 'Chờ PH duyệt'
                                            : 'Chờ bạn duyệt'
                                          : 'Đã từ chối'}
                                    </span>
                                  </td>

                                  <td className="px-4 py-3 text-right whitespace-nowrap">
                                    {isPending && !isTutorSender ? (
                                      <div className="inline-flex items-center gap-1">
                                        <button
                                          type="button"
                                          disabled={isBusy}
                                          title="Phê duyệt & Tạo lịch dạy bù"
                                          onClick={() => handleApproveStudentLeave(leave.id)}
                                          className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                          <Check size={15} />
                                        </button>
                                        <button
                                          type="button"
                                          disabled={isBusy}
                                          title="Từ chối đơn xin nghỉ"
                                          onClick={() => handleRejectStudentLeave(leave.id)}
                                          className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                          <X size={15} />
                                        </button>
                                      </div>
                                    ) : (
                                      <span className="text-slate-300 font-semibold">—</span>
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
                );
              })()}

              {/* TAB 2: TỔNG HỢP CÔNG DẠY & THU NHẬP THÁNG */}
              {viewMode === 'MONTHLY' && (() => {
                const { month, year } = selectedMonthYear;
                const monthlySessions = filteredSourceSessions
                  .filter((s) => {
                    const raw = s.scheduledTime || s.actualStart || s.sessionDate;
                    if (!raw) return false;
                    const d = new Date(raw);
                    return d.getMonth() + 1 === month && d.getFullYear() === year;
                  })
                  .sort(
                    (a, b) =>
                      new Date(a.scheduledTime || a.actualStart || a.sessionDate).getTime() -
                      new Date(b.scheduledTime || b.actualStart || b.sessionDate).getTime()
                  );

                const confirmedList = monthlySessions.filter((s) => s.status === 'CONFIRMED');
                const attendedList = monthlySessions.filter((s) => s.status === 'ATTENDED');
                const scheduledList = monthlySessions.filter((s) => s.status === 'SCHEDULED');
                const cancelledList = monthlySessions.filter(
                  (s) =>
                    s.status === 'CANCELLED' ||
                    s.status === 'CANCELLED_BY_TUTOR' ||
                    s.status === 'CANCELLED_BY_STUDENT'
                );

                const completedList = [...confirmedList, ...attendedList];
                const totalIncomeMonth = completedList.reduce((sum, s) => {
                  const cls = s.classInfo || classes.find((c) => c.id === s.classId);
                  const rate = Number(cls?.tutorWageRate || cls?.hourlyRate || 200000);
                  return sum + rate;
                }, 0);

                // Đối soát từng học sinh/lớp
                const classBreakdownMap = new Map<string, { cls: any; completed: number; income: number }>();
                completedList.forEach((s) => {
                  const cls = s.classInfo || classes.find((c) => c.id === s.classId);
                  const cid = cls?.id || s.classId;
                  if (!classBreakdownMap.has(cid)) {
                    classBreakdownMap.set(cid, { cls, completed: 0, income: 0 });
                  }
                  const entry = classBreakdownMap.get(cid)!;
                  entry.completed += 1;
                  entry.income += Number(cls?.tutorWageRate || cls?.hourlyRate || 200000);
                });
                const classBreakdowns = Array.from(classBreakdownMap.values());

                const filteredRows = monthlySessions.filter((s) => {
                  if (sessionTab === 'ALL') return true;
                  return s.status === sessionTab;
                });

                return (
                  <div className="space-y-4">
                    {/* Điều hướng tháng */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                      <div className="flex items-center gap-2">
                        <Calendar size={18} className="text-indigo-600" />
                        <h4 className="text-sm font-bold text-slate-800">
                          Tổng hợp công dạy & Thu nhập: <span className="text-indigo-700">Tháng {month}/{year}</span>
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedMonthYear((prev) =>
                              prev.month === 1 ? { month: 12, year: prev.year - 1 } : { month: prev.month - 1, year: prev.year }
                            )
                          }
                          className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                        >
                          &lt; Tháng trước
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const now = new Date();
                            setSelectedMonthYear({ month: now.getMonth() + 1, year: now.getFullYear() });
                          }}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Tháng hiện tại
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedMonthYear((prev) =>
                              prev.month === 12 ? { month: 1, year: prev.year + 1 } : { month: prev.month + 1, year: prev.year }
                            )
                          }
                          className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Tháng sau &gt;
                        </button>
                      </div>
                    </div>

                    {/* 4 Thẻ thống kê tháng */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-left">
                      <div className="bg-emerald-50/80 p-4 rounded-xl border border-emerald-200/80 space-y-1">
                        <span className="text-[11px] font-bold text-emerald-800 uppercase block">Buổi Đã Dạy Tháng {month}</span>
                        <div className="text-2xl font-black text-emerald-700">
                          {completedList.length} <span className="text-xs font-semibold text-emerald-600">buổi</span>
                        </div>
                        <span className="text-[10px] text-emerald-600 block">
                          ({confirmedList.length} PH đã duyệt, {attendedList.length} chờ PH duyệt)
                        </span>
                      </div>

                      <div className="bg-sky-50/80 p-4 rounded-xl border border-sky-200/80 space-y-1">
                        <span className="text-[11px] font-bold text-sky-800 uppercase block">Tổng Lịch Tháng {month}</span>
                        <div className="text-2xl font-black text-sky-700">
                          {monthlySessions.length} <span className="text-xs font-semibold text-sky-600">buổi</span>
                        </div>
                        <span className="text-[10px] text-sky-600 block">({scheduledList.length} buổi sắp tới)</span>
                      </div>

                      <div className="bg-amber-50/80 p-4 rounded-xl border border-amber-200/80 space-y-1">
                        <span className="text-[11px] font-bold text-amber-800 uppercase block">Nghỉ / Dời Lịch</span>
                        <div className="text-2xl font-black text-amber-700">
                          {cancelledList.length} <span className="text-xs font-semibold text-amber-600">buổi</span>
                        </div>
                        <span className="text-[10px] text-amber-600 block">Ca đã hủy/hoãn có phép</span>
                      </div>

                      <div className="bg-indigo-50/80 p-4 rounded-xl border border-indigo-200/80 space-y-1">
                        <span className="text-[11px] font-bold text-indigo-800 uppercase block">Thu Nhập Tháng {month}/{year}</span>
                        <div className="text-xl font-black text-indigo-700">{totalIncomeMonth.toLocaleString('vi-VN')} đ</div>
                        <span className="text-[10px] text-indigo-600 block">Nhận trực tiếp từ Phụ huynh cuối tháng</span>
                      </div>
                    </div>

                    {/* Đối soát theo từng lớp/học sinh */}
                    {classBreakdowns.length > 0 && (
                      <div className="bg-slate-50/90 rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                        <h5 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                          Đối soát thu nhập theo từng Học sinh (Tháng {month}/{year})
                        </h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {classBreakdowns.map(({ cls, completed, income }) => (
                            <div
                              key={cls?.id}
                              className="bg-white p-3 rounded-xl border border-slate-200/80 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-800 truncate">
                                  {cls?.tutorRequest?.subject || 'Lớp'} • Bé {cls?.student?.fullName}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  Đã dạy: <strong className="text-emerald-700">{completed} buổi</strong>
                                </div>
                              </div>
                              <div className="text-sm font-black text-indigo-700 shrink-0">
                                {income.toLocaleString('vi-VN')} đ
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Filter tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {(['ALL', 'SCHEDULED', 'ATTENDED', 'CONFIRMED'] as const).map((t) => {
                        const labels = {
                          ALL: `Tất cả (${monthlySessions.length})`,
                          SCHEDULED: `Sắp tới (${scheduledList.length})`,
                          ATTENDED: `Chờ PH duyệt (${attendedList.length})`,
                          CONFIRMED: `Đã xác nhận (${confirmedList.length})`,
                        };
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setSessionTab(t)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                              sessionTab === t ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {labels[t]}
                          </button>
                        );
                      })}
                    </div>

                    {/* Bảng kê chi tiết */}
                    {filteredRows.length === 0 ? (
                      <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
                        Không có buổi dạy nào trong Tháng {month}/{year} theo bộ lọc hiện tại.
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 font-bold">
                              <th className="p-3 w-12 text-center">#</th>
                              <th className="p-3">Ngày dạy</th>
                              <th className="p-3">Khung giờ</th>
                              <th className="p-3">Lớp & Học sinh</th>
                              <th className="p-3">Nhật ký bài giảng</th>
                              <th className="p-3">Trạng thái</th>
                              <th className="p-3 text-center">Thao tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredRows.map((ses, idx) => {
                              const raw = ses.scheduledTime || ses.actualStart || ses.sessionDate;
                              const dObj = new Date(raw);
                              const clsObj = ses.classInfo;
                              const isScheduled = ses.status === 'SCHEDULED';
                              const isAttended = ses.status === 'ATTENDED';
                              const isConfirmed = ses.status === 'CONFIRMED';
                              const isMakeup =
                                ses.status === 'MAKEUP' ||
                                ses.isMakeup ||
                                Boolean(ses.tutorNotes?.includes('Dạy bù') || ses.lessonSummary?.includes('Dạy bù'));
                              const isCancelled =
                                ses.status === 'CANCELLED' ||
                                ses.status === 'CANCELLED_BY_TUTOR' ||
                                ses.status === 'CANCELLED_BY_STUDENT';

                              return (
                                <tr key={ses.id} className="hover:bg-slate-50/70">
                                  <td className="p-3 text-center font-bold text-slate-400">#{idx + 1}</td>
                                  <td className="p-3 whitespace-nowrap">
                                    <div className="font-bold text-slate-800">{formatDate(dObj)}</div>
                                    <div className="text-[11px] text-slate-400">
                                      {DAY_LABELS[dObj.getDay() === 0 ? 0 : dObj.getDay() + 1] || ''}
                                    </div>
                                  </td>
                                  <td className="p-3 whitespace-nowrap font-semibold text-indigo-700">
                                    {formatSessionTimeSlot(ses, clsObj)}
                                  </td>
                                  <td className="p-3 whitespace-nowrap">
                                    <div className="font-bold text-slate-800">{clsObj?.tutorRequest?.subject || 'Lớp học'}</div>
                                    <div className="text-[11px] text-slate-500">Bé {clsObj?.student?.fullName}</div>
                                  </td>
                                  <td className="p-3 max-w-xs">
                                    <p className="line-clamp-2 text-[11px] text-slate-600">
                                      {ses.tutorNotes || ses.lessonSummary || (
                                        <span className="italic text-slate-400">Chưa ghi nhật ký</span>
                                      )}
                                    </p>
                                  </td>
                                  <td className="p-3 whitespace-nowrap">
                                    {isMakeup ? (
                                      <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-full text-[11px] font-bold">
                                        Buổi dạy bù
                                      </span>
                                    ) : isConfirmed ? (
                                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[11px] font-bold inline-flex items-center gap-1">
                                        <CheckCircle2 size={12} /> PH đã xác nhận
                                      </span>
                                    ) : isAttended ? (
                                      <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-[11px] font-bold inline-flex items-center gap-1">
                                        <Clock size={12} /> Chờ PH duyệt
                                      </span>
                                    ) : isCancelled ? (
                                      <span className="px-2.5 py-1 bg-rose-50 text-rose-700 rounded-full text-[11px] font-semibold">
                                        Hoãn / Nghỉ
                                      </span>
                                    ) : (
                                      <span className="px-2.5 py-1 bg-sky-100 text-sky-800 rounded-full text-[11px] font-semibold">
                                        Lịch sắp tới
                                      </span>
                                    )}
                                  </td>
                                  <td className="p-3 text-center whitespace-nowrap">
                                    {isScheduled ? (() => {
                                      const win = getAttendanceWindow(ses);
                                      return (
                                        <div className="inline-flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            disabled={!win.canAttend}
                                            title={win.reason || 'Điểm danh buổi học'}
                                            onClick={() => openQuickAttendModal(ses, clsObj)}
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                                              win.canAttend
                                                ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                                                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                            }`}
                                          >
                                            {win.canAttend ? 'Điểm danh' : 'Chưa tới giờ'}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleOpenLeaveModal(ses)}
                                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg text-[11px] font-semibold cursor-pointer"
                                          >
                                            Dời lịch
                                          </button>
                                        </div>
                                      );
                                    })() : (
                                      <span className="text-[11px] text-slate-400">—</span>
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
                );
              })()}
            </div>
          </>
        )}

        {/* MODAL ĐIỂM DANH & GHI NHẬT KÝ BUỔI DẠY */}
        {attendModal.isOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-800">
                    Điểm danh &amp; Ghi nhật ký ca học
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {attendModal.classObj?.tutorRequest?.subject} • Bé {attendModal.classObj?.student?.fullName}
                  </p>
                </div>
                <button
                  onClick={() => setAttendModal((prev) => ({ ...prev, isOpen: false }))}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAttendSubmit} className="space-y-4 text-xs">
                {!attendModal.session && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Chọn lớp học</label>
                    <select
                      value={attendModal.classId}
                      onChange={(e) => {
                        const cls = classes.find((c) => c.id === e.target.value);
                        setAttendModal((prev) => ({ ...prev, classId: e.target.value, classObj: cls }));
                      }}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.tutorRequest?.subject} • Bé {c.student?.fullName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Ngày dạy</label>
                    <DateInput
                      value={attendModal.dateIso}
                      onChange={(iso) => setAttendModal((prev) => ({ ...prev, dateIso: iso }))}
                      className="px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Từ giờ</label>
                    <input
                      type="time"
                      value={attendModal.startHM}
                      onChange={(e) => setAttendModal((prev) => ({ ...prev, startHM: e.target.value }))}
                      className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Đến giờ</label>
                    <input
                      type="time"
                      value={attendModal.endHM}
                      onChange={(e) => setAttendModal((prev) => ({ ...prev, endHM: e.target.value }))}
                      className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nhật ký bài giảng & Nhận xét gửi Phụ huynh *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={attendModal.notes}
                    onChange={(e) => setAttendModal((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="VD: Ôn tập định lý Ta-lét, con làm tốt 4/5 bài tập cơ bản. Giao 5 bài tập về nhà..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setAttendModal((prev) => ({ ...prev, isOpen: false }))}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={attendSubmitting}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    {attendSubmitting ? 'Đang lưu...' : 'Xác nhận đã dạy'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL BÁO DỜI LỊCH DẠY */}
        {leaveModal.isOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-800">Báo Dời Lịch & Đề Xuất Dạy Bù</h4>
                  <p className="text-xs text-slate-400">
                    {leaveModal.session
                      ? `Ca học ngày ${formatDateTime(leaveModal.session.scheduledTime || leaveModal.session.sessionDate)}`
                      : 'Chọn buổi học sắp tới cần xin dời sang lịch khác'}
                  </p>
                </div>
                <button
                  onClick={() =>
                    setLeaveModal({
                      isOpen: false,
                      sessionId: '',
                      session: null,
                      reason: '',
                      withMakeup: true,
                      rescheduleDate: '',
                      rescheduleTime: '19:30',
                    })
                  }
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {availableSessionsForLeave.length === 0 && !leaveModal.session ? (
                <div className="p-5 text-center bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500 space-y-2">
                  <AlertTriangle size={24} className="mx-auto text-amber-500" />
                  <p className="font-semibold text-slate-700">Không có buổi học sắp tới nào có thể báo dời lịch.</p>
                  <p>Các buổi học đều đã điểm danh xong hoặc đã có đơn dời lịch đang chờ Phụ huynh duyệt.</p>
                </div>
              ) : (
                <form onSubmit={handleLeaveSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Buổi học cần báo dời *</label>
                    <select
                      required
                      value={leaveModal.sessionId}
                      onChange={(e) => {
                        const found = allSessions.find((s) => s.id === e.target.value) || null;
                        const raw = found?.scheduledTime || found?.sessionDate;
                        const base = raw ? new Date(raw) : new Date();
                        const suggested = new Date(base.getTime() + 2 * 24 * 60 * 60 * 1000);
                        setLeaveModal((prev) => ({
                          ...prev,
                          sessionId: e.target.value,
                          session: found,
                          rescheduleDate: toLocalDateKey(suggested),
                        }));
                      }}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    >
                      {(leaveModal.session && !availableSessionsForLeave.some((s) => s.id === leaveModal.session.id)
                        ? [leaveModal.session, ...availableSessionsForLeave]
                        : availableSessionsForLeave
                      ).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.classInfo?.tutorRequest?.subject || 'Lớp'} • Bé {s.classInfo?.student?.fullName || 'HS'} —{' '}
                          {formatDateTime(s.scheduledTime || s.sessionDate)}
                        </option>
                      ))}
                    </select>
                    {leaveModal.session &&
                      new Date(leaveModal.session.scheduledTime || leaveModal.session.sessionDate).getTime() - Date.now() <
                        24 * 3600 * 1000 && (
                        <p className="mt-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                          ⚠️ Buổi học diễn ra trong vòng dưới 24 giờ — đơn sẽ được ghi nhận là báo gấp.
                        </p>
                      )}
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Lý do xin dời lịch *</label>
                    <textarea
                      rows={3}
                      required
                      value={leaveModal.reason}
                      onChange={(e) => setLeaveModal((prev) => ({ ...prev, reason: e.target.value }))}
                      placeholder="VD: Trùng lịch thi tại trường hoặc có việc gia đình đột xuất..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Hình thức nghỉ</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setLeaveModal((prev) => ({ ...prev, withMakeup: true }))}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                          leaveModal.withMakeup
                            ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        Nghỉ & Dạy bù
                      </button>
                      <button
                        type="button"
                        onClick={() => setLeaveModal((prev) => ({ ...prev, withMakeup: false }))}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                          !leaveModal.withMakeup
                            ? 'bg-amber-50 border-amber-400 text-amber-800'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        Nghỉ không dạy bù
                      </button>
                    </div>
                  </div>

                  {leaveModal.withMakeup ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Ngày đề xuất dạy bù *</label>
                        <DateInput
                          min={toLocalDateKey(new Date())}
                          value={leaveModal.rescheduleDate}
                          onChange={(iso) => setLeaveModal((prev) => ({ ...prev, rescheduleDate: iso }))}
                          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Giờ dạy bù *</label>
                        <input
                          type="time"
                          required
                          value={leaveModal.rescheduleTime}
                          onChange={(e) => setLeaveModal((prev) => ({ ...prev, rescheduleTime: e.target.value }))}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-[11px]">
                      Buổi dạy này sẽ được hủy khi phụ huynh duyệt, không tạo buổi bù và không tính học phí tháng.
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setLeaveModal({
                          isOpen: false,
                          sessionId: '',
                          session: null,
                          reason: '',
                          withMakeup: true,
                          rescheduleDate: '',
                          rescheduleTime: '19:30',
                        })
                      }
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      disabled={submittingLeave}
                      className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50"
                    >
                      {submittingLeave ? 'Đang gửi...' : 'Gửi đơn dời lịch'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </PageTemplate>
  );
}
