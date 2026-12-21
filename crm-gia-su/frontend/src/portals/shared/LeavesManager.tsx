import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import {
  Calendar, Plus, RefreshCw, CheckCircle2, Clock,
  AlertTriangle, Filter, User, X
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
import { formatDate, formatDateTime, formatDateWithWeekday } from '../../utils/date';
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

  // Modal tạo đơn báo nghỉ
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    action: 'APPROVE' | 'REJECT';
    leave: any;
  } | null>(null);
  const [reason, setReason] = useState('');
  const [withMakeup, setWithMakeup] = useState(true);
  const [rescheduleDatePart, setRescheduleDatePart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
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

      const clsList = classesRes.data || [];
      setClasses(clsList);
      if (clsList.length > 0 && !selectedClassId) {
        setSelectedClassId(clsList[0].id);
      }
    } catch (err) {
      console.error('Không thể tải thông tin đơn nghỉ/lớp học', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async (classId: string) => {
    if (!classId) return;
    try {
      const res = await api.get(`/api/v1/sessions?classId=${classId}`);
      const scheduledSessions = (res.data || []).filter((s: any) => s.status === 'SCHEDULED');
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
    }
  }, [selectedClassId]);

  const handleSubmitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSessionId || !reason.trim()) {
      setError('Vui lòng chọn buổi học và nhập lý do xin nghỉ');
      return;
    }
    if (withMakeup && (!rescheduleDatePart || !rescheduleTimePart)) {
      setError('Vui lòng chọn ngày giờ đề xuất học bù, hoặc chuyển sang "Nghỉ không dạy bù"');
      return;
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

  return (
    <PageTemplate
      title="Đơn Báo Nghỉ & Học Bù"
      subtitle="Theo dõi và quản lý các yêu cầu hoãn lịch học, xếp lịch dạy bù giữa Phụ huynh và Gia sư"
      badge={isTutorRole ? 'Gia Sư' : 'Phụ Huynh'}
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {/* Top Control Bar: 3 Dropdown lọc gọn gàng + Nút Tạo đơn */}
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Lọc theo trạng thái"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as LeaveStatusFilter)}
              className="px-3 py-2 bg-white border border-slate-200 hover:border-indigo-300 focus:border-indigo-500 rounded-xl text-xs font-semibold text-slate-700 outline-none cursor-pointer shadow-sm"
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
              className="px-3 py-2 bg-white border border-slate-200 hover:border-indigo-300 focus:border-indigo-500 rounded-xl text-xs font-semibold text-slate-700 outline-none cursor-pointer shadow-sm"
            >
              <option value="ALL">Tất cả người gửi ({leavesByClass.length})</option>
              <option value="STUDENT">Gia đình báo nghỉ ({studentLeaveCount})</option>
              <option value="TUTOR">Gia sư xin nghỉ ({tutorLeaveCount})</option>
            </select>

            {classes.length > 1 && (
              <select
                aria-label="Lọc theo lớp học"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-200 hover:border-indigo-300 focus:border-indigo-500 rounded-xl text-xs font-semibold text-slate-700 outline-none cursor-pointer shadow-sm"
              >
                <option value="ALL">Tất cả lớp ({classes.length})</option>
                {classes.map((cls: any) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.tutorRequest?.subject || 'Lớp'} — Bé {cls.student?.fullName || 'Học sinh'}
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
                className="px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer transition-colors"
              >
                Xóa lọc
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
            <button
              onClick={fetchLeavesAndClasses}
              className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl cursor-pointer transition-colors shadow-sm"
              title="Làm mới danh sách"
            >
              <RefreshCw size={15} />
            </button>
            <button
              onClick={() => {
                setError(null);
                setCreateModalOpen(true);
              }}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Plus size={16} />
              <span>Tạo Yêu Cầu Báo Nghỉ</span>
            </button>
          </div>
        </div>

        {/* Danh Sách Đơn Nghỉ Toàn Màn Hình */}
        {loading ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 text-slate-400 text-xs flex flex-col items-center gap-2.5">
            <RefreshCw size={24} className="animate-spin text-indigo-600" />
            <span>Đang tải danh sách đơn báo nghỉ...</span>
          </div>
        ) : filteredLeaves.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-slate-200/80 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <Calendar size={24} />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800">Không có đơn báo nghỉ nào</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                Các yêu cầu dời lịch học hoặc xin nghỉ từ cả Gia sư và Phụ huynh sẽ được liệt kê tại đây.
              </p>
            </div>
            <button
              onClick={() => {
                setError(null);
                setCreateModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm cursor-pointer"
            >
              <Plus size={14} /> Tạo đơn báo nghỉ ngay
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5 whitespace-nowrap">Người gửi</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Lớp / Buổi gốc</th>
                    <th className="px-4 py-3.5 min-w-[200px]">Lý do nghỉ</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Hình thức / Lịch bù</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Trạng thái</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeaves.map((leave) => {
                    const isTutorSender = leave.senderType === 'TUTOR';
                    const isApproved = leave.status === 'APPROVED';
                    const isRejected = leave.status === 'REJECTED';
                    const canApprove =
                      leave.status === 'PENDING' &&
                      ((isParentRole && isTutorSender) || (isTutorRole && !isTutorSender));

                    return (
                      <tr
                        key={`${leave.senderType}-${leave.id}`}
                        className="hover:bg-slate-50/80 transition-colors align-middle"
                      >
                        <td className="px-4 py-3.5 whitespace-nowrap">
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

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="font-semibold text-slate-800">
                            {leave.session?.class?.tutorRequest?.subject || 'Lớp học'}
                            {leave.session?.class?.student?.fullName
                              ? ` • Bé ${leave.session.class.student.fullName}`
                              : ''}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {leave.session?.scheduledTime
                              ? `${formatDateWithWeekday(leave.session.scheduledTime)} • ${new Date(leave.session.scheduledTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
                              : '—'}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 max-w-[280px]">
                          <p className="text-slate-600 leading-relaxed line-clamp-2" title={leave.reason}>
                            {leave.reason}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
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

                        <td className="px-4 py-3.5 whitespace-nowrap">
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

                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          {canApprove ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => setConfirmAction({ action: 'REJECT', leave })}
                                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-lg cursor-pointer transition-all inline-flex items-center gap-1"
                              >
                                <X size={13} />
                                <span>Từ chối</span>
                              </button>
                              <button
                                onClick={() => setConfirmAction({ action: 'APPROVE', leave })}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg cursor-pointer shadow-xs transition-all inline-flex items-center gap-1"
                              >
                                <CheckCircle2 size={13} />
                                <span>{leave.rescheduleTime ? 'Duyệt' : 'Duyệt nghỉ'}</span>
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
            <div className="px-4 py-2.5 bg-slate-50/70 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Hiển thị {filteredLeaves.length} / {allLeaves.length} đơn báo nghỉ</span>
              <span>{pendingCount > 0 ? `${pendingCount} đơn đang chờ duyệt` : 'Không có đơn chờ duyệt'}</span>
            </div>
          </div>
        )}

        {/* Modal Tạo Yêu Cầu Báo Nghỉ */}
        {createModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Calendar size={18} className="text-indigo-600" />
                  <span>Tạo Yêu Cầu Báo Nghỉ & Học Bù</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              {classes.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-500 space-y-2">
                  <p>Bạn chưa có lớp học nào đang diễn ra để báo nghỉ.</p>
                  <button
                    onClick={() => setCreateModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitLeave} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Chọn Lớp học
                    </label>
                    <select
                      value={selectedClassId}
                      onChange={(e) => setSelectedClassId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-600 cursor-pointer"
                    >
                      {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.tutorRequest?.subject || 'Lớp học'} •{' '}
                          {isTutorRole
                            ? `Học sinh: ${cls.student?.fullName}`
                            : `Gia sư: ${cls.tutor?.fullName}`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Buổi học cần xin nghỉ
                    </label>
                    {sessions.length === 0 ? (
                      <span className="block p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-medium">
                        Lớp học này hiện chưa có lịch học sắp tới để báo nghỉ.
                      </span>
                    ) : (
                      <select
                        value={selectedSessionId}
                        onChange={(e) => setSelectedSessionId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-600 cursor-pointer"
                      >
                        {sessions.map((s) => (
                          <option key={s.id} value={s.id}>
                            {formatDateWithWeekday(s.scheduledTime)} • {new Date(s.scheduledTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Lý do xin nghỉ
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Nhập lý do xin nghỉ buổi học..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-600 resize-none"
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
                        className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                          withMakeup
                            ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Nghỉ & Đề xuất bù
                      </button>
                      <button
                        type="button"
                        onClick={() => setWithMakeup(false)}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                          !withMakeup
                            ? 'bg-amber-50 border-amber-400 text-amber-800'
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
                          Ngày đề xuất học bù (dd/mm/yyyy) *
                        </label>
                        <DateInput
                          required
                          min={new Date().toISOString().split('T')[0]}
                          value={rescheduleDatePart}
                          onChange={(iso) => setRescheduleDatePart(iso)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Giờ học bù đề xuất *
                        </label>
                        <input
                          type="time"
                          required
                          value={rescheduleTimePart}
                          onChange={(e) => setRescheduleTimePart(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-600"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-[11px] leading-relaxed">
                      Buổi học này sẽ được đánh dấu hủy khi đối phương duyệt, không tạo buổi bù và không tính vào học phí tháng.
                    </div>
                  )}

                  <div className="p-3 bg-indigo-50 border border-indigo-200/70 rounded-xl text-indigo-800 text-[11px] leading-relaxed">
                    💡 <strong>Quy định:</strong>{' '}
                    {isTutorRole
                      ? 'Gia sư cần báo trước tối thiểu 24 tiếng để phụ huynh sắp xếp lịch.'
                      : 'Phụ huynh/học sinh nên báo trước tối thiểu 4 tiếng để gia sư chủ động di chuyển.'}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setCreateModalOpen(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !selectedSessionId}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm transition-all"
                    >
                      {submitting ? 'Đang gửi...' : 'Gửi Yêu Cầu Báo Nghỉ'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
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
          onConfirm={() => {
            if (!confirmAction) return;
            if (confirmAction.action === 'REJECT') {
              handleRejectLeave(confirmAction.leave.id, confirmAction.leave.senderType);
            } else {
              handleApproveLeave(confirmAction.leave.id, confirmAction.leave.senderType);
            }
          }}
        />
      </div>
    </PageTemplate>
  );
}
