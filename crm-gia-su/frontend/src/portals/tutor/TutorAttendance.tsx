import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
import { formatDate, formatDateWithWeekday, formatDateTime } from '../../utils/date';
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

export default function TutorAttendance() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get('tab');
  const initialTab: 'WEEKLY' | 'LEAVES' | 'MONTHLY' =
    queryTab === 'LEAVES' || queryTab === 'MONTHLY' ? queryTab : 'WEEKLY';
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

  useEffect(() => {
    setViewModeState(queryTab === 'LEAVES' || queryTab === 'MONTHLY' ? queryTab : 'WEEKLY');
  }, [queryTab]);
  const [leaveFilter, setLeaveFilter] = useState<'ALL' | 'PENDING' | 'TUTOR' | 'STUDENT' | 'APPROVED'>('ALL');
  const [approvingLeaveId, setApprovingLeaveId] = useState<string | null>(null);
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
    dateIso: new Date().toISOString().slice(0, 10),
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
          const startKey = weekDays[0].toISOString().slice(0, 10);
          const endKey = weekDays[6].toISOString().slice(0, 10);
          const hasInThisWeek = merged.some((s) => {
            const raw = s.scheduledTime || s.sessionDate;
            if (!raw) return false;
            const k = new Date(raw).toISOString().slice(0, 10);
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

  const openQuickAttendModal = (session: any | null, classObj: any | null) => {
    const cls = classObj || session?.classInfo || classes[0];
    if (!cls) return;
    const raw = session?.scheduledTime || session?.sessionDate;
    const d = raw ? new Date(raw) : new Date();
    const dateIso = d.toISOString().slice(0, 10);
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
    return filteredSourceSessions
      .filter((s) => s.status === 'SCHEDULED' && !getSessionPendingLeave(s.id))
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
      rescheduleDate: suggested.toISOString().slice(0, 10),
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
    if (leaveModal.withMakeup && !leaveModal.rescheduleDate) {
      toast.error('Vui lòng chọn ngày đề xuất dạy bù hoặc chuyển sang "Nghỉ không dạy bù"');
      return;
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

  return (
    <PageTemplate
      title="Lịch Dạy, Điểm Danh & Báo Dời Lịch"
      subtitle="Xem thời khóa biểu tuần, điểm danh buổi học, gửi đơn dời lịch và duyệt yêu cầu đổi lịch từ phụ huynh"
      badge="Gia Sư"
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 py-16 text-slate-400 text-xs flex flex-col items-center gap-3">
            <Loader size={24} className="animate-spin text-indigo-600" />
            <span>Đang tải thời khóa biểu giảng dạy...</span>
          </div>
        ) : classes.length === 0 ? (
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
            {/* THANH ĐIỀU KHIỂN: LỌC LỚP + CHUYỂN CHẾ ĐỘ + ĐIỂM DANH NGOÀI LỊCH */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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
                <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setViewMode('WEEKLY')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === 'WEEKLY' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    Lịch dạy theo tuần
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('LEAVES')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      viewMode === 'LEAVES' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    <span>Quản lý dời lịch</span>
                    {pendingLeavesCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white leading-none">
                        {pendingLeavesCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('MONTHLY')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === 'MONTHLY' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    Tổng hợp thu nhập tháng
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenLeaveModal(null)}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Clock size={14} /> Báo dời lịch
                </button>

                <button
                  type="button"
                  onClick={() => openQuickAttendModal(null, classes.find((c) => c.id === selectedClassFilter) || classes[0])}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus size={14} /> Ghi buổi ngoài lịch
                </button>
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
                            value={weekAnchorDate.toISOString().slice(0, 10)}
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
                                const dayKey = d.toISOString().slice(0, 10);
                                const cellSessions = filteredSourceSessions.filter((s) => {
                                  const rawDate = s.scheduledTime || s.actualStart || s.sessionDate;
                                  if (!rawDate) return false;
                                  const dObj = new Date(rawDate);
                                  const sDate = dObj.toISOString().slice(0, 10);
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
                                            className={`p-2 rounded-lg border text-[11px] space-y-1 transition-all ${cardStyle}`}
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

                                            {isScheduled && !pendingLeave && (
                                              <div className="flex items-center gap-1 pt-1 border-t border-black/10">
                                                <button
                                                  type="button"
                                                  onClick={() => openQuickAttendModal(s, clsObj)}
                                                  className="flex-1 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold cursor-pointer"
                                                >
                                                  Điểm danh
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() => handleOpenLeaveModal(s)}
                                                  className="px-1.5 py-1 bg-white hover:bg-amber-100 text-amber-800 border border-amber-300 rounded text-[10px] font-semibold cursor-pointer"
                                                >
                                                  Dời lịch
                                                </button>
                                              </div>
                                            )}
                                            {pendingLeave?.type === 'STUDENT_PENDING' && (
                                              <div className="pt-1 border-t border-black/10">
                                                <button
                                                  type="button"
                                                  onClick={() => handleApproveStudentLeave(pendingLeave.leave.id)}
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
                                                  onClick={() => setViewMode('LEAVES')}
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

                    {/* Danh sách đơn dời lịch */}
                    {visibleLeaves.length === 0 ? (
                      <div className="p-10 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400 space-y-2">
                        <Clock size={32} className="mx-auto text-slate-300" />
                        <p className="font-semibold text-slate-600">Chưa có yêu cầu dời lịch nào phù hợp bộ lọc</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {visibleLeaves.map((leave) => {
                          const isTutorSender = leave.senderType === 'TUTOR';
                          const isPending = leave.status === 'PENDING';
                          const isApproved = leave.status === 'APPROVED';
                          const clsInfo = leave.classInfo;
                          const originalTime = leave.session?.scheduledTime;

                          return (
                            <div
                              key={`${leave.senderType}-${leave.id}`}
                              className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                                isPending && !isTutorSender
                                  ? 'bg-purple-50/40 border-purple-200'
                                  : isPending
                                  ? 'bg-amber-50/40 border-amber-200'
                                  : 'bg-white border-slate-200'
                              }`}
                            >
                              <div className="space-y-2 text-xs flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                      isTutorSender ? 'bg-indigo-100 text-indigo-700' : 'bg-purple-100 text-purple-700'
                                    }`}
                                  >
                                    {isTutorSender ? 'Bạn báo dời lịch' : 'Học sinh xin nghỉ'}
                                  </span>
                                  <span className="font-bold text-slate-800">
                                    {clsInfo?.tutorRequest?.subject || 'Lớp học'} • Bé {leave.student?.fullName || clsInfo?.student?.fullName || 'Học sinh'}
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                      isApproved
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : isPending
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-rose-100 text-rose-700'
                                    }`}
                                  >
                                    {isApproved
                                      ? '✓ Đã duyệt & tạo buổi bù'
                                      : isPending
                                      ? isTutorSender
                                        ? '⏳ Chờ Phụ huynh duyệt'
                                        : '🔔 Chờ bạn duyệt'
                                      : 'Đã hủy / Từ chối'}
                                  </span>
                                  {leave.isLateLeave && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 inline-flex items-center gap-1">
                                      <AlertTriangle size={11} /> Báo gấp
                                    </span>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
                                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                                    <span className="text-slate-400 block">Buổi gốc xin nghỉ:</span>
                                    <strong className="text-slate-800">
                                      {originalTime ? formatDateTime(originalTime) : '—'}
                                    </strong>
                                  </div>
                                  <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-200/60">
                                    <span className="text-emerald-700 block">Lịch dạy bù đề xuất:</span>
                                    <strong className="text-emerald-900">
                                      {leave.rescheduleTime ? formatDateTime(leave.rescheduleTime) : 'Thỏa thuận lại'}
                                    </strong>
                                  </div>
                                </div>

                                <div className="text-slate-600">
                                  <strong className="text-slate-700">Lý do:</strong> {leave.reason}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {isPending && !isTutorSender && (
                                  <button
                                    type="button"
                                    onClick={() => handleApproveStudentLeave(leave.id)}
                                    disabled={approvingLeaveId === leave.id}
                                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
                                  >
                                    {approvingLeaveId === leave.id ? 'Đang xử lý...' : '✓ Phê duyệt & Tạo lịch bù'}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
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
                                    {isScheduled ? (
                                      <div className="inline-flex items-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => openQuickAttendModal(ses, clsObj)}
                                          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                                        >
                                          Điểm danh
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleOpenLeaveModal(ses)}
                                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg text-[11px] font-semibold cursor-pointer"
                                        >
                                          Dời lịch
                                        </button>
                                      </div>
                                    ) : (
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
                    {attendModal.session ? 'Điểm danh & Ghi nhật ký ca học' : 'Ghi nhận buổi dạy ngoài lịch'}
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
                          rescheduleDate: suggested.toISOString().slice(0, 10),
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
