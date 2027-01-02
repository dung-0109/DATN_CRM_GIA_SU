import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import {
  Calendar, Plus, RefreshCw, Check, X, RotateCcw, Eye, Clock, AlertTriangle, User
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
import { formatDateTime, formatDateWithWeekday, toLocalDateKey } from '../../utils/date';
import DateInput from '../../components/DateInput';
import ConfirmModal from '../../components/ConfirmModal';

export default function LeavesManager() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryFilter = searchParams.get('filter');
  const queryStatus = searchParams.get('status');
  const querySender = searchParams.get('sender');
  const queryClassFilter = searchParams.get('classId');
  const validStatuses = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const;
  type LeaveStatusFilter = (typeof validStatuses)[number];
  const validSenders = ['ALL', 'STUDENT', 'TUTOR'] as const;
  type LeaveSenderFilter = (typeof validSenders)[number];

  const resolveStatus = (s: string | null, fallbackFilter: string | null): LeaveStatusFilter => {
    if (s && (validStatuses as readonly string[]).includes(s)) return s as LeaveStatusFilter;
    if (fallbackFilter && (validStatuses as readonly string[]).includes(fallbackFilter)) {
      return fallbackFilter as LeaveStatusFilter;
    }
    return 'ALL';
  };
  const resolveSender = (s: string | null, fallbackFilter: string | null): LeaveSenderFilter => {
    if (s && (validSenders as readonly string[]).includes(s)) return s as LeaveSenderFilter;
    if (fallbackFilter && (validSenders as readonly string[]).includes(fallbackFilter)) {
      return fallbackFilter as LeaveSenderFilter;
    }
    return 'ALL';
  };

  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [classFilter, setClassFilterState] = useState<string>(() => queryClassFilter || 'ALL');
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');

  // Đơn nghỉ
  const [tutorLeaves, setTutorLeaves] = useState<any[]>([]);
  const [studentLeaves, setStudentLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilterState] = useState<LeaveStatusFilter>(() =>
    resolveStatus(queryStatus, queryFilter),
  );
  const [senderFilter, setSenderFilterState] = useState<LeaveSenderFilter>(() =>
    resolveSender(querySender, queryFilter),
  );

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete('filter');
    if (value && value !== 'ALL') next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };
  const setStatusFilter = (v: LeaveStatusFilter) => {
    setStatusFilterState(v);
    updateParam('status', v);
  };
  const setSenderFilter = (v: LeaveSenderFilter) => {
    setSenderFilterState(v);
    updateParam('sender', v);
  };
  const setClassFilter = (cid: string) => {
    setClassFilterState(cid);
    updateParam('classId', cid);
  };

  useEffect(() => {
    setStatusFilterState(resolveStatus(queryStatus, queryFilter));
    setSenderFilterState(resolveSender(querySender, queryFilter));
  }, [queryStatus, querySender, queryFilter]);
  useEffect(() => {
    setClassFilterState(queryClassFilter || 'ALL');
  }, [queryClassFilter]);

  // Modal tạo đơn báo nghỉ & xem chi tiết
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailLeave, setDetailLeave] = useState<any | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    action: 'APPROVE' | 'REJECT';
    leave: any;
  } | null>(null);
  const [reason, setReason] = useState('');
  const [withMakeup, setWithMakeup] = useState(true);
  const [rescheduleDatePart, setRescheduleDatePart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return toLocalDateKey(d);
  });
  const [rescheduleTimePart, setRescheduleTimePart] = useState('19:30');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isTutorRole = window.location.pathname.startsWith('/tutor');
  const isParentRole = window.location.pathname.startsWith('/client');

  const fetchLeavesAndClasses = async () => {
    setLoading(true);
    try {
      const [leavesRes, classesRes] = await Promise.all([
        api.get('/api/v1/leaves'),
        api.get('/api/v1/classes'),
      ]);
      setTutorLeaves(leavesRes.data.tutorLeaves || []);
      setStudentLeaves(leavesRes.data.studentLeaves || []);

      const clsList = Array.isArray(classesRes.data) ? classesRes.data : [];
      setClasses(clsList);
      const activeList = clsList.filter((c: any) => c.status === 'TEACHING' || c.status === 'TRIAL');
      setSelectedClassId((prev) => {
        if (prev && activeList.some((c: any) => c.id === prev)) return prev;
        return activeList.length > 0 ? activeList[0].id : '';
      });
    } catch (err) {
      console.error('Không thể tải thông tin đơn nghỉ/lớp học', err);
    } finally {
      setLoading(false);
    }
  };

  const activeClasses = useMemo(
    () => classes.filter((c: any) => c.status === 'TEACHING' || c.status === 'TRIAL'),
    [classes],
  );

  const pendingSessionIds = useMemo(() => {
    const ids = new Set<string>();
    for (const l of tutorLeaves) if (l.status === 'PENDING' && l.sessionId) ids.add(l.sessionId);
    for (const l of studentLeaves) if (l.status === 'PENDING' && l.sessionId) ids.add(l.sessionId);
    return ids;
  }, [tutorLeaves, studentLeaves]);

  const fetchSessions = async (classId: string) => {
    if (!classId) return;
    try {
      const res = await api.get(`/api/v1/sessions?classId=${classId}`);
      const nowMs = Date.now();
      const scheduledSessions = (res.data || [])
        .filter(
          (s: any) =>
            s.status === 'SCHEDULED' &&
            s.scheduledTime &&
            new Date(s.scheduledTime).getTime() > nowMs &&
            !pendingSessionIds.has(s.id),
        )
        .sort(
          (a: any, b: any) =>
            new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime(),
        );
      setSessions(scheduledSessions);
      if (scheduledSessions.length > 0) {
        setSelectedSessionId(scheduledSessions[0].id);
      } else {
        setSelectedSessionId('');
      }
    } catch (err) {
      console.error('Không thể tải buổi học để báo nghỉ', err);
    }
  };

  useEffect(() => {
    fetchLeavesAndClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchSessions(selectedClassId);
    } else {
      setSessions([]);
      setSelectedSessionId('');
    }
  }, [selectedClassId, pendingSessionIds]);

  const handleSubmitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSessionId || !reason.trim()) {
      setError('Vui lòng chọn buổi học và nhập lý do xin nghỉ');
      return;
    }
    const targetSession = sessions.find((s) => s.id === selectedSessionId);
    if (targetSession?.scheduledTime && new Date(targetSession.scheduledTime).getTime() <= Date.now()) {
      setError('Không thể xin nghỉ cho buổi học đã qua hoặc đang diễn ra');
      return;
    }
    if (withMakeup && (!rescheduleDatePart || !rescheduleTimePart)) {
      setError('Vui lòng chọn ngày giờ đề xuất học bù, hoặc chuyển sang "Nghỉ không dạy bù"');
      return;
    }
    if (withMakeup) {
      const proposedDt = new Date(`${rescheduleDatePart}T${rescheduleTimePart}:00`);
      if (isNaN(proposedDt.getTime()) || proposedDt.getTime() <= Date.now()) {
        setError('Ngày giờ đề xuất học bù phải nằm ở tương lai');
        return;
      }
    }

    setSubmitting(true);
    setError(null);

    const makeupIso = withMakeup
      ? new Date(`${rescheduleDatePart}T${rescheduleTimePart}:00`).toISOString()
      : undefined;
    const endpoint = isTutorRole ? '/api/v1/leaves/tutor' : '/api/v1/leaves/student';
    const payload = isTutorRole
      ? { sessionId: selectedSessionId, reason: reason.trim(), ...(makeupIso ? { rescheduleSuggested: makeupIso } : {}) }
      : { sessionId: selectedSessionId, reason: reason.trim(), ...(makeupIso ? { rescheduledTo: makeupIso } : {}) };

    try {
      await api.post(endpoint, payload);
      toast.success(
        withMakeup
          ? isTutorRole
            ? 'Đã gửi đơn xin nghỉ dạy. Lịch bù đang chờ Phụ huynh phê duyệt.'
            : 'Đã gửi đơn báo nghỉ học. Lịch bù đang chờ Gia sư phê duyệt.'
          : 'Đã gửi đơn báo nghỉ (không dạy bù) chờ xác nhận.'
      );
      setReason('');
      setCreateModalOpen(false);
      fetchLeavesAndClasses();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Yêu cầu báo nghỉ thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveLeave = async (leaveId: string, type: 'TUTOR' | 'STUDENT') => {
    const endpoint =
      type === 'TUTOR'
        ? `/api/v1/leaves/tutor/${leaveId}/approve`
        : `/api/v1/leaves/student/${leaveId}/approve`;

    try {
      const res = await api.post(endpoint);
      toast.success(res.data.message || 'Đã phê duyệt đơn nghỉ và cập nhật lịch bù');
      fetchLeavesAndClasses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Phê duyệt thất bại');
    }
  };

  const handleRejectLeave = async (leaveId: string, type: 'TUTOR' | 'STUDENT') => {
    const endpoint =
      type === 'TUTOR'
        ? `/api/v1/leaves/tutor/${leaveId}/reject`
        : `/api/v1/leaves/student/${leaveId}/reject`;

    try {
      const res = await api.post(endpoint);
      toast.success(res.data.message || 'Đã từ chối đơn xin nghỉ');
      fetchLeavesAndClasses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Từ chối đơn nghỉ thất bại');
    }
  };

  // Hợp nhất danh sách đơn nghỉ để lọc và hiển thị thống nhất
  const allLeaves = [
    ...tutorLeaves.map((l) => ({
      ...l,
      senderType: 'TUTOR' as const,
      senderName: l.tutor?.fullName || 'Gia sư',
      rescheduleTime: l.rescheduleSuggested,
    })),
    ...studentLeaves.map((l) => ({
      ...l,
      senderType: 'STUDENT' as const,
      senderName: l.student?.fullName || 'Học sinh',
      rescheduleTime: l.rescheduledTo,
    })),
  ].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  const leavesByClass = allLeaves.filter((l) => {
    if (classFilter === 'ALL') return true;
    const clsId = l.session?.class?.id || l.session?.classId;
    return clsId === classFilter;
  });

  const filteredLeaves = leavesByClass.filter((l) => {
    if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
    if (senderFilter !== 'ALL' && l.senderType !== senderFilter) return false;
    return true;
  });

  const pendingCount = leavesByClass.filter((l) => l.status === 'PENDING').length;
  const approvedCount = leavesByClass.filter((l) => l.status === 'APPROVED').length;
  const rejectedCount = leavesByClass.filter((l) => l.status === 'REJECTED').length;
  const studentLeaveCount = leavesByClass.filter((l) => l.senderType === 'STUDENT').length;
  const tutorLeaveCount = leavesByClass.filter((l) => l.senderType === 'TUTOR').length;
  const hasActiveFilters = statusFilter !== 'ALL' || senderFilter !== 'ALL' || classFilter !== 'ALL';

  const [makeupHour, makeupMinute] = (rescheduleTimePart || '19:30').split(':');

  return (
    <PageTemplate
      title="Đơn Báo Nghỉ & Học Bù"
      subtitle="Theo dõi và quản lý các yêu cầu hoãn lịch học, xếp lịch dạy bù giữa Phụ huynh và Gia sư"
      badge={isTutorRole ? 'Gia Sư' : 'Phụ Huynh'}
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {/* Khung bảng quản lý hợp nhất */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
          {/* Header trong card */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Đơn Báo Nghỉ &amp; Học Bù</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Theo dõi và quản lý các yêu cầu hoãn lịch học, xếp lịch dạy bù giữa Phụ huynh và Gia sư
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
              <button
                type="button"
                onClick={fetchLeavesAndClasses}
                disabled={loading}
                className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setCreateModalOpen(true);
                }}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={14} />
                <span>Tạo đơn báo nghỉ</span>
              </button>
            </div>
          </div>

          {/* Thanh lọc chuẩn quản lý sát trái */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <select
                aria-label="Lọc theo trạng thái"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as LeaveStatusFilter)}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-300 focus:border-indigo-500 rounded-lg text-xs font-semibold text-slate-700 outline-none cursor-pointer"
              >
                <option value="ALL">Tất cả trạng thái ({leavesByClass.length})</option>
                <option value="PENDING">Chờ duyệt ({pendingCount})</option>
                <option value="APPROVED">Đã duyệt ({approvedCount})</option>
                <option value="REJECTED">Đã từ chối ({rejectedCount})</option>
              </select>

              <select
                aria-label="Lọc theo người gửi"
                value={senderFilter}
                onChange={(e) => setSenderFilter(e.target.value as LeaveSenderFilter)}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-300 focus:border-indigo-500 rounded-lg text-xs font-semibold text-slate-700 outline-none cursor-pointer"
              >
                <option value="ALL">Tất cả người gửi ({leavesByClass.length})</option>
                <option value="STUDENT">Gia đình báo nghỉ ({studentLeaveCount})</option>
                <option value="TUTOR">Gia sư xin nghỉ ({tutorLeaveCount})</option>
              </select>

              {classes.length > 0 && (
                <select
                  aria-label="Lọc theo lớp học"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-300 focus:border-indigo-500 rounded-lg text-xs font-semibold text-slate-700 outline-none cursor-pointer"
                >
                  <option value="ALL">Tất cả lớp ({classes.length})</option>
                  {classes.map((cls: any) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.tutorRequest?.subject || 'Lớp'} — Bé {cls.student?.fullName || 'Học sinh'}
                      {cls.status === 'CLOSED' || cls.status === 'CANCELLED' ? ' (Đã kết thúc)' : ''}
                    </option>
                  ))}
                </select>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilterState('ALL');
                    setSenderFilterState('ALL');
                    setClassFilterState('ALL');
                    setSearchParams(new URLSearchParams(), { replace: true });
                  }}
                  className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw size={12} /> Xóa lọc
                </button>
              )}
            </div>
          </div>

          {/* Danh Sách Đơn Nghỉ */}
          {loading ? (
            <div className="text-center py-16 text-slate-400 text-xs flex flex-col items-center gap-2.5">
              <RefreshCw size={24} className="animate-spin text-indigo-600" />
              <span>Đang tải danh sách đơn báo nghỉ...</span>
            </div>
          ) : filteredLeaves.length === 0 ? (
            <div className="text-center py-14 px-4 border border-dashed border-slate-200 rounded-2xl space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <Calendar size={24} />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-800">Không có đơn báo nghỉ nào</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                  Các yêu cầu dời lịch học hoặc xin nghỉ từ cả Gia sư và Phụ huynh sẽ được liệt kê tại đây.
                </p>
              </div>
              {activeClasses.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setCreateModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm cursor-pointer"
                >
                  <Plus size={14} /> Tạo đơn báo nghỉ ngay
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[880px] border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3 whitespace-nowrap">Người gửi</th>
                      <th className="px-3.5 py-3 whitespace-nowrap">Lớp / Buổi gốc</th>
                      <th className="px-3.5 py-3 min-w-[200px]">Lý do nghỉ</th>
                      <th className="px-3.5 py-3 whitespace-nowrap">Hình thức / Lịch bù</th>
                      <th className="px-3.5 py-3 whitespace-nowrap">Trạng thái</th>
                      <th className="px-4 py-3 text-right whitespace-nowrap">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLeaves.map((leave) => {
                      const isTutorSender = leave.senderType === 'TUTOR';
                      const isApproved = leave.status === 'APPROVED';
                      const isRejected = leave.status === 'REJECTED';
                      const classClosed =
                        leave.session?.class?.status === 'CLOSED' ||
                        leave.session?.class?.status === 'CANCELLED';
                      const canApprove =
                        !classClosed &&
                        leave.status === 'PENDING' &&
                        ((isParentRole && isTutorSender) || (isTutorRole && !isTutorSender));

                      return (
                        <tr
                          key={`${leave.senderType}-${leave.id}`}
                          className="hover:bg-slate-50/80 transition-colors align-middle"
                        >
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="font-bold text-slate-800">{leave.senderName}</div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                                  isTutorSender
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                }`}
                              >
                                {isTutorSender ? 'Gia sư' : 'Gia đình'}
                              </span>
                              {leave.isLateLeave && (
                                <span className="px-1.5 py-0.5 text-[10px] bg-rose-50 border border-rose-200 text-rose-700 font-bold rounded-md">
                                  Báo trễ
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-3.5 py-3 whitespace-nowrap">
                            <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                              <span>
                                {leave.session?.class?.tutorRequest?.subject || 'Lớp học'}
                                {leave.session?.class?.student?.fullName
                                  ? ` • Bé ${leave.session.class.student.fullName}`
                                  : ''}
                              </span>
                              {classClosed && (
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-semibold">
                                  Đã kết thúc
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {leave.session?.scheduledTime
                                ? `${formatDateWithWeekday(leave.session.scheduledTime)} • ${new Date(leave.session.scheduledTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
                                : '—'}
                            </div>
                          </td>

                          <td className="px-3.5 py-3 max-w-[280px]">
                            <p className="text-slate-600 leading-relaxed line-clamp-2" title={leave.reason}>
                              {leave.reason}
                            </p>
                          </td>

                          <td className="px-3.5 py-3 whitespace-nowrap">
                            {leave.rescheduleTime ? (
                              <div>
                                <div className="text-[11px] font-semibold text-slate-400">Học bù vào</div>
                                <div className="font-bold text-indigo-600 mt-0.5">
                                  {formatDateWithWeekday(leave.rescheduleTime)} •{' '}
                                  {new Date(leave.rescheduleTime).toLocaleTimeString('vi-VN', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </div>
                              </div>
                            ) : (
                              <span className="inline-flex px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 font-semibold text-[11px]">
                                Không dạy bù
                              </span>
                            )}
                          </td>

                          <td className="px-3.5 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                isApproved
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : isRejected
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                            >
                              {isApproved ? 'Đã duyệt' : isRejected ? 'Đã từ chối' : 'Chờ duyệt'}
                            </span>
                            {leave.createdAt && (
                              <div className="text-[10px] text-slate-400 mt-1">
                                {formatDateTime(leave.createdAt)}
                              </div>
                            )}
                          </td>

                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                title="Xem chi tiết đơn nghỉ"
                                onClick={() => setDetailLeave(leave)}
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-slate-50 hover:bg-indigo-600 text-slate-600 hover:text-white border border-slate-200 transition-colors cursor-pointer"
                              >
                                <Eye size={15} />
                              </button>
                              {canApprove && (
                                <>
                                  <button
                                    type="button"
                                    title={leave.rescheduleTime ? 'Duyệt đơn nghỉ & Tạo lịch bù' : 'Duyệt đơn nghỉ (không dạy bù)'}
                                    onClick={() => setConfirmAction({ action: 'APPROVE', leave })}
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 transition-colors cursor-pointer"
                                  >
                                    <Check size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    title="Từ chối đơn xin nghỉ"
                                    onClick={() => setConfirmAction({ action: 'REJECT', leave })}
                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 transition-colors cursor-pointer"
                                  >
                                    <X size={15} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2.5 bg-slate-50/70 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Hiển thị {filteredLeaves.length} / {allLeaves.length} đơn báo nghỉ</span>
                <span>{pendingCount > 0 ? `${pendingCount} đơn đang chờ duyệt` : 'Không có đơn chờ duyệt'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Tạo Yêu Cầu Báo Nghỉ (Portal full viewport, chỉ liệt kê lớp đang học) */}
        {createModalOpen &&
          createPortal(
            <div
              className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => !submitting && setCreateModalOpen(false)}
            >
              <div
                className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden text-left"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between shrink-0">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <Calendar size={18} className="text-indigo-600" />
                      <span>Tạo Yêu Cầu Báo Nghỉ &amp; Học Bù</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Chỉ áp dụng cho các lớp đang diễn ra có lịch học sắp tới
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setCreateModalOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-4">
                  {error && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700">
                      {error}
                    </div>
                  )}

                  {activeClasses.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-500 space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                        <Calendar size={22} />
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-slate-800 text-sm">Hiện không có lớp học nào đang diễn ra</p>
                        <p className="text-slate-500 max-w-xs mx-auto leading-relaxed">
                          Các lớp đã kết thúc hoặc đã hủy không thể tạo đơn báo nghỉ.
                        </p>
                      </div>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setCreateModalOpen(false)}
                          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                        >
                          Đóng
                        </button>
                        <Link
                          to={isTutorRole ? '/tutor/classes' : '/client/classes'}
                          onClick={() => setCreateModalOpen(false)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl"
                        >
                          Xem danh sách lớp học
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <form id="create-leave-form" onSubmit={handleSubmitLeave} className="space-y-4 text-xs">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Chọn lớp đang học *
                        </label>
                        <select
                          value={selectedClassId}
                          onChange={(e) => setSelectedClassId(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-600 cursor-pointer"
                        >
                          {activeClasses.map((cls) => (
                            <option key={cls.id} value={cls.id}>
                              {cls.tutorRequest?.subject || 'Lớp học'} — Bé {cls.student?.fullName || 'Học sinh'}
                              {!isTutorRole && cls.tutor?.fullName ? ` (GS. ${cls.tutor.fullName})` : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Buổi học cần xin nghỉ *
                        </label>
                        {sessions.length === 0 ? (
                          <span className="block p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-medium">
                            Lớp học này hiện chưa có lịch học sắp tới để báo nghỉ.
                          </span>
                        ) : (
                          <select
                            value={selectedSessionId}
                            onChange={(e) => setSelectedSessionId(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-600 cursor-pointer"
                          >
                            {sessions.map((s) => (
                              <option key={s.id} value={s.id}>
                                {formatDateWithWeekday(s.scheduledTime)} •{' '}
                                {new Date(s.scheduledTime).toLocaleTimeString('vi-VN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Lý do xin nghỉ *
                        </label>
                        <textarea
                          rows={2}
                          required
                          placeholder="Nhập lý do xin nghỉ buổi học..."
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-600 resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Hình thức nghỉ
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setWithMakeup(true)}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                              withMakeup
                                ? 'bg-indigo-50 border-indigo-400 text-indigo-700 ring-2 ring-indigo-100'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            Nghỉ &amp; Đề xuất bù
                          </button>
                          <button
                            type="button"
                            onClick={() => setWithMakeup(false)}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                              !withMakeup
                                ? 'bg-amber-50 border-amber-400 text-amber-800 ring-2 ring-amber-100'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            Nghỉ không dạy bù
                          </button>
                        </div>
                      </div>

                      {withMakeup ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                              Ngày đề xuất học bù *
                            </label>
                            <DateInput
                              required
                              min={toLocalDateKey(new Date())}
                              value={rescheduleDatePart}
                              onChange={(iso) => setRescheduleDatePart(iso)}
                              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-600"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                              Giờ học bù (24h) *
                            </label>
                            <div className="flex items-center gap-1.5">
                              <select
                                aria-label="Giờ học bù"
                                value={makeupHour || '19'}
                                onChange={(e) => setRescheduleTimePart(`${e.target.value}:${makeupMinute || '30'}`)}
                                className="flex-1 px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-600 cursor-pointer"
                              >
                                {Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0')).map((hh) => (
                                  <option key={hh} value={hh}>{hh} giờ</option>
                                ))}
                              </select>
                              <span className="font-bold text-slate-400">:</span>
                              <select
                                aria-label="Phút học bù"
                                value={makeupMinute || '30'}
                                onChange={(e) => setRescheduleTimePart(`${makeupHour || '19'}:${e.target.value}`)}
                                className="flex-1 px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-600 cursor-pointer"
                              >
                                {['00', '15', '30', '45'].map((mm) => (
                                  <option key={mm} value={mm}>{mm} phút</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-[11px] leading-relaxed">
                          Buổi học này sẽ được đánh dấu hủy khi đối phương duyệt, không tạo buổi bù và không tính vào học phí tháng.
                        </div>
                      )}

                      <div className="p-3 bg-indigo-50 border border-indigo-200/70 rounded-xl text-indigo-800 text-[11px] leading-relaxed">
                        <strong>Quy định:</strong>{' '}
                        {isTutorRole
                          ? 'Gia sư cần báo trước tối thiểu 24 tiếng để phụ huynh sắp xếp lịch.'
                          : 'Phụ huynh/học sinh nên báo trước tối thiểu 4 tiếng để gia sư chủ động di chuyển.'}
                      </div>
                    </form>
                  )}
                </div>

                {activeClasses.length > 0 && (
                  <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setCreateModalOpen(false)}
                      className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      form="create-leave-form"
                      disabled={submitting || !selectedSessionId}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm transition-all"
                    >
                      {submitting ? 'Đang gửi...' : 'Gửi Yêu Cầu Báo Nghỉ'}
                    </button>
                  </div>
                )}
              </div>
            </div>,
            document.body,
          )}

        {/* Modal Xem Chi Tiết Đơn Báo Nghỉ & Học Bù */}
        {detailLeave &&
          createPortal(
            (() => {
              const isTutorSender = detailLeave.senderType === 'TUTOR';
              const isApproved = detailLeave.status === 'APPROVED';
              const isRejected = detailLeave.status === 'REJECTED';
              const classClosed =
                detailLeave.session?.class?.status === 'CLOSED' ||
                detailLeave.session?.class?.status === 'CANCELLED';
              const canApproveDetail =
                !classClosed &&
                detailLeave.status === 'PENDING' &&
                ((isParentRole && isTutorSender) || (isTutorRole && !isTutorSender));

              return (
                <div
                  className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
                  onClick={() => setDetailLeave(null)}
                >
                  <div
                    className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden text-left"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                            <Calendar size={18} className="text-indigo-600 shrink-0" />
                            <span>Chi Tiết Đơn Báo Nghỉ</span>
                          </h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              isApproved
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : isRejected
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {isApproved ? 'Đã duyệt' : isRejected ? 'Đã từ chối' : 'Chờ duyệt'}
                          </span>
                          {detailLeave.isLateLeave && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              Báo trễ
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Gửi lúc {detailLeave.createdAt ? formatDateTime(detailLeave.createdAt) : '—'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDetailLeave(null)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer shrink-0"
                        title="Đóng"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div className="p-6 overflow-y-auto space-y-4 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                            <User size={11} /> Người gửi yêu cầu
                          </div>
                          <div className="font-bold text-slate-800">{detailLeave.senderName}</div>
                          <span
                            className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                              isTutorSender
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            }`}
                          >
                            {isTutorSender ? 'Gia sư xin nghỉ' : 'Gia đình báo nghỉ'}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                            Lớp học
                          </div>
                          <div className="font-bold text-slate-800">
                            {detailLeave.session?.class?.tutorRequest?.subject || 'Lớp học'}
                            {detailLeave.session?.class?.tutorRequest?.grade
                              ? ` (${detailLeave.session.class.tutorRequest.grade})`
                              : ''}
                          </div>
                          {detailLeave.session?.class?.student?.fullName && (
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              HS: {detailLeave.session.class.student.fullName}
                            </div>
                          )}
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                            <Clock size={11} /> Buổi học gốc xin nghỉ
                          </div>
                          <div className="font-bold text-slate-800">
                            {detailLeave.session?.scheduledTime
                              ? `${formatDateWithWeekday(detailLeave.session.scheduledTime)} • ${new Date(detailLeave.session.scheduledTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
                              : '—'}
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200/70">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 mb-1">
                            Hình thức &amp; Lịch bù đề xuất
                          </div>
                          {detailLeave.rescheduleTime ? (
                            <div className="font-bold text-indigo-700">
                              {formatDateWithWeekday(detailLeave.rescheduleTime)} •{' '}
                              {new Date(detailLeave.rescheduleTime).toLocaleTimeString('vi-VN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          ) : (
                            <div className="font-semibold text-slate-600">Nghỉ không dạy bù</div>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-bold text-slate-700 mb-1.5">
                          Lý do xin nghỉ
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 leading-relaxed whitespace-pre-wrap">
                          {detailLeave.reason || 'Không có ghi chú lý do.'}
                        </div>
                      </div>

                      {detailLeave.isLateLeave && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] flex items-start gap-2">
                          <AlertTriangle size={14} className="shrink-0 mt-0.5 text-rose-600" />
                          <span>
                            {isTutorSender
                              ? 'Đơn được gửi sát giờ dạy (dưới 24 tiếng trước ca học). Nếu được duyệt sẽ ảnh hưởng điểm tín nhiệm của gia sư.'
                              : 'Đơn được gửi sát giờ học (dưới 4 tiếng trước ca học).'}
                          </span>
                        </div>
                      )}

                      {isApproved && (isTutorSender ? detailLeave.parentApprovedAt : detailLeave.updatedAt) && (
                        <div className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded-xl px-3.5 py-2">
                          Đã được phê duyệt vào lúc{' '}
                          <strong>
                            {formatDateTime(isTutorSender ? detailLeave.parentApprovedAt : detailLeave.updatedAt)}
                          </strong>
                          .
                        </div>
                      )}
                    </div>

                    <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setDetailLeave(null)}
                        className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                      >
                        Đóng
                      </button>
                      {canApproveDetail && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const lv = detailLeave;
                              setDetailLeave(null);
                              setConfirmAction({ action: 'REJECT', leave: lv });
                            }}
                            className="px-4 py-2 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-xs font-bold rounded-xl cursor-pointer transition-colors"
                          >
                            Từ chối
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const lv = detailLeave;
                              setDetailLeave(null);
                              setConfirmAction({ action: 'APPROVE', leave: lv });
                            }}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-colors"
                          >
                            {detailLeave.rescheduleTime ? 'Duyệt & Tạo lịch bù' : 'Duyệt đơn nghỉ'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })(),
            document.body,
          )}

        <ConfirmModal
          isOpen={Boolean(confirmAction)}
          title={
            confirmAction?.action === 'REJECT'
              ? 'Xác nhận từ chối đơn xin nghỉ'
              : confirmAction?.leave?.rescheduleTime
                ? 'Xác nhận duyệt nghỉ & đổi lịch bù'
                : 'Xác nhận duyệt nghỉ không dạy bù'
          }
          message={
            confirmAction
              ? confirmAction.action === 'REJECT'
                ? `Bạn có chắc chắn muốn từ chối đơn xin nghỉ của ${confirmAction.leave.senderName}? Buổi học gốc vẫn giữ nguyên lịch.`
                : confirmAction.leave.rescheduleTime
                  ? `Duyệt đơn nghỉ của ${confirmAction.leave.senderName}? Buổi học gốc sẽ chuyển sang Đã hủy và hệ thống tự tạo buổi học bù vào ${formatDateWithWeekday(confirmAction.leave.rescheduleTime)} lúc ${new Date(confirmAction.leave.rescheduleTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}.`
                  : `Duyệt đơn nghỉ (không dạy bù) của ${confirmAction.leave.senderName}? Buổi học gốc sẽ được đánh dấu hủy và không tính học phí tháng.`
              : ''
          }
          confirmText={confirmAction?.action === 'REJECT' ? 'Xác nhận từ chối' : 'Xác nhận duyệt'}
          cancelText="Quay lại"
          isDestructive={confirmAction?.action === 'REJECT'}
          onCancel={() => setConfirmAction(null)}
          onConfirm={async () => {
            if (!confirmAction) return;
            const current = confirmAction;
            if (current.action === 'REJECT') {
              await handleRejectLeave(current.leave.id, current.leave.senderType);
            } else {
              await handleApproveLeave(current.leave.id, current.leave.senderType);
            }
          }}
        />
      </div>
    </PageTemplate>
  );
}
