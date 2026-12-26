import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import {
  ArrowLeft,
  Loader,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Star,
  Clock,
  MessageSquare,
  Check,
  X,
  RefreshCw,
  BookOpen,
  Phone,
  ShieldAlert,
  Info,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
import { formatDate, formatDateWithWeekday, formatDateTime, toLocalDateKey, addDaysToDateKey } from '../../utils/date';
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

export default function ParentAttendance({ forcedView }: { forcedView?: 'WEEKLY' | 'MONTHLY' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryStudentId = searchParams.get('studentId');
  const querySessionId = searchParams.get('sessionId');
  const queryClassId = searchParams.get('classId');
  const queryTab = searchParams.get('tab');
  const queryView = searchParams.get('view');

  const [activeMainTab, setActiveMainTabState] = useState<'TEACHING' | 'CLOSED' | 'TRIAL'>(() =>
    queryTab === 'TRIAL' ? 'TRIAL' : 'TEACHING',
  );

  const [teachingClasses, setTeachingClasses] = useState<any[]>([]);
  const [closedClasses, setClosedClasses] = useState<any[]>([]);
  const [trialClasses, setTrialClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassIdState] = useState<string>(() => queryClassId || '');

  const setActiveMainTab = (tab: 'TEACHING' | 'CLOSED' | 'TRIAL') => {
    setActiveMainTabState(tab);
    const next = new URLSearchParams(searchParams);
    if (tab !== 'TEACHING') next.set('tab', tab);
    else next.delete('tab');
    setSearchParams(next, { replace: true });
  };

  const setSelectedClassId = (id: string) => {
    setSelectedClassIdState(id);
    const next = new URLSearchParams(searchParams);
    if (id) next.set('classId', id);
    else next.delete('classId');
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    if (queryClassId && queryClassId !== selectedClassId) {
      setSelectedClassIdState(queryClassId);
    }
  }, [queryClassId]);

  useEffect(() => {
    const t = queryTab === 'CLOSED' || queryTab === 'TRIAL' ? queryTab : 'TEACHING';
    setActiveMainTabState(t);
  }, [queryTab]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessionTab, setSessionTab] = useState<'ALL' | 'ATTENDED' | 'CONFIRMED' | 'SCHEDULED' | 'DISPUTED'>('ALL');

  // Modal Xác nhận buổi học
  const [reviewingSession, setReviewingSession] = useState<any | null>(null);
  const [ratingScore, setRatingScore] = useState<number>(5);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Modal Khiếu nại buổi học
  const [disputingSession, setDisputingSession] = useState<any | null>(null);
  const [disputeReasonText, setDisputeReasonText] = useState<string>('');
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);

  // Modal Đánh giá / Khiếu nại Lớp học & Gia sư (UC_C3 -> Review table)
  const [classReviewModal, setClassReviewModal] = useState<{ open: boolean; isComplaint: boolean }>({
    open: false,
    isComplaint: false,
  });
  const [classReviewRating, setClassReviewRating] = useState<number>(5);
  const [classReviewComment, setClassReviewComment] = useState<string>('');
  const [classReviewSubmitting, setClassReviewSubmitting] = useState(false);

  // Modal Yêu cầu Đổi gia sư / Hủy lớp (3 bước: PH gửi → GS xác nhận → Admin đối soát đóng lớp)
  const [supportPolicyOpen, setSupportPolicyOpen] = useState(false);
  const [supportTargetClass, setSupportTargetClass] = useState<any | null>(null);
  const [supportRequestType, setSupportRequestType] = useState<'REPLACE_TUTOR' | 'CLOSE_CLASS'>('CLOSE_CLASS');
  const [warrantyReason, setWarrantyReason] = useState('');
  const [warrantySubmitting, setWarrantySubmitting] = useState(false);
  const [closeStatusByClassId, setCloseStatusByClassId] = useState<Record<string, any>>({});
  const [withdrawingClose, setWithdrawingClose] = useState(false);
  const [withdrawTargetClass, setWithdrawTargetClass] = useState<any | null>(null);

  const fetchCloseRequestStatus = async (classId?: string | null) => {
    if (!classId) return;
    try {
      const res = await api.get(`/api/v1/finance/class/${classId}/close-request-status`);
      setCloseStatusByClassId((prev) => ({ ...prev, [classId]: res.data || null }));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (activeMainTab !== 'TEACHING' || teachingClasses.length === 0) {
      setCloseStatusByClassId({});
      return;
    }
    let cancelled = false;
    Promise.all(
      teachingClasses.map(async (cls: any) => {
        try {
          const res = await api.get(`/api/v1/finance/class/${cls.id}/close-request-status`);
          return [cls.id, res.data || null] as const;
        } catch {
          return [cls.id, null] as const;
        }
      }),
    ).then((entries) => {
      if (cancelled) return;
      const next: Record<string, any> = {};
      entries.forEach(([id, data]) => {
        if (data) next[id] = data;
      });
      setCloseStatusByClassId(next);
    });
    return () => {
      cancelled = true;
    };
  }, [activeMainTab, teachingClasses]);

  // Modal Báo nghỉ & Dời lịch ca học (UC-CLI-15)
  const [leaveModalSession, setLeaveModalSession] = useState<any | null>(null);
  const [leaveReason, setLeaveReason] = useState<string>('Việc bận gia đình đột xuất');
  const [customLeaveReason, setCustomLeaveReason] = useState<string>('');
  const [makeupDate, setMakeupDate] = useState<string>('');
  const [makeupTime, setMakeupTime] = useState<string>('19:30');
  const [leaveWithMakeup, setLeaveWithMakeup] = useState<boolean>(true);
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);

  // Modal Đánh giá dạy thử (legacy Class.status === TRIAL)
  const [reviewingClass, setReviewingClass] = useState<any | null>(null);
  const [decision, setDecision] = useState<'ACCEPT' | 'REJECT_TUTOR' | 'REJECT_PARENT'>('ACCEPT');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Chế độ xem: Thời khóa biểu tuần hoặc Tổng hợp theo tháng
  const resolveViewMode = (qv: string | null): 'WEEKLY' | 'MONTHLY' => {
    if (forcedView === 'MONTHLY') return 'MONTHLY';
    if (qv === 'MONTHLY') return 'MONTHLY';
    return forcedView || 'WEEKLY';
  };
  const [viewMode, setViewModeState] = useState<'WEEKLY' | 'MONTHLY'>(() => resolveViewMode(queryView));
  useEffect(() => {
    setViewModeState(resolveViewMode(queryView));
  }, [queryView, forcedView]);
  const [selectedMonthYear, setSelectedMonthYear] = useState<{ month: number; year: number }>(() => {
    const now = new Date();
    return { month: now.getMonth() + 1, year: now.getFullYear() };
  });
  const [weekAnchorDate, setWeekAnchorDate] = useState<Date>(() => new Date());
  const [generatingMonth, setGeneratingMonth] = useState(false);
  const [detailSession, setDetailSession] = useState<any | null>(null);
  const [allClassesSessions, setAllClassesSessions] = useState<any[]>([]);
  const [selectedStudentFilter, setSelectedStudentFilter] = useState<string>(() => queryStudentId || 'ALL');
  const [selectedTutorIdFilter, setSelectedTutorIdFilter] = useState<string>('ALL');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('ALL');
  const [selectedTutorClassFilter, setSelectedTutorClassFilter] = useState<string>('ALL');
  const tutorRailRef = useRef<HTMLDivElement | null>(null);

  const formatGradeLabel = (raw?: string | null) => {
    const val = (raw || '').trim();
    if (!val) return '—';
    return /^lớp\s+/i.test(val) ? val : `Lớp ${val}`;
  };

  // Danh sách đơn nghỉ để nhận biết ca học đang chờ duyệt hoặc đã duyệt học bù
  const [studentLeaves, setStudentLeaves] = useState<any[]>([]);
  const [tutorLeaves, setTutorLeaves] = useState<any[]>([]);
  const [approvingTutorLeaveId, setApprovingTutorLeaveId] = useState<string | null>(null);

  const handleApproveTutorLeave = async (leaveId: string) => {
    setApprovingTutorLeaveId(leaveId);
    try {
      const res = await api.post(`/api/v1/leaves/tutor/${leaveId}/approve`);
      toast.success(res.data?.message || 'Đã duyệt đơn nghỉ & tạo lịch dạy bù!');
      setDetailSession(null);
      await fetchAllData();
      if (selectedClassId) await fetchSessionsForClass(selectedClassId);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể duyệt đơn xin nghỉ');
    } finally {
      setApprovingTutorLeaveId(null);
    }
  };

  const getSessionPendingLeave = (sessionId: string) => {
    const sLeave = studentLeaves.find((l) => l.sessionId === sessionId && l.status === 'PENDING');
    if (sLeave) return { type: 'STUDENT_PENDING', leave: sLeave };
    const tLeave = tutorLeaves.find((l) => l.sessionId === sessionId && l.status === 'PENDING');
    if (tLeave) return { type: 'TUTOR_PENDING', leave: tLeave };
    return null;
  };

  // Gom danh sách các con có lớp học đang học chính thức
  const studentsWithClasses = useMemo(() => {
    const map = new Map<string, { student: any; classes: any[] }>();
    (teachingClasses || []).forEach((cls: any) => {
      if (cls.student?.id) {
        if (!map.has(cls.student.id)) {
          map.set(cls.student.id, { student: cls.student, classes: [] });
        }
        map.get(cls.student.id)!.classes.push(cls);
      }
    });
    return Array.from(map.values());
  }, [teachingClasses]);

  const handleOpenDetailSession = (s: any, clsObj: any) => {
    if (clsObj?.id) {
      setSelectedClassId(clsObj.id);
    }
    setDetailSession({ ...s, classInfo: clsObj });
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('sessionId', s.id);
      return next;
    });
  };

  const handleBackToTimetable = () => {
    setDetailSession(null);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('sessionId');
      return next;
    });
  };

  useEffect(() => {
    if (!querySessionId) {
      if (detailSession) setDetailSession(null);
      return;
    }
    const pool = allClassesSessions.length > 0 ? allClassesSessions : sessions;
    const found = pool.find((s) => s.id === querySessionId);
    if (found) {
      const clsObj = found.classInfo || currentClass || teachingClasses.find((c: any) => c.id === found.classId);
      setDetailSession({ ...found, classInfo: clsObj });
    }
  }, [querySessionId, allClassesSessions, sessions, teachingClasses]);

  useEffect(() => {
    if (queryStudentId) {
      setSelectedStudentFilter(queryStudentId);
      const matched = teachingClasses.find((c: any) => c.student?.id === queryStudentId);
      if (matched) setSelectedClassId(matched.id);
    }
  }, [queryStudentId, teachingClasses]);

  useEffect(() => {
    if (!sessions || sessions.length === 0) return;
    const weekDays = getWeekDays(weekAnchorDate);
    const startKey = toLocalDateKey(weekDays[0]);
    const endKey = toLocalDateKey(weekDays[6]);
    const hasInCurrentWeek = sessions.some((s) => {
      const raw = s.scheduledTime || s.sessionDate;
      if (!raw) return false;
      const k = toLocalDateKey(raw);
      return k >= startKey && k <= endKey;
    });
    if (!hasInCurrentWeek) {
      const firstRaw = sessions[0]?.scheduledTime || sessions[0]?.sessionDate;
      if (firstRaw) setWeekAnchorDate(new Date(firstRaw));
    }
  }, [sessions]);

  const handleGenerateMonthlySessions = async (targetMonth?: number, targetYear?: number) => {
    if (!selectedClassId) return;
    const month = targetMonth || (viewMode === 'MONTHLY' ? selectedMonthYear.month : weekAnchorDate.getMonth() + 1);
    const year = targetYear || (viewMode === 'MONTHLY' ? selectedMonthYear.year : weekAnchorDate.getFullYear());
    setGeneratingMonth(true);
    try {
      const res = await api.post(`/api/v1/classes/${selectedClassId}/generate-monthly-sessions`, {
        month,
        year,
      });
      toast.success(res.data?.message || `Đã sinh lịch tháng ${month}/${year}`);
      await fetchSessionsForClass(selectedClassId);
      await fetchAllData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể sinh lịch tháng');
    } finally {
      setGeneratingMonth(false);
    }
  };

  const getWeekDays = (anchor: Date) => {
    const d = new Date(anchor);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day; // Monday start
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

  /**
   * Định dạng khung giờ học kèm thời lượng cố định (VD: 19:30 – 21:00 (90 phút))
   */
  const formatSessionTimeSlot = (session: any, classObj?: any): string => {
    const cls = classObj || session?.classInfo || currentClass;
    const raw = session?.scheduledTime || session?.sessionDate;
    const d = raw ? new Date(raw) : null;

    // 1. Nếu buổi học có sẵn slotStart và slotEnd
    if (session?.slotStart && session?.slotEnd) {
      const [sh, sm] = session.slotStart.split(':').map(Number);
      const [eh, em] = session.slotEnd.split(':').map(Number);
      const dur = (eh * 60 + em) - (sh * 60 + sm);
      return `${session.slotStart} – ${session.slotEnd} (${dur > 0 ? dur : 90} phút)`;
    }

    // 2. Tra cứu lịch cố định trong classSchedules
    if (d && !isNaN(d.getTime()) && cls?.classSchedules && cls.classSchedules.length > 0) {
      const dayOfWeek = d.getDay(); // 0: CN, 1: T2, 2: T3...
      const matchedSch = cls.classSchedules.find((cs: any) => {
        if (cs.dayOfWeek === 8 || cs.dayOfWeek === 0) return dayOfWeek === 0;
        return cs.dayOfWeek === dayOfWeek + 1;
      });
      if (matchedSch?.slotStart && matchedSch?.slotEnd) {
        const [sh, sm] = matchedSch.slotStart.split(':').map(Number);
        const [eh, em] = matchedSch.slotEnd.split(':').map(Number);
        const dur = (eh * 60 + em) - (sh * 60 + sm);
        return `${matchedSch.slotStart} – ${matchedSch.slotEnd} (${dur > 0 ? dur : 90} phút)`;
      }
    }

    // 3. Tính toán từ scheduledTime + thời lượng chuẩn (90 phút / 1.5h)
    if (d && !isNaN(d.getTime())) {
      const durationMinutes = cls?.tutorRequest?.sessionDuration
        ? Math.round(Number(cls.tutorRequest.sessionDuration) * 60)
        : 90;
      const startH = String(d.getHours()).padStart(2, '0');
      const startM = String(d.getMinutes()).padStart(2, '0');
      const endObj = new Date(d.getTime() + durationMinutes * 60 * 1000);
      const endH = String(endObj.getHours()).padStart(2, '0');
      const endM = String(endObj.getMinutes()).padStart(2, '0');
      return `${startH}:${startM} – ${endH}:${endM} (${durationMinutes} phút)`;
    }

    return '19:30 – 21:00 (90 phút)';
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [clsRes, revRes, leaveRes] = await Promise.allSettled([
        api.get('/api/v1/crm/parent/classes'),
        api.get('/api/v1/crm/parent/reviews'),
        api.get('/api/v1/leaves'),
      ]);

      if (leaveRes.status === 'fulfilled' && leaveRes.value.data) {
        setStudentLeaves(leaveRes.value.data.studentLeaves || []);
        setTutorLeaves(leaveRes.value.data.tutorLeaves || []);
      }

      const allCls = clsRes.status === 'fulfilled' ? clsRes.value.data || [] : [];
      if (allCls.length > 0) {
        Promise.allSettled(
          allCls.map((c: any) => api.get(`/api/v1/sessions?classId=${c.id}`))
        ).then((results) => {
          const merged: any[] = [];
          results.forEach((r, idx) => {
            if (r.status === 'fulfilled' && Array.isArray(r.value.data)) {
              r.value.data.forEach((s: any) => {
                merged.push({ ...s, classInfo: allCls[idx] });
              });
            }
          });
          setAllClassesSessions(merged);
        });
      }
      const teachings = allCls.filter((c: any) => c.status === 'TEACHING');
      const closeds = allCls.filter((c: any) => c.status === 'CLOSED');
      const trials = allCls.filter((c: any) => c.status === 'TRIAL' || c.status === 'DEPOSIT');

      setTeachingClasses(teachings);
      setClosedClasses(closeds);
      setTrialClasses(trials);
      if (revRes.status === 'fulfilled') setReviews(revRes.value.data || []);

      if (teachings.length > 0) {
        const uniqueStudents = Array.from(
          new Map(teachings.filter((c: any) => c.student?.id).map((c: any) => [c.student.id, c.student])).values()
        ) as any[];
        if (uniqueStudents.length === 1 && (!queryStudentId || queryStudentId === 'ALL')) {
          setSelectedStudentFilter(uniqueStudents[0].id);
        } else if (queryStudentId && teachings.some((c: any) => c.student?.id === queryStudentId)) {
          setSelectedStudentFilter(queryStudentId);
        }
        setSelectedClassIdState((prev) => (prev && teachings.some((c: any) => c.id === prev) ? prev : teachings[0].id));
        if (!queryTab) setActiveMainTabState('TEACHING');
      } else if (queryTab === 'TRIAL' && trials.length > 0) {
        setActiveMainTabState('TRIAL');
      } else {
        setSelectedClassIdState('');
        setActiveMainTabState('TEACHING');
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu lớp học', err);
      toast.error('Không thể tải dữ liệu lớp học');
    } finally {
      setLoading(false);
    }
  };

  const fetchSessionsForClass = async (classId: string) => {
    if (!classId) return;
    setSessionsLoading(true);
    try {
      const res = await api.get(`/api/v1/sessions?classId=${classId}`);
      setSessions(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách buổi học', err);
    } finally {
      setSessionsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchSessionsForClass(selectedClassId);
    } else {
      setSessions([]);
    }
  }, [selectedClassId]);

  const handleTabSwitch = (tab: 'TEACHING' | 'CLOSED' | 'TRIAL') => {
    setActiveMainTab(tab);
    if (tab === 'TEACHING' && teachingClasses.length > 0) {
      setSelectedClassId(teachingClasses[0].id);
    } else if (tab === 'CLOSED' && closedClasses.length > 0) {
      setSelectedClassId(closedClasses[0].id);
    }
  };

  const currentList = activeMainTab === 'CLOSED' ? closedClasses : teachingClasses;
  const currentClass = currentList.find((c) => c.id === selectedClassId);

  // Thống kê buổi học trong tháng & lũy kế (chuẩn 03-TheoDoiLopHoc.md)
  const sessionMetrics = useMemo(() => {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();
    const completed = sessions.filter((s) => s.status === 'CONFIRMED' || s.status === 'ATTENDED');
    const thisMonthCount = completed.filter((s) => {
      const d = new Date(s.scheduledTime);
      return d.getMonth() === curMonth && d.getFullYear() === curYear;
    }).length;
    return {
      totalCompleted: completed.length,
      thisMonthCount,
      attendedPending: sessions.filter((s) => s.status === 'ATTENDED').length,
      confirmed: sessions.filter((s) => s.status === 'CONFIRMED').length,
      scheduled: sessions.filter((s) => s.status === 'SCHEDULED').length,
      disputed: sessions.filter((s) => s.status === 'DISPUTED').length,
    };
  }, [sessions]);

  const classReviews = useMemo(
    () => reviews.filter((r) => r.classId === selectedClassId),
    [reviews, selectedClassId],
  );

  // Xác nhận buổi học
  const handleConfirmSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingSession) return;
    setReviewSubmitting(true);
    try {
      await api.post(`/api/v1/sessions/${reviewingSession.id}/confirm`, {
        rating: ratingScore,
        feedback: feedbackText || undefined,
      });
      toast.success('Đã xác nhận hoàn thành buổi học!');
      setReviewingSession(null);
      if (selectedClassId) await fetchSessionsForClass(selectedClassId);
      await fetchAllData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể xác nhận buổi học');
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Khiếu nại buổi học
  const handleDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputingSession || !disputeReasonText.trim()) return;
    setDisputeSubmitting(true);
    try {
      const res = await api.post(`/api/v1/sessions/${disputingSession.id}/dispute`, {
        reason: disputeReasonText.trim(),
      });
      toast.success(res.data?.message || 'Đã gửi khiếu nại tới trung tâm!');
      setDisputingSession(null);
      if (selectedClassId) await fetchSessionsForClass(selectedClassId);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi khiếu nại');
    } finally {
      setDisputeSubmitting(false);
    }
  };

  // Gửi đánh giá lớp/gia sư hoặc khiếu nại lớp (Review model)
  const handleClassReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentClass) return;
    if (classReviewModal.isComplaint && !classReviewComment.trim()) {
      toast.error('Vui lòng nhập nội dung khiếu nại chi tiết');
      return;
    }
    setClassReviewSubmitting(true);
    try {
      const res = await api.post('/api/v1/crm/parent/reviews', {
        classId: currentClass.id,
        rating: classReviewModal.isComplaint ? 1 : classReviewRating,
        comment: classReviewComment.trim() || undefined,
        isComplaint: classReviewModal.isComplaint,
      });
      toast.success(res.data?.message || 'Đã gửi phản hồi thành công!');
      setClassReviewModal({ open: false, isComplaint: false });
      setClassReviewComment('');
      setClassReviewRating(5);
      await fetchAllData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi phản hồi');
    } finally {
      setClassReviewSubmitting(false);
    }
  };

  // Báo nghỉ & dời lịch
  const openLeaveModal = (session: any) => {
    setLeaveModalSession(session);
    setLeaveReason('Việc bận gia đình đột xuất');
    setCustomLeaveReason('');
    setLeaveWithMakeup(true);
    setMakeupDate(addDaysToDateKey(new Date(), 3));
    setMakeupTime('19:30');
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveModalSession) return;
    if (leaveModalSession.scheduledTime && new Date(leaveModalSession.scheduledTime).getTime() <= Date.now()) {
      toast.error('Không thể xin nghỉ cho buổi học đã qua hoặc đang diễn ra');
      return;
    }
    if (leaveWithMakeup && !makeupDate) {
      toast.error('Vui lòng chọn ngày học bù hoặc chuyển sang "Nghỉ không học bù"');
      return;
    }
    if (leaveWithMakeup) {
      const proposedDt = new Date(`${makeupDate}T${makeupTime}:00`);
      if (isNaN(proposedDt.getTime()) || proposedDt.getTime() <= Date.now()) {
        toast.error('Ngày giờ đề xuất học bù phải nằm ở tương lai');
        return;
      }
    }
    const finalReason = leaveReason === 'OTHER' ? customLeaveReason.trim() : leaveReason;
    if (!finalReason) {
      toast.error('Vui lòng nhập lý do xin nghỉ');
      return;
    }
    setLeaveSubmitting(true);
    try {
      const rescheduledTo = leaveWithMakeup
        ? new Date(`${makeupDate}T${makeupTime}:00`).toISOString()
        : undefined;
      await api.post('/api/v1/leaves/student', {
        sessionId: leaveModalSession.id,
        reason: finalReason,
        ...(rescheduledTo ? { rescheduledTo } : {}),
      });
      toast.success(
        leaveWithMakeup
          ? 'Đã gửi đơn báo nghỉ và đề xuất lịch học bù tới gia sư!'
          : 'Đã gửi đơn báo nghỉ (không học bù) tới gia sư!',
      );
      setLeaveModalSession(null);
      if (selectedClassId) await fetchSessionsForClass(selectedClassId);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi đơn báo nghỉ');
    } finally {
      setLeaveSubmitting(false);
    }
  };

  // Đánh giá dạy thử qua luồng chuẩn /tutor-requests/:id/evaluate-trial
  const handleLegacyReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingClass) return;
    if (!reviewingClass.tutorRequestId) {
      toast.error('Vui lòng vào mục "Yêu cầu tìm gia sư" để đánh giá buổi dạy thử.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/api/v1/tutor-requests/${reviewingClass.tutorRequestId}/evaluate-trial`, {
        passed: decision === 'ACCEPT',
        comment: decision !== 'ACCEPT' ? reason : 'Đạt yêu cầu',
      });
      toast.success(res.data?.message || 'Đã gửi đánh giá dạy thử!');
      setReviewingClass(null);
      await fetchAllData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Đánh giá dạy thử thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTemplate
      title="Theo Dõi Lớp Học Chính Thức"
      subtitle="Xem thời khóa biểu, nhật ký buổi học của gia sư, báo nghỉ/học bù và gửi đánh giá hoặc khiếu nại"
      badge="Phụ Huynh"
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {/* MÀN HÌNH CHI TIẾT BUỔI HỌC & LỚP HỌC (Dedicated Detail Screen) */}
        {detailSession ? (() => {
          const detailClass = detailSession.classInfo || currentClass || teachingClasses.find((c: any) => c.id === detailSession.classId);
          const schedDate = new Date(detailSession.scheduledTime || detailSession.sessionDate);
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
            detailSession.status === 'CANCELLED' ||
            detailSession.status === 'ABSENT' ||
            detailSession.status === 'RESCHEDULED' ||
            detailSession.status === 'POSTPONED' ||
            detailSession.status === 'CANCELLED_BY_TUTOR' ||
            detailSession.status === 'CANCELLED_BY_STUDENT';

          const statusBadge = pendingLeave?.type === 'STUDENT_PENDING' ? (
            <span className="px-3 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <Clock size={14} /> Chờ gia sư duyệt nghỉ & dời lịch
            </span>
          ) : pendingLeave?.type === 'TUTOR_PENDING' ? (
            <span className="px-3 py-1 bg-purple-100 text-purple-800 border border-purple-300 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <AlertTriangle size={14} /> Gia sư xin nghỉ (Chờ bạn duyệt)
            </span>
          ) : isMakeup ? (
            <span className="px-3 py-1 bg-purple-100 text-purple-800 border border-purple-200 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              Buổi dạy bù
            </span>
          ) : isConfirmed ? (
            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} /> Đã hoàn thành
            </span>
          ) : isAttended ? (
            <span className="px-3 py-1 bg-amber-100 text-amber-800 border border-amber-200 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <Clock size={14} /> Chờ bạn xác nhận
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

          const feeNumber = detailClass?.hourlyRate || detailClass?.tutorRequest?.hourlyRate || 200000;

          return (
            <div className="space-y-5 animate-in fade-in">
              {/* Banner trạng thái xin nghỉ & dời lịch nếu có */}
              {pendingLeave?.type === 'STUDENT_PENDING' && (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-900 shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <Clock size={18} className="text-amber-600 shrink-0" />
                    <div>
                      <strong className="block text-sm">Đơn báo nghỉ & dời lịch đang chờ gia sư phản hồi</strong>
                      <span className="text-slate-600">
                        Bạn đã gửi yêu cầu nghỉ với lý do: <em>"{pendingLeave.leave?.reason}"</em>.
                        Lịch học bù đề xuất:{' '}
                        <strong className="text-amber-800">
                          {pendingLeave.leave?.rescheduledTo ? formatDateTime(pendingLeave.leave.rescheduledTo) : 'Chờ thỏa thuận'}
                        </strong>
                      </span>
                    </div>
                  </div>
                  <Link
                    to="/client/leaves"
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shrink-0 transition-all inline-flex items-center gap-1"
                  >
                    Xem đơn nghỉ &rarr;
                  </Link>
                </div>
              )}

              {pendingLeave?.type === 'TUTOR_PENDING' && (
                <div className="bg-purple-50 border border-purple-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-purple-900 shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle size={18} className="text-purple-600 shrink-0" />
                    <div>
                      <strong className="block text-sm">Gia sư xin phép nghỉ ca học này</strong>
                      <span className="text-slate-600">
                        Lý do: <em>"{pendingLeave.leave?.reason}"</em>.
                        Lịch dạy bù gia sư đề xuất:{' '}
                        <strong className="text-purple-800">
                          {pendingLeave.leave?.rescheduleSuggested ? formatDateTime(pendingLeave.leave.rescheduleSuggested) : 'Chờ thỏa thuận'}
                        </strong>
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={approvingTutorLeaveId === pendingLeave.leave?.id}
                      onClick={() => handleApproveTutorLeave(pendingLeave.leave.id)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Check size={13} />
                      {approvingTutorLeaveId === pendingLeave.leave?.id ? 'Đang duyệt...' : 'Đồng ý lịch bù'}
                    </button>
                    <Link
                      to="/client/leaves"
                      className="px-3 py-1.5 bg-white border border-purple-300 hover:bg-purple-100 text-purple-800 font-bold rounded-xl transition-all inline-flex items-center gap-1"
                    >
                      Chi tiết &rarr;
                    </Link>
                  </div>
                </div>
              )}
              {/* Thanh điều hướng quay lại & Tiêu đề buổi học */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleBackToTimetable}
                    className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                  >
                    <ArrowLeft size={15} /> Quay lại Thời khóa biểu tuần
                  </button>
                  <div>
                    <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {detailClass?.tutorRequest?.subject || 'Lớp học'} • Bé {detailClass?.student?.fullName || 'Học sinh'}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                      Chi Tiết Ca Học
                    </h3>
                  </div>
                </div>
                <div>{statusBadge}</div>
              </div>

              {/* Card 1: Thông tin cụ thể của ca học này */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 space-y-4">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Clock size={16} className="text-indigo-600" /> Thông tin ca học
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 text-[11px] block font-medium">Thời gian học</span>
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
                      {detailClass?.student?.fullName}
                    </strong>
                    <span className="text-slate-500 font-medium block">
                      Khối {detailClass?.student?.grade || detailClass?.tutorRequest?.grade || 'Lớp học'}
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 text-[11px] block font-medium">Gia sư phụ trách</span>
                    <div className="flex items-center justify-between gap-1">
                      <strong className="text-indigo-700 text-sm block truncate">
                        {detailClass?.tutor?.fullName || 'Gia sư'}
                      </strong>
                      {detailClass?.tutor?.ratingAvg && (
                        <span className="text-[11px] font-bold text-amber-600 inline-flex items-center gap-0.5 shrink-0">
                          <Star size={11} fill="#d97706" /> {Number(detailClass.tutor.ratingAvg).toFixed(1)}
                        </span>
                      )}
                    </div>
                    {(detailClass?.tutor?.user?.phone || detailClass?.tutor?.phone) && (
                      <a
                        href={`tel:${detailClass.tutor.user?.phone || detailClass.tutor?.phone}`}
                        className="text-[11px] text-slate-600 hover:text-indigo-600 inline-flex items-center gap-1 font-semibold"
                      >
                        <Phone size={11} /> {detailClass.tutor.user?.phone || detailClass.tutor?.phone}
                      </a>
                    )}
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 text-[11px] block font-medium">Học phí ca này</span>
                    <strong className="text-emerald-700 text-sm block">
                      {Number(feeNumber).toLocaleString('vi-VN')} đ/buổi
                    </strong>
                    <span className="text-slate-400 text-[10px] block">
                      Thanh toán trực tiếp cuối tháng
                    </span>
                  </div>
                </div>

                {/* Nhật ký bài giảng & Ghi chú của gia sư */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <MessageSquare size={14} className="text-indigo-600" />
                    <span>Nhật ký bài học & Nhận xét của gia sư:</span>
                  </div>
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed min-h-[60px]">
                    {detailSession.tutorNotes || detailSession.lessonSummary ? (
                      <p className="whitespace-pre-line">{detailSession.tutorNotes || detailSession.lessonSummary}</p>
                    ) : isScheduled ? (
                      <p className="text-slate-400 italic">
                        Buổi học chưa diễn ra. Sau khi buổi dạy kết thúc, gia sư sẽ ghi chép nội dung bài giảng, mức độ tiếp thu và bài tập về nhà tại đây.
                      </p>
                    ) : (
                      <p className="text-slate-400 italic">
                        Gia sư chưa ghi nhận chi tiết nội dung bài học cho ca này.
                      </p>
                    )}
                  </div>
                </div>

                {/* Đánh giá của phụ huynh nếu ca đã hoàn thành */}
                {isConfirmed && (detailSession.parentRating || detailSession.parentFeedback) && (
                  <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
                    <div className="font-bold flex items-center gap-1">
                      <Star size={13} className="fill-amber-400 text-amber-400" />
                      <span>Đánh giá của bạn: {'★'.repeat(detailSession.parentRating || 5)} ({detailSession.parentRating || 5}/5 sao)</span>
                    </div>
                    {detailSession.parentFeedback && (
                      <p className="text-emerald-800">{detailSession.parentFeedback}</p>
                    )}
                  </div>
                )}

                {/* Khiếu nại nếu có */}
                {isDisputed && detailSession.disputeReason && (
                  <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-800">
                    <strong>Lý do khiếu nại:</strong> {detailSession.disputeReason}
                  </div>
                )}

                {/* Thao tác của Phụ huynh cho ca học này */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="text-xs text-slate-500">
                    {isAttended && 'Gia sư đã điểm danh buổi dạy này. Vui lòng xác nhận hoàn thành hoặc gửi khiếu nại nếu có sai sót.'}
                    {isScheduled && 'Cần dời lịch hoặc có việc bận? Bạn có thể gửi đơn báo nghỉ trước ca học tối thiểu 4 tiếng.'}
                    {isConfirmed && '✓ Ca học đã được xác nhận hoàn thành vào sổ học tập của con.'}
                  </div>
                  <div className="flex items-center gap-2">
                    {isAttended && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setDisputingSession(detailSession);
                            setDisputeReasonText('');
                          }}
                          className="px-3.5 py-2 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl cursor-pointer shadow-xs inline-flex items-center gap-1.5"
                        >
                          <ShieldAlert size={14} /> Khiếu nại buổi học
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReviewingSession(detailSession);
                            setRatingScore(5);
                            setFeedbackText('');
                          }}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs inline-flex items-center gap-1.5"
                        >
                          <Check size={14} /> Xác nhận buổi học & Đánh giá
                        </button>
                      </>
                    )}

                    {isScheduled &&
                      detailSession.scheduledTime &&
                      new Date(detailSession.scheduledTime).getTime() > Date.now() && (
                      <button
                        type="button"
                        onClick={() => openLeaveModal(detailSession)}
                        className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-bold rounded-xl cursor-pointer shadow-xs inline-flex items-center gap-1.5"
                      >
                        <Calendar size={14} /> Báo nghỉ & Dời lịch ca này
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })() : (
          /* MÀN HÌNH CHÍNH: THỜI KHÓA BIỂU & ĐIỂM DANH */
          loading ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 py-16 text-slate-400 text-xs flex flex-col items-center gap-3">
              <Loader size={24} className="animate-spin text-indigo-600" />
              <span>Đang tải danh sách lớp học...</span>
            </div>
          ) : activeMainTab === 'TRIAL' ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-800">Lớp dạy thử cần đánh giá ({trialClasses.length})</h3>
                <button
                  type="button"
                  onClick={() => handleTabSwitch('TEACHING')}
                  className="text-xs text-indigo-600 font-semibold hover:underline"
                >
                  ← Quay lại lớp chính thức
                </button>
              </div>
              <div className="space-y-3">
                {trialClasses.map((cls) => (
                  <div
                    key={cls.id}
                    className="p-4 bg-slate-50 border border-slate-200/70 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                  >
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">
                        {cls.tutorRequest?.subject || 'Môn học'} — Bé {cls.student?.fullName}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Gia sư: <strong className="text-indigo-600">{cls.tutor?.fullName || 'Chưa rõ'}</strong> • Học phí:{' '}
                        {Number(cls.hourlyRate).toLocaleString('vi-VN')} đ/buổi
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setReviewingClass(cls);
                        setDecision('ACCEPT');
                        setReason('');
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Đánh giá dạy thử
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : currentList.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-12 text-center space-y-3">
              <BookOpen size={42} className="mx-auto text-slate-300" />
              <h4 className="text-sm font-bold text-slate-800">
                {activeMainTab === 'CLOSED'
                  ? 'Chưa có lớp học nào đã kết thúc'
                  : 'Hiện không có lớp học nào đang diễn ra'}
              </h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {activeMainTab === 'CLOSED'
                  ? 'Các lớp đã kết thúc hoặc ngừng học sẽ được lưu lịch sử đối soát tại đây.'
                  : 'Lớp học đang diễn ra sẽ hiển thị tại đây sau khi bạn chốt lịch học chính thức trong mục Yêu cầu tìm gia sư.'}
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                {closedClasses.length > 0 && (
                  <Link
                    to="/client/classes"
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                  >
                    Xem Danh sách lớp học
                  </Link>
                )}
                <Link
                  to="/client/requests"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm inline-flex items-center gap-1.5"
                >
                  Xem Yêu cầu tìm gia sư &rarr;
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* THANH ĐIỀU KHIỂN: 3 DROPDOWN ĐỘC LẬP (HỌC SINH • GIA SƯ • MÔN HỌC) */}
              {(() => {
                const activeSourceClasses = activeMainTab === 'CLOSED' ? closedClasses : teachingClasses;

                // Option Gia sư (gom theo tutor.id để 1 GS dạy nhiều con chỉ hiện 1 dòng)
                const tutorMap = new Map<string, { id: string; name: string; count: number }>();
                activeSourceClasses
                  .filter((c: any) => (selectedStudentFilter === 'ALL' ? true : c.student?.id === selectedStudentFilter))
                  .forEach((c: any) => {
                    const tid = c.tutor?.id;
                    if (!tid) return;
                    const existing = tutorMap.get(tid);
                    if (existing) existing.count += 1;
                    else tutorMap.set(tid, { id: tid, name: c.tutor?.fullName || 'Gia sư', count: 1 });
                  });
                const tutorOptions = Array.from(tutorMap.values());

                // Option Môn học
                const subjectMap = new Map<string, number>();
                activeSourceClasses
                  .filter((c: any) => {
                    if (selectedStudentFilter !== 'ALL' && c.student?.id !== selectedStudentFilter) return false;
                    if (selectedTutorIdFilter !== 'ALL' && c.tutor?.id !== selectedTutorIdFilter) return false;
                    return true;
                  })
                  .forEach((c: any) => {
                    const subj = (c.tutorRequest?.subject || '').trim();
                    if (!subj) return;
                    subjectMap.set(subj, (subjectMap.get(subj) || 0) + 1);
                  });
                const subjectOptions = Array.from(subjectMap.entries());

                const hasActiveFilters =
                  selectedStudentFilter !== 'ALL' ||
                  selectedTutorIdFilter !== 'ALL' ||
                  selectedSubjectFilter !== 'ALL' ||
                  selectedTutorClassFilter !== 'ALL';

                return (
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">
                          {activeMainTab === 'CLOSED'
                            ? 'Lớp Học Đã Kết Thúc'
                            : viewMode === 'MONTHLY'
                              ? 'Tổng Hợp Học Phí Theo Tháng'
                              : 'Lịch Học & Điểm Danh Theo Tuần'}
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {activeMainTab === 'CLOSED'
                            ? 'Xem lại lịch sử các lớp học đã hoàn tất hoặc kết thúc'
                            : viewMode === 'MONTHLY'
                              ? 'Đối soát số buổi đã xác nhận và tổng học phí theo tháng của từng con'
                              : 'Theo dõi thời khóa biểu tuần, xác nhận buổi học và quản lý gia sư phụ trách'}
                        </p>
                      </div>
                      {currentClass?.status === 'TEACHING' && (
                        <button
                          type="button"
                          onClick={() => handleGenerateMonthlySessions()}
                          disabled={generatingMonth}
                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold rounded-xl cursor-pointer transition-all disabled:opacity-50 self-start sm:self-center shrink-0"
                        >
                          {generatingMonth
                            ? 'Đang sinh lịch...'
                            : viewMode === 'MONTHLY'
                              ? `+ Sinh lịch tháng ${selectedMonthYear.month}/${selectedMonthYear.year}`
                              : `+ Sinh lịch tháng ${weekAnchorDate.getMonth() + 1}/${weekAnchorDate.getFullYear()}`}
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      {/* 1. Dropdown Học sinh */}
                      <select
                        aria-label="Lọc theo học sinh"
                        value={selectedStudentFilter}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSelectedStudentFilter(val);
                          setSelectedTutorIdFilter('ALL');
                          setSelectedSubjectFilter('ALL');
                          setSelectedTutorClassFilter('ALL');
                          if (val === 'ALL') {
                            if (activeSourceClasses.length > 0) setSelectedClassId(activeSourceClasses[0].id);
                          } else {
                            const found = studentsWithClasses.find((item) => item.student.id === val);
                            if (found && found.classes.length > 0) {
                              setSelectedClassId(found.classes[0].id);
                            }
                          }
                        }}
                        className="px-3 py-2 bg-slate-50 hover:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl text-xs font-semibold text-slate-800 outline-none cursor-pointer transition-all"
                      >
                        <option value="ALL">
                          Tất cả học sinh ({studentsWithClasses.length})
                        </option>
                        {studentsWithClasses.map(({ student, classes }) => (
                          <option key={student.id} value={student.id}>
                            Bé {student.fullName} ({classes.length} lớp)
                          </option>
                        ))}
                      </select>

                      {/* 2. Dropdown Gia sư (gom theo tutor.id) */}
                      <select
                        aria-label="Lọc theo gia sư"
                        value={selectedTutorIdFilter}
                        onChange={(e) => {
                          setSelectedTutorIdFilter(e.target.value);
                          setSelectedSubjectFilter('ALL');
                          setSelectedTutorClassFilter('ALL');
                        }}
                        className="px-3 py-2 bg-slate-50 hover:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl text-xs font-semibold text-slate-800 outline-none cursor-pointer transition-all"
                      >
                        <option value="ALL">
                          Tất cả gia sư ({tutorOptions.length})
                        </option>
                        {tutorOptions.map((t) => (
                          <option key={t.id} value={t.id}>
                            GS. {t.name} ({t.count} lớp)
                          </option>
                        ))}
                      </select>

                      {/* 3. Dropdown Môn học */}
                      {subjectOptions.length > 1 && (
                        <select
                          aria-label="Lọc theo môn học"
                          value={selectedSubjectFilter}
                          onChange={(e) => {
                            setSelectedSubjectFilter(e.target.value);
                            setSelectedTutorClassFilter('ALL');
                          }}
                          className="px-3 py-2 bg-slate-50 hover:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl text-xs font-semibold text-slate-800 outline-none cursor-pointer transition-all"
                        >
                          <option value="ALL">
                            Tất cả môn ({subjectOptions.length})
                          </option>
                          {subjectOptions.map(([subj, count]) => (
                            <option key={subj} value={subj}>
                              {subj} ({count})
                            </option>
                          ))}
                        </select>
                      )}

                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStudentFilter('ALL');
                            setSelectedTutorIdFilter('ALL');
                            setSelectedSubjectFilter('ALL');
                            setSelectedTutorClassFilter('ALL');
                          }}
                          className="px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer transition-colors"
                        >
                          Xóa lọc
                        </button>
                      )}

                      {trialClasses.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleTabSwitch('TRIAL')}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 inline-flex items-center gap-1"
                        >
                          <Star size={13} /> Chờ đánh giá dạy thử ({trialClasses.length})
                        </button>
                      )}
                    </div>
                    </div>
                  </div>
                );
              })()}

              {/* DANH SÁCH GIA SƯ ĐANG PHỤ TRÁCH (Mỗi thẻ lớp tự quản lý trạng thái yêu cầu hủy / đổi GS riêng) */}
              {(() => {
                const studentClasses = (activeMainTab === 'CLOSED' ? closedClasses : teachingClasses).filter((c: any) => {
                  if (selectedStudentFilter !== 'ALL' && c.student?.id !== selectedStudentFilter) return false;
                  if (selectedTutorIdFilter !== 'ALL' && c.tutor?.id !== selectedTutorIdFilter) return false;
                  if (selectedSubjectFilter !== 'ALL' && (c.tutorRequest?.subject || '').trim() !== selectedSubjectFilter) return false;
                  return true;
                });
                if (studentClasses.length === 0) return null;

                return (
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="text-xs font-bold text-slate-700 flex items-center gap-2">
                        <BookOpen size={15} className={activeMainTab === 'CLOSED' ? 'text-slate-500' : 'text-indigo-600'} />
                        <span>
                          {activeMainTab === 'CLOSED'
                            ? `Lớp học đã kết thúc (${studentClasses.length} lớp)`
                            : `Gia sư đang phụ trách (${studentClasses.length} lớp)`}
                        </span>
                        <span className="text-[11px] font-normal text-slate-400">
                          • Bấm vào thẻ để lọc riêng lịch &amp; học phí
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {selectedTutorClassFilter !== 'ALL' && (
                          <button
                            type="button"
                            onClick={() => setSelectedTutorClassFilter('ALL')}
                            className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                          >
                            Xem tất cả ({studentClasses.length})
                          </button>
                        )}
                        {studentClasses.length > 2 && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label="Kéo trái"
                              onClick={() => tutorRailRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}
                              className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-indigo-300 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                            >
                              <ChevronLeft size={15} />
                            </button>
                            <button
                              type="button"
                              aria-label="Kéo phải"
                              onClick={() => tutorRailRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
                              className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-indigo-300 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                            >
                              <ChevronRight size={15} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      ref={tutorRailRef}
                      className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
                    >
                      {studentClasses.map((cls: any) => {
                        const isFiltered = selectedTutorClassFilter === cls.id;
                        const fee = Number(cls.hourlyRate || cls.tutorRequest?.hourlyRate || 200000);
                        const phone = cls.tutor?.user?.phone || cls.tutor?.phone;

                        return (
                          <div
                            key={cls.id}
                            onClick={() => {
                              setSelectedClassId(cls.id);
                              setSelectedTutorClassFilter((prev) => (prev === cls.id ? 'ALL' : cls.id));
                            }}
                            className={`w-[285px] sm:w-[300px] shrink-0 snap-start p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                              isFiltered
                                ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-500/20 shadow-xs'
                                : 'bg-slate-50/70 border-slate-200/80 hover:border-indigo-300 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-xs font-extrabold text-slate-900 truncate">
                                  {cls.tutorRequest?.subject || 'Môn học'}{' '}
                                  <span className="font-semibold text-slate-500">
                                    ({formatGradeLabel(cls.student?.grade || cls.tutorRequest?.grade)})
                                  </span>
                                </div>
                                {selectedStudentFilter === 'ALL' && cls.student?.fullName && (
                                  <div className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                                    Bé {cls.student.fullName}
                                  </div>
                                )}
                                <div className="text-xs font-bold text-indigo-700 mt-0.5 flex items-center gap-1.5">
                                  <span className="truncate">GS. {cls.tutor?.fullName || 'Gia sư'}</span>
                                  {cls.tutor?.ratingAvg && (
                                    <span className="text-[11px] font-bold text-amber-600 inline-flex items-center gap-0.5 shrink-0">
                                      <Star size={11} fill="#d97706" /> {Number(cls.tutor.ratingAvg).toFixed(1)}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-1 shrink-0">
                                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg">
                                  {fee.toLocaleString('vi-VN')} đ
                                </span>
                                {cls.status === 'CLOSED' && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-600">
                                    Đã kết thúc
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/70 text-[11px]">
                              {phone ? (
                                <a
                                  href={`tel:${phone}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-slate-600 hover:text-indigo-600 font-semibold inline-flex items-center gap-1"
                                >
                                  <Phone size={11} /> {phone}
                                </a>
                              ) : (
                                <span className="text-slate-400">Chưa có SĐT</span>
                              )}
                            </div>

                            {cls.status === 'TEACHING' && (() => {
                              const clsCloseStatus = closeStatusByClassId[cls.id];
                              if (clsCloseStatus?.hasPending) {
                                const isReplace = clsCloseStatus.requestType === 'REPLACE_TUTOR';
                                const tDec = clsCloseStatus.claim?.tutorDecision;
                                return (
                                  <div
                                    className={`pt-2 border-t border-slate-200/70 space-y-1.5 text-[11px]`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div
                                      className={`p-2 rounded-lg border space-y-1 ${
                                        tDec === 'AGREED'
                                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                          : tDec === 'DISPUTED'
                                            ? 'bg-rose-50 border-rose-200 text-rose-900'
                                            : 'bg-amber-50 border-amber-200 text-amber-900'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-1.5">
                                        <span className="font-bold truncate">
                                          {isReplace ? 'Đang đổi GS' : 'Đang hủy lớp'} •{' '}
                                          {tDec === 'AGREED'
                                            ? 'GS đồng ý'
                                            : tDec === 'DISPUTED'
                                              ? 'GS phản đối'
                                              : 'Chờ GS xác nhận'}
                                        </span>
                                        <button
                                          type="button"
                                          disabled={withdrawingClose}
                                          onClick={() => setWithdrawTargetClass(cls)}
                                          className="px-2 py-0.5 bg-white hover:bg-slate-50 border border-black/15 text-slate-700 rounded font-bold cursor-pointer shrink-0"
                                        >
                                          Rút lại
                                        </button>
                                      </div>
                                      {clsCloseStatus.claim?.reason && (
                                        <p className="text-[10px] opacity-85 line-clamp-2" title={clsCloseStatus.claim.reason}>
                                          Lý do: {clsCloseStatus.claim.reason}
                                        </p>
                                      )}
                                      {clsCloseStatus.claim?.tutorNote && (
                                        <p className="text-[10px] italic opacity-90 line-clamp-2" title={clsCloseStatus.claim.tutorNote}>
                                          GS: “{clsCloseStatus.claim.tutorNote}”
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                );
                              }
                              return (
                                <div className="pt-1.5 border-t border-slate-200/70 flex justify-end" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedClassId(cls.id);
                                      setSupportTargetClass(cls);
                                      setSupportRequestType('CLOSE_CLASS');
                                      setWarrantyReason('');
                                      setSupportPolicyOpen(true);
                                    }}
                                    className="px-2.5 py-1 bg-rose-50/70 hover:bg-rose-100 text-rose-700 border border-rose-200/80 rounded-lg text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 transition-colors"
                                  >
                                    <AlertTriangle size={11} /> Hủy lớp / Đổi GS
                                  </button>
                                </div>
                              );
                            })()}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* BẢNG THỜI KHÓA BIỂU TUẦN HOẶC DANH SÁCH */}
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
                      {/* Thanh tuần & Điều hướng ngày */}
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                        <div className="text-xs font-bold text-slate-700">
                          Tuần: <span className="text-indigo-700">{formatDate(weekDays[0])}</span> – <span className="text-indigo-700">{formatDate(weekDays[6])}</span>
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
                              <th className="w-20 p-2.5 font-bold border-r border-slate-200 text-center">Ca học</th>
                              {weekDays.map((d, idx) => (
                                <th key={idx} className="p-2 font-bold border-r last:border-r-0 border-slate-200 text-center">
                                  <div>{dayNames[idx]}</div>
                                  <div className="text-[11px] font-semibold text-slate-500">
                                    {formatDate(d)}
                                  </div>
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
                                  const sourceList = (
                                    allClassesSessions.length > 0 ? allClassesSessions : sessions
                                  ).filter((s) => {
                                    const clsObj = s.classInfo || currentClass;
                                    if (selectedStudentFilter !== 'ALL' && clsObj?.student?.id !== selectedStudentFilter) return false;
                                    if (selectedTutorIdFilter !== 'ALL' && clsObj?.tutor?.id !== selectedTutorIdFilter) return false;
                                    if (selectedSubjectFilter !== 'ALL' && (clsObj?.tutorRequest?.subject || '').trim() !== selectedSubjectFilter) return false;
                                    if (selectedTutorClassFilter !== 'ALL' && s.classId !== selectedTutorClassFilter && clsObj?.id !== selectedTutorClassFilter) return false;
                                    return true;
                                  });
                                  const cellSessions = sourceList.filter((s) => {
                                    const rawDate = s.scheduledTime || s.sessionDate;
                                    if (!rawDate) return false;
                                    const dObj = new Date(rawDate);
                                    const sDate = toLocalDateKey(dObj);
                                    const timeStr =
                                      s.slotStart ||
                                      `${String(dObj.getHours()).padStart(2, '0')}:${String(dObj.getMinutes()).padStart(2, '0')}`;
                                    return sDate === dayKey && getShiftFromTime(timeStr) === shift.key;
                                  });

                                  return (
                                    <td key={idx} className="p-1.5 align-top border-r last:border-r-0 border-slate-200 min-h-[88px] h-24 bg-white">
                                      <div className="space-y-1.5">
                                        {cellSessions.map((s) => {
                                          const clsObj = s.classInfo || currentClass;
                                          const pendingLeave = getSessionPendingLeave(s.id);
                                          const isConfirmed = s.status === 'CONFIRMED';
                                          const isAttended = s.status === 'ATTENDED';
                                          const isMakeup =
                                            s.status === 'MAKEUP' ||
                                            s.isMakeup ||
                                            Boolean(s.tutorNotes?.includes('Dạy bù') || s.lessonSummary?.includes('Dạy bù'));
                                          const isCancelled =
                                            s.status === 'CANCELLED' ||
                                            s.status === 'ABSENT' ||
                                            s.status === 'RESCHEDULED' ||
                                            s.status === 'POSTPONED' ||
                                            s.status === 'CANCELLED_BY_TUTOR' ||
                                            s.status === 'CANCELLED_BY_STUDENT';
                                          const cardStyle = pendingLeave?.type === 'STUDENT_PENDING'
                                            ? 'bg-amber-50 border-amber-300 text-amber-900 ring-1 ring-amber-400'
                                            : pendingLeave?.type === 'TUTOR_PENDING'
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
                                              onClick={() => handleOpenDetailSession(s, clsObj)}
                                              className={`p-2 rounded-lg border text-[11px] space-y-0.5 cursor-pointer hover:shadow-md transition-all ${cardStyle}`}
                                            >
                                              <div className="font-bold truncate">
                                                {clsObj?.tutorRequest?.subject || 'Buổi học'} • {clsObj?.student?.fullName || ''}
                                              </div>
                                              <div className="text-[10px] opacity-90 font-medium">
                                                {formatSessionTimeSlot(s, clsObj)}
                                              </div>
                                              <div className="text-[10px] opacity-85 truncate">
                                                GS: {clsObj?.tutor?.fullName || 'Gia sư'}
                                              </div>
                                              <div className="flex items-center justify-between pt-0.5">
                                                <span className="font-bold text-[10px]">
                                                  {pendingLeave?.type === 'STUDENT_PENDING'
                                                    ? 'Chờ duyệt nghỉ'
                                                    : pendingLeave?.type === 'TUTOR_PENDING'
                                                    ? 'GS xin nghỉ'
                                                    : isMakeup
                                                    ? 'Dạy bù'
                                                    : isConfirmed
                                                    ? 'Hoàn thành'
                                                    : isAttended
                                                    ? 'Chờ xác nhận'
                                                    : isCancelled
                                                    ? (s.status === 'CANCELLED_BY_TUTOR' ? 'Gia sư nghỉ' : 'Gia đình nghỉ')
                                                    : 'Lịch sắp tới'}
                                                </span>
                                                <span className="text-[9px] font-semibold text-indigo-600 underline">
                                                  Chi tiết →
                                                </span>
                                              </div>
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

                      {/* Chú thích màu sắc */}
                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 pt-1">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded bg-emerald-200 border border-emerald-400" /> Đã hoàn thành
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded bg-amber-200 border border-amber-400" /> Chờ bạn xác nhận
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded bg-sky-200 border border-sky-400" /> Lịch sắp tới
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded bg-rose-200 border border-rose-400" /> Hoãn / Dời lịch
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded bg-purple-200 border border-purple-400" /> Dạy bù
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* CHẾ ĐỘ XEM TỔNG HỢP THEO THÁNG (MONTHLY SUMMARY VIEW) */}
                {viewMode === 'MONTHLY' && (() => {
                  const { month, year } = selectedMonthYear;

                  // Lọc nguồn dữ liệu theo học sinh & gia sư được chọn
                  const sourceList = (allClassesSessions.length > 0 ? allClassesSessions : sessions).filter((s) => {
                    const clsObj = s.classInfo || currentClass;
                    if (selectedStudentFilter !== 'ALL' && clsObj?.student?.id !== selectedStudentFilter) return false;
                    if (selectedTutorIdFilter !== 'ALL' && clsObj?.tutor?.id !== selectedTutorIdFilter) return false;
                    if (selectedSubjectFilter !== 'ALL' && (clsObj?.tutorRequest?.subject || '').trim() !== selectedSubjectFilter) return false;
                    if (selectedTutorClassFilter !== 'ALL' && s.classId !== selectedTutorClassFilter && clsObj?.id !== selectedTutorClassFilter) return false;
                    return true;
                  });

                  // Lọc các ca học diễn ra trong tháng được chọn
                  const monthlySessions = sourceList
                    .filter((s) => {
                      const raw = s.scheduledTime || s.sessionDate;
                      if (!raw) return false;
                      const d = new Date(raw);
                      return d.getMonth() + 1 === month && d.getFullYear() === year;
                    })
                    .sort(
                      (a, b) =>
                        new Date(a.scheduledTime || a.sessionDate).getTime() -
                        new Date(b.scheduledTime || b.sessionDate).getTime()
                    );

                  const confirmedSessions = monthlySessions.filter((s) => s.status === 'CONFIRMED');
                  const attendedSessions = monthlySessions.filter((s) => s.status === 'ATTENDED');
                  const scheduledSessions = monthlySessions.filter((s) => s.status === 'SCHEDULED');
                  const disputedSessions = monthlySessions.filter((s) => s.status === 'DISPUTED');
                  const cancelledSessions = monthlySessions.filter(
                    (s) =>
                      s.status === 'CANCELLED' ||
                      s.status === 'ABSENT' ||
                      s.status === 'RESCHEDULED' ||
                      s.status === 'POSTPONED' ||
                      s.status === 'CANCELLED_BY_TUTOR' ||
                      s.status === 'CANCELLED_BY_STUDENT'
                  );
                  const isMakeupFn = (s: any) =>
                    s.status === 'MAKEUP' ||
                    s.isMakeup ||
                    Boolean(s.tutorNotes?.includes('Dạy bù') || s.lessonSummary?.includes('Dạy bù'));
                  const makeupSessions = monthlySessions.filter(isMakeupFn);

                  // Số buổi thực dạy đã diễn ra
                  const completedSessionsList = [...confirmedSessions, ...attendedSessions];
                  const completedCount = completedSessionsList.length;

                  // Tính tổng tiền học phí tháng này (dựa trên các buổi đã dạy hoàn thành)
                  const totalTuitionMonth = completedSessionsList.reduce((sum, s) => {
                    const cls = s.classInfo || currentClass || teachingClasses.find((c: any) => c.id === s.classId);
                    const rate = Number(cls?.hourlyRate || cls?.tutorRequest?.hourlyRate || 200000);
                    return sum + rate;
                  }, 0);

                  const activeChild = studentsWithClasses.find((sc) => sc.student.id === selectedStudentFilter);

                  // Tổng hợp theo từng gia sư / lớp trong tháng (hữu ích khi 1 bé có nhiều gia sư)
                  const tutorBreakdownMap = new Map<
                    string,
                    { classObj: any; totalSessions: number; completedCount: number; scheduledCount: number; totalFee: number }
                  >();
                  monthlySessions.forEach((s) => {
                    const cls = s.classInfo || currentClass || teachingClasses.find((c: any) => c.id === s.classId);
                    const cid = cls?.id || s.classId || 'unknown';
                    if (!tutorBreakdownMap.has(cid)) {
                      tutorBreakdownMap.set(cid, {
                        classObj: cls,
                        totalSessions: 0,
                        completedCount: 0,
                        scheduledCount: 0,
                        totalFee: 0,
                      });
                    }
                    const entry = tutorBreakdownMap.get(cid)!;
                    entry.totalSessions += 1;
                    if (s.status === 'CONFIRMED' || s.status === 'ATTENDED') {
                      entry.completedCount += 1;
                      const rate = Number(cls?.hourlyRate || cls?.tutorRequest?.hourlyRate || 200000);
                      entry.totalFee += rate;
                    } else if (s.status === 'SCHEDULED') {
                      entry.scheduledCount += 1;
                    }
                  });
                  const tutorBreakdowns = Array.from(tutorBreakdownMap.values());

                  const filteredList = monthlySessions.filter((s) => {
                    if (sessionTab === 'ALL') return true;
                    if (sessionTab === 'ATTENDED') return s.status === 'ATTENDED';
                    if (sessionTab === 'CONFIRMED') return s.status === 'CONFIRMED';
                    if (sessionTab === 'SCHEDULED') return s.status === 'SCHEDULED';
                    if (sessionTab === 'DISPUTED') return s.status === 'DISPUTED';
                    return true;
                  });

                  return (
                    <div className="space-y-4">
                      {/* Thanh điều hướng tháng */}
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Calendar size={18} className="text-indigo-600" />
                          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 flex-wrap">
                            <span>
                              Tổng hợp buổi học & Đối soát: <strong className="text-indigo-700">Tháng {month}/{year}</strong>
                            </span>
                            {activeChild ? (
                              <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-extrabold text-xs">
                                👦 Bé {activeChild.student.fullName}
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold text-xs">
                                Tất cả các con
                              </span>
                            )}
                            {selectedTutorClassFilter !== 'ALL' && (() => {
                              const filteredCls =
                                teachingClasses.find((c: any) => c.id === selectedTutorClassFilter) ||
                                closedClasses.find((c: any) => c.id === selectedTutorClassFilter);
                              return filteredCls ? (
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">
                                  GS. {filteredCls.tutor?.fullName} ({filteredCls.tutorRequest?.subject})
                                </span>
                              ) : null;
                            })()}
                          </h4>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedMonthYear((prev) => {
                                if (prev.month === 1) return { month: 12, year: prev.year - 1 };
                                return { month: prev.month - 1, year: prev.year };
                              });
                            }}
                            className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-all"
                          >
                            &lt; Tháng trước
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const now = new Date();
                              setSelectedMonthYear({ month: now.getMonth() + 1, year: now.getFullYear() });
                            }}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-all"
                          >
                            Tháng hiện tại
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedMonthYear((prev) => {
                                if (prev.month === 12) return { month: 1, year: prev.year + 1 };
                                return { month: prev.month + 1, year: prev.year };
                              });
                            }}
                            className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-all"
                          >
                            Tháng sau &gt;
                          </button>
                        </div>
                      </div>

                      {/* Thẻ Thống kê 4 số liệu tháng */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-left">
                        <div className="bg-emerald-50/80 p-4 rounded-xl border border-emerald-200/80 space-y-1">
                          <span className="text-[11px] font-bold text-emerald-800 uppercase block">Buổi Đã Dạy Hoàn Thành</span>
                          <div className="text-2xl font-black text-emerald-700">
                            {completedCount} <span className="text-xs font-semibold text-emerald-600">buổi</span>
                          </div>
                          <span className="text-[10px] text-emerald-600 block">
                            ({confirmedSessions.length} đã duyệt, {attendedSessions.length} chờ xác nhận)
                          </span>
                        </div>

                        <div className="bg-sky-50/80 p-4 rounded-xl border border-sky-200/80 space-y-1">
                          <span className="text-[11px] font-bold text-sky-800 uppercase block">Tổng Lịch Trong Tháng</span>
                          <div className="text-2xl font-black text-sky-700">
                            {monthlySessions.length} <span className="text-xs font-semibold text-sky-600">buổi</span>
                          </div>
                          <span className="text-[10px] text-sky-600 block">
                            ({scheduledSessions.length} buổi sắp tới)
                          </span>
                        </div>

                        <div className="bg-amber-50/80 p-4 rounded-xl border border-amber-200/80 space-y-1">
                          <span className="text-[11px] font-bold text-amber-800 uppercase block">Nghỉ / Dời Lịch / Bù</span>
                          <div className="text-2xl font-black text-amber-700">
                            {cancelledSessions.length + makeupSessions.length} <span className="text-xs font-semibold text-amber-600">buổi</span>
                          </div>
                          <span className="text-[10px] text-amber-600 block">
                            ({cancelledSessions.length} hoãn/nghỉ, {makeupSessions.length} buổi dạy bù)
                          </span>
                        </div>

                        <div className="bg-indigo-50/80 p-4 rounded-xl border border-indigo-200/80 space-y-1">
                          <span className="text-[11px] font-bold text-indigo-800 uppercase block">Học Phí Tháng {month}/{year}</span>
                          <div className="text-xl font-black text-indigo-700">
                            {Number(totalTuitionMonth).toLocaleString('vi-VN')} đ
                          </div>
                          <span className="text-[10px] text-indigo-600 block">
                            Thanh toán trực tiếp cuối tháng ({completedCount} buổi)
                          </span>
                        </div>
                      </div>

                      {/* Bộ lọc trạng thái con */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        <button
                          type="button"
                          onClick={() => setSessionTab('ALL')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            sessionTab === 'ALL'
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Tất cả buổi ({monthlySessions.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setSessionTab('CONFIRMED')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            sessionTab === 'CONFIRMED'
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Đã hoàn thành ({confirmedSessions.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setSessionTab('ATTENDED')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            sessionTab === 'ATTENDED'
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Chờ bạn xác nhận ({attendedSessions.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setSessionTab('SCHEDULED')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            sessionTab === 'SCHEDULED'
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Lịch sắp tới ({scheduledSessions.length})
                        </button>
                        {disputedSessions.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSessionTab('DISPUTED')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                              sessionTab === 'DISPUTED'
                                ? 'bg-rose-600 text-white shadow-sm'
                                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            }`}
                          >
                            Khiếu nại ({disputedSessions.length})
                          </button>
                        )}
                      </div>

                      {/* Danh sách ca học của tháng */}
                      {monthlySessions.length === 0 ? (
                        <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-3">
                          <Clock size={36} className="mx-auto text-slate-300" />
                          <h5 className="font-bold text-sm text-slate-700">
                            Chưa có buổi học nào trong Tháng {month}/{year}
                          </h5>
                          <p className="text-xs text-slate-400 max-w-sm mx-auto">
                            Lớp học chưa được sinh lịch cho tháng này. Bạn có thể bấm nút bên dưới để hệ thống tự động sinh lịch học định kỳ.
                          </p>
                          {currentClass?.status === 'TEACHING' && (
                            <button
                              type="button"
                              onClick={() => handleGenerateMonthlySessions(month, year)}
                              disabled={generatingMonth}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5"
                            >
                              <Calendar size={14} />
                              {generatingMonth ? 'Đang tạo lịch...' : `+ Tự động sinh lịch Tháng ${month}/${year}`}
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="overflow-x-auto rounded-xl border border-slate-200">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 font-bold">
                                <th className="p-3 w-12 text-center">#</th>
                                <th className="p-3">Ngày học</th>
                                <th className="p-3">Khung giờ</th>
                                <th className="p-3">Môn & Học sinh</th>
                                <th className="p-3">Gia sư</th>
                                <th className="p-3">Nhật ký bài học</th>
                                <th className="p-3">Trạng thái</th>
                                <th className="p-3 text-center w-28">Thao tác</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {filteredList.map((session, index) => {
                                const schedDate = new Date(session.scheduledTime || session.sessionDate);
                                const clsObj = session.classInfo || currentClass;
                                const pendingLeave = getSessionPendingLeave(session.id);
                                const isConfirmed = session.status === 'CONFIRMED';
                                const isAttended = session.status === 'ATTENDED';
                                const isScheduled = session.status === 'SCHEDULED';
                                const isDisputed = session.status === 'DISPUTED';
                                const isMakeup =
                                  session.status === 'MAKEUP' ||
                                  session.isMakeup ||
                                  Boolean(session.tutorNotes?.includes('Dạy bù') || session.lessonSummary?.includes('Dạy bù'));
                                const isCancelled =
                                  session.status === 'CANCELLED' ||
                                  session.status === 'ABSENT' ||
                                  session.status === 'RESCHEDULED' ||
                                  session.status === 'POSTPONED' ||
                                  session.status === 'CANCELLED_BY_TUTOR' ||
                                  session.status === 'CANCELLED_BY_STUDENT';

                                return (
                                  <tr
                                    key={session.id}
                                    className={`hover:bg-slate-50/80 transition-colors ${
                                      isAttended ? 'bg-amber-50/30' : ''
                                    }`}
                                  >
                                    <td className="p-3 text-center font-bold text-slate-500">
                                      #{index + 1}
                                    </td>
                                    <td className="p-3 whitespace-nowrap">
                                      <div className="font-bold text-slate-800">
                                        {formatDate(schedDate)}
                                      </div>
                                      <div className="text-[11px] text-slate-400">
                                        {DAY_LABELS[schedDate.getDay() === 0 ? 0 : schedDate.getDay() + 1] || ''}
                                      </div>
                                    </td>
                                    <td className="p-3 whitespace-nowrap">
                                      <div className="font-semibold text-indigo-700">
                                        {formatSessionTimeSlot(session, clsObj)}
                                      </div>
                                    </td>
                                    <td className="p-3 whitespace-nowrap">
                                      <div className="font-bold text-slate-800">
                                        {clsObj?.tutorRequest?.subject || 'Lớp học'}
                                      </div>
                                      <div className="text-[11px] text-slate-500">
                                        Bé {clsObj?.student?.fullName}
                                      </div>
                                    </td>
                                    <td className="p-3 whitespace-nowrap">
                                      <div className="font-semibold text-slate-700">
                                        {clsObj?.tutor?.fullName || 'Gia sư'}
                                      </div>
                                      {clsObj?.tutor?.ratingAvg && (
                                        <div className="text-[10px] text-amber-600 flex items-center gap-0.5">
                                          <Star size={10} fill="#d97706" /> {Number(clsObj.tutor.ratingAvg).toFixed(1)}
                                        </div>
                                      )}
                                    </td>
                                    <td className="p-3 max-w-xs">
                                      <p className="line-clamp-2 text-slate-600 text-[11px]">
                                        {session.tutorNotes || session.lessonSummary || (
                                          <span className="text-slate-400 italic">
                                            {isScheduled ? 'Chưa diễn ra' : 'Chưa ghi nhật ký'}
                                          </span>
                                        )}
                                      </p>
                                    </td>
                                    <td className="p-3 whitespace-nowrap">
                                      {pendingLeave?.type === 'STUDENT_PENDING' ? (
                                        <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-[11px] font-bold inline-flex items-center gap-1">
                                          <Clock size={12} /> Chờ duyệt nghỉ
                                        </span>
                                      ) : pendingLeave?.type === 'TUTOR_PENDING' ? (
                                        <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-full text-[11px] font-bold inline-flex items-center gap-1">
                                          <AlertTriangle size={12} /> GS xin nghỉ
                                        </span>
                                      ) : isMakeup ? (
                                        <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-full text-[11px] font-bold">
                                          Buổi dạy bù
                                        </span>
                                      ) : isConfirmed ? (
                                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[11px] font-bold inline-flex items-center gap-1">
                                          <CheckCircle2 size={12} /> Đã hoàn thành
                                        </span>
                                      ) : isAttended ? (
                                        <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-[11px] font-bold inline-flex items-center gap-1">
                                          <Clock size={12} /> Chờ bạn xác nhận
                                        </span>
                                      ) : isDisputed ? (
                                        <span className="px-2.5 py-1 bg-rose-100 text-rose-800 rounded-full text-[11px] font-bold inline-flex items-center gap-1">
                                          <ShieldAlert size={12} /> Khiếu nại
                                        </span>
                                      ) : isCancelled ? (
                                        <span className="px-2.5 py-1 bg-rose-50 text-rose-700 rounded-full text-[11px] font-semibold">
                                          {session.status === 'CANCELLED_BY_TUTOR' ? 'Gia sư nghỉ' : 'Gia đình nghỉ'}
                                        </span>
                                      ) : (
                                        <span className="px-2.5 py-1 bg-sky-100 text-sky-800 rounded-full text-[11px] font-semibold">
                                          Lịch sắp tới
                                        </span>
                                      )}
                                    </td>
                                    <td className="p-3 text-center whitespace-nowrap">
                                      <button
                                        type="button"
                                        title="Xem chi tiết buổi học"
                                        onClick={() => handleOpenDetailSession(session, clsObj)}
                                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                      >
                                        <Eye size={15} />
                                      </button>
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
            </div>
          )
        )}

        {/* MODAL: XÁC NHẬN BUỔI HỌC */}
        {reviewingSession && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-base font-bold text-slate-800">Xác nhận hoàn thành buổi học</h4>
                <button onClick={() => setReviewingSession(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleConfirmSessionSubmit} className="space-y-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                  Buổi học ngày: <strong>{formatDate(reviewingSession.scheduledTime)}</strong>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">Đánh giá buổi dạy:</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRatingScore(star)}
                        className="p-1 cursor-pointer hover:scale-110 transition-transform"
                      >
                        <Star
                          size={26}
                          className={star <= ratingScore ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nhận xét (tùy chọn):</label>
                  <textarea
                    rows={3}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Ghi chú về sự tiến bộ của con..."
                    className="w-full p-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewingSession(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl cursor-pointer"
                  >
                    {reviewSubmitting ? 'Đang lưu...' : 'Xác nhận buổi học'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: KHIẾU NẠI BUỔI HỌC */}
        {disputingSession && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-base font-bold text-rose-700">Khiếu nại buổi học</h4>
                <button onClick={() => setDisputingSession(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleDisputeSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Lý do khiếu nại (bắt buộc):</label>
                  <textarea
                    rows={3}
                    required
                    value={disputeReasonText}
                    onChange={(e) => setDisputeReasonText(e.target.value)}
                    placeholder="Ví dụ: Gia sư không đến dạy nhưng bấm điểm danh, về sớm..."
                    className="w-full p-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDisputingSession(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={disputeSubmitting}
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl cursor-pointer"
                  >
                    {disputeSubmitting ? 'Đang gửi...' : 'Gửi khiếu nại'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ĐÁNH GIÁ GIA SƯ / KHIẾU NẠI LỚP (UC_C3) */}
        {classReviewModal.open && currentClass && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className={`text-base font-bold ${classReviewModal.isComplaint ? 'text-rose-700' : 'text-slate-800'}`}>
                  {classReviewModal.isComplaint ? 'Gửi khiếu nại lớp học tới Trung tâm' : 'Đánh giá lớp học & Gia sư'}
                </h4>
                <button
                  onClick={() => setClassReviewModal({ open: false, isComplaint: false })}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleClassReviewSubmit} className="space-y-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                  Lớp: <strong>{currentClass.tutorRequest?.subject}</strong> • Gia sư:{' '}
                  <strong>{currentClass.tutor?.fullName}</strong>
                </div>

                {!classReviewModal.isComplaint && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Chấm điểm chất lượng (1–5 sao):</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setClassReviewRating(s)}
                          className="p-1 cursor-pointer hover:scale-110 transition-transform"
                        >
                          <Star
                            size={28}
                            className={s <= classReviewRating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {classReviewModal.isComplaint ? 'Nội dung khiếu nại chi tiết *' : 'Nhận xét chất lượng giảng dạy'}
                  </label>
                  <textarea
                    rows={3}
                    required={classReviewModal.isComplaint}
                    value={classReviewComment}
                    onChange={(e) => setClassReviewComment(e.target.value)}
                    placeholder={
                      classReviewModal.isComplaint
                        ? 'Mô tả sự việc (gia sư bỏ buổi không báo trước, tranh chấp buổi học, tác phong...)'
                        : 'Nhận xét về chuyên môn, sự đúng giờ, mức độ tiến bộ của con...'
                    }
                    className="w-full p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setClassReviewModal({ open: false, isComplaint: false })}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={classReviewSubmitting}
                    className={`px-5 py-2 text-white font-semibold rounded-xl cursor-pointer ${
                      classReviewModal.isComplaint ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {classReviewSubmitting
                      ? 'Đang gửi...'
                      : classReviewModal.isComplaint
                      ? 'Gửi khiếu nại'
                      : 'Gửi đánh giá'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: BÁO NGHỈ & DỜI LỊCH CA HỌC (UC-CLI-15) */}
        {leaveModalSession && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-base font-bold text-slate-800">Báo nghỉ & Đề xuất lịch học bù</h4>
                <button onClick={() => setLeaveModalSession(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleLeaveSubmit} className="space-y-3.5 text-xs">
                <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-100">
                  Ca học xin nghỉ:{' '}
                  <strong>{formatDateTime(leaveModalSession.scheduledTime)}</strong>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Lý do xin nghỉ</label>
                  <select
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  >
                    <option value="Việc bận gia đình đột xuất">Việc bận gia đình đột xuất</option>
                    <option value="Học sinh bị ốm / mệt">Học sinh bị ốm / mệt</option>
                    <option value="Con có lịch thi / ngoại khóa ở trường">Con có lịch thi / ngoại khóa ở trường</option>
                    <option value="OTHER">Lý do khác...</option>
                  </select>
                </div>
                {leaveReason === 'OTHER' && (
                  <textarea
                    rows={2}
                    required
                    value={customLeaveReason}
                    onChange={(e) => setCustomLeaveReason(e.target.value)}
                    placeholder="Nhập lý do cụ thể..."
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                  />
                )}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hình thức nghỉ</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setLeaveWithMakeup(true)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                        leaveWithMakeup
                          ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      Nghỉ & Học bù
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeaveWithMakeup(false)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                        !leaveWithMakeup
                          ? 'bg-amber-50 border-amber-400 text-amber-800'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      Nghỉ không học bù
                    </button>
                  </div>
                </div>
                {leaveWithMakeup ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Ngày đề xuất học bù *</label>
                      <DateInput
                        required
                        min={toLocalDateKey(new Date())}
                        value={makeupDate}
                        onChange={(iso) => setMakeupDate(iso)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Giờ học bù *</label>
                      <input
                        type="time"
                        required
                        value={makeupTime}
                        onChange={(e) => setMakeupTime(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-[11px]">
                    Buổi học này sẽ được hủy khi gia sư duyệt, không tạo buổi bù và không tính học phí tháng.
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setLeaveModalSession(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={leaveSubmitting}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl cursor-pointer"
                  >
                    {leaveSubmitting ? 'Đang gửi...' : 'Gửi đơn báo nghỉ'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: CHÍNH SÁCH ĐỔI GIA SƯ / KẾT THÚC LỚP */}
        {supportPolicyOpen && (
          <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100 text-left">
              <div className="flex items-start justify-between pb-2 border-b border-slate-100 gap-3">
                <div>
                  <h4 className="text-base font-bold text-slate-800">
                    {supportRequestType === 'CLOSE_CLASS' ? 'Yêu Cầu Hủy Lớp Học' : 'Yêu Cầu Đổi Gia Sư Mới'}
                  </h4>
                  {supportTargetClass && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      <strong className="text-slate-700">{supportTargetClass.tutorRequest?.subject || 'Môn học'}</strong>
                      {' • '}Bé {supportTargetClass.student?.fullName || 'Học sinh'}
                      {' • '}GS. {supportTargetClass.tutor?.fullName || 'Gia sư'}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSupportPolicyOpen(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl text-xs">
                <button
                  type="button"
                  onClick={() => setSupportRequestType('CLOSE_CLASS')}
                  className={`py-2 rounded-lg font-bold transition-all cursor-pointer ${
                    supportRequestType === 'CLOSE_CLASS'
                      ? 'bg-white text-rose-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Hủy lớp (ngừng học)
                </button>
                <button
                  type="button"
                  onClick={() => setSupportRequestType('REPLACE_TUTOR')}
                  className={`py-2 rounded-lg font-bold transition-all cursor-pointer ${
                    supportRequestType === 'REPLACE_TUTOR'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Đổi gia sư mới
                </button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const targetId = supportTargetClass?.id || selectedClassId;
                  if (!targetId || !warrantyReason.trim()) {
                    toast.error('Vui lòng nhập lý do cụ thể');
                    return;
                  }
                  setWarrantySubmitting(true);
                  try {
                    const endpoint =
                      supportRequestType === 'CLOSE_CLASS'
                        ? `/api/v1/finance/class/${targetId}/request-close`
                        : `/api/v1/finance/class/${targetId}/warranty-claim`;
                    const res = await api.post(endpoint, { reason: warrantyReason.trim() });
                    toast.success(
                      res.data?.message ||
                        (supportRequestType === 'CLOSE_CLASS'
                          ? 'Đã gửi yêu cầu hủy lớp tới gia sư xác nhận!'
                          : 'Đã gửi yêu cầu đổi gia sư tới trung tâm!'),
                    );
                    setSupportPolicyOpen(false);
                    setWarrantyReason('');
                    await Promise.all([fetchAllData(), fetchCloseRequestStatus(targetId)]);
                  } catch (err: any) {
                    toast.error(err.response?.data?.message || 'Gửi yêu cầu thất bại');
                  } finally {
                    setWarrantySubmitting(false);
                  }
                }}
                className="space-y-3 text-xs"
              >
                <p className="text-slate-600 leading-relaxed">
                  {supportRequestType === 'CLOSE_CLASS' ? (
                    <>
                      Gửi yêu cầu <strong>hủy lớp (ngừng học, không thuê gia sư nữa)</strong>. Yêu cầu sẽ được gửi tới <strong>gia sư xác nhận trước</strong> (tránh bấm nhầm), sau đó <strong>Admin đối soát</strong> số buổi đã dạy và chốt đóng lớp.
                    </>
                  ) : (
                    <>
                      Gửi yêu cầu <strong>đổi sang gia sư mới phù hợp hơn</strong>. Yêu cầu sẽ chuyển tới <strong>gia sư hiện tại xác nhận đối soát</strong>, sau đó <strong>Admin</strong> đóng lớp cũ (tách bạch học phí) và tự mở yêu cầu ghép gia sư mới lên bảng tin.
                    </>
                  )}
                </p>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Lý do yêu cầu *</label>
                  <textarea
                    rows={3}
                    required
                    value={warrantyReason}
                    onChange={(e) => setWarrantyReason(e.target.value)}
                    placeholder={
                      supportRequestType === 'CLOSE_CLASS'
                        ? 'VD: Gia đình thay đổi kế hoạch học tập, không có nhu cầu học tiếp...'
                        : 'VD: Phương pháp giảng dạy chưa phù hợp với con, mong muốn đổi gia sư khác...'
                    }
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSupportPolicyOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={warrantySubmitting}
                    className={`px-4 py-2 text-white font-semibold rounded-xl cursor-pointer disabled:opacity-50 ${
                      supportRequestType === 'CLOSE_CLASS'
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {warrantySubmitting
                      ? 'Đang gửi...'
                      : supportRequestType === 'CLOSE_CLASS'
                        ? 'Gửi yêu cầu kết thúc lớp'
                        : 'Gửi yêu cầu đổi gia sư'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL XÁC NHẬN RÚT LẠI YÊU CẦU HỦY LỚP / ĐỔI GIA SƯ */}
        {withdrawTargetClass && (() => {
          const targetStatus = closeStatusByClassId[withdrawTargetClass.id];
          const isReplace = targetStatus?.requestType === 'REPLACE_TUTOR';
          return (
          <div className="fixed inset-0 z-[70] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-100 text-left">
              <div>
                <h4 className="text-base font-bold text-slate-800">
                  {isReplace ? 'Rút lại yêu cầu đổi gia sư?' : 'Rút lại yêu cầu hủy lớp?'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  <strong className="text-slate-700">{withdrawTargetClass.tutorRequest?.subject || 'Môn học'}</strong>
                  {' • '}Bé {withdrawTargetClass.student?.fullName || 'Học sinh'}
                  {' • '}GS. {withdrawTargetClass.tutor?.fullName || 'Gia sư'}
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Lớp học sẽ tiếp tục hoạt động bình thường và hệ thống sẽ thông báo cho gia sư biết bạn đã rút lại yêu cầu.
              </p>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={withdrawingClose}
                  onClick={() => setWithdrawTargetClass(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  disabled={withdrawingClose}
                  onClick={async () => {
                    const tid = withdrawTargetClass.id;
                    setWithdrawingClose(true);
                    try {
                      const res = await api.post(`/api/v1/finance/class/${tid}/withdraw-close-request`);
                      toast.success(res.data?.message || 'Đã rút lại yêu cầu!');
                      setWithdrawTargetClass(null);
                      await fetchCloseRequestStatus(tid);
                    } catch (err: any) {
                      toast.error(err.response?.data?.message || 'Không thể rút lại yêu cầu');
                    } finally {
                      setWithdrawingClose(false);
                    }
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {withdrawingClose ? 'Đang xử lý...' : 'Xác nhận rút lại'}
                </button>
              </div>
            </div>
          </div>
          );
        })()}

        {/* LEGACY MODAL: ĐÁNH GIÁ DẠY THỬ (chỉ mở nếu có Class.status === TRIAL) */}
        {reviewingClass && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-base font-bold text-slate-800">Đánh giá lớp dạy thử</h4>
                <button onClick={() => setReviewingClass(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleLegacyReviewSubmit} className="space-y-3 text-xs">
                {[
                  { val: 'ACCEPT', label: 'Đạt yêu cầu — Chốt lớp chính thức' },
                  { val: 'REJECT_TUTOR', label: 'Không đạt — Yêu cầu đổi gia sư khác' },
                  { val: 'REJECT_PARENT', label: 'Hủy lớp — Gia đình thay đổi kế hoạch' },
                ].map((opt) => (
                  <label key={opt.val} className="flex items-center gap-2 p-3 border border-slate-200 rounded-xl cursor-pointer">
                    <input
                      type="radio"
                      name="legacyDecision"
                      checked={decision === opt.val}
                      onChange={() => setDecision(opt.val as any)}
                    />
                    <span className="font-semibold text-slate-700">{opt.label}</span>
                  </label>
                ))}
                {decision !== 'ACCEPT' && (
                  <textarea
                    rows={3}
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Nhập lý do chi tiết..."
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                  />
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReviewingClass(null)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 bg-indigo-600 text-white font-semibold rounded-xl cursor-pointer"
                  >
                    {submitting ? 'Đang gửi...' : 'Xác nhận'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PageTemplate>
  );
}
