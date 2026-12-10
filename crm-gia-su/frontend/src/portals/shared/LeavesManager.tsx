import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Calendar, Plus, RefreshCw, CheckCircle2, Clock,
  AlertTriangle, Filter, User, X
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
import { formatDate, formatDateTime, formatDateWithWeekday } from '../../utils/date';
import DateInput from '../../components/DateInput';

export default function LeavesManager() {
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');

  // Đơn nghỉ
  const [tutorLeaves, setTutorLeaves] = useState<any[]>([]);
  const [studentLeaves, setStudentLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Tab filter: 'ALL' | 'STUDENT' | 'TUTOR' | 'PENDING' | 'APPROVED'
  const [filterTab, setFilterTab] = useState<'ALL' | 'STUDENT' | 'TUTOR' | 'PENDING' | 'APPROVED'>('ALL');

  // Modal tạo đơn báo nghỉ
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [reason, setReason] = useState('');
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
    if (!selectedSessionId || !reason.trim() || !rescheduleDatePart || !rescheduleTimePart) {
      setError('Vui lòng chọn buổi học, lý do và thời gian học bù');
      return;
    }

    setSubmitting(true);
    setError(null);

    const combinedDateTime = `${rescheduleDatePart}T${rescheduleTimePart}:00`;
    const endpoint = isTutorRole ? '/api/v1/leaves/tutor' : '/api/v1/leaves/student';
    const payload = isTutorRole
      ? { sessionId: selectedSessionId, reason: reason.trim(), rescheduleSuggested: new Date(combinedDateTime).toISOString() }
      : { sessionId: selectedSessionId, reason: reason.trim(), rescheduledTo: new Date(combinedDateTime).toISOString() };

    try {
      await api.post(endpoint, payload);
      toast.success(
        isTutorRole
          ? 'Đã gửi đơn xin nghỉ dạy. Lịch bù đang chờ Phụ huynh phê duyệt.'
          : 'Đã gửi đơn báo nghỉ học. Lịch bù đang chờ Gia sư phê duyệt.'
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

  const filteredLeaves = allLeaves.filter((l) => {
    if (filterTab === 'ALL') return true;
    if (filterTab === 'STUDENT') return l.senderType === 'STUDENT';
    if (filterTab === 'TUTOR') return l.senderType === 'TUTOR';
    if (filterTab === 'PENDING') return l.status === 'PENDING';
    if (filterTab === 'APPROVED') return l.status === 'APPROVED';
    return true;
  });

  const pendingCount = allLeaves.filter((l) => l.status === 'PENDING').length;

  return (
    <PageTemplate
      title="Đơn Báo Nghỉ & Học Bù"
      subtitle="Theo dõi và quản lý các yêu cầu hoãn lịch học, xếp lịch dạy bù giữa Phụ huynh và Gia sư"
      badge={isTutorRole ? 'Gia Sư' : 'Phụ Huynh'}
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {/* Top Control Bar: Nút Tạo đơn + Nút làm mới */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setFilterTab('ALL')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'ALL'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Tất cả ({allLeaves.length})
            </button>
            <button
              onClick={() => setFilterTab('PENDING')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'PENDING'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Chờ duyệt ({pendingCount})
            </button>
            <button
              onClick={() => setFilterTab('APPROVED')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'APPROVED'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Đã duyệt ({allLeaves.filter((l) => l.status === 'APPROVED').length})
            </button>
            <button
              onClick={() => setFilterTab('STUDENT')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'STUDENT'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Gia đình báo nghỉ ({studentLeaves.length})
            </button>
            <button
              onClick={() => setFilterTab('TUTOR')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'TUTOR'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Gia sư xin nghỉ ({tutorLeaves.length})
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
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
          <div className="space-y-3">
            {filteredLeaves.map((leave) => {
              const isTutorSender = leave.senderType === 'TUTOR';
              const isApproved = leave.status === 'APPROVED';
              const canApprove =
                leave.status === 'PENDING' &&
                ((isParentRole && isTutorSender) || (isTutorRole && !isTutorSender));

              return (
                <div
                  key={`${leave.senderType}-${leave.id}`}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:border-indigo-200 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          isTutorSender
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                        }`}
                      >
                        {isTutorSender ? '👨‍🏫 Gia sư xin nghỉ' : '👩 Gia đình báo nghỉ'}
                      </span>

                      <span className="text-xs font-bold text-slate-800">
                        {leave.senderName}
                      </span>

                      {leave.isLateLeave && (
                        <span className="px-2 py-0.5 text-[10px] bg-rose-50 border border-rose-200 text-rose-700 font-bold rounded-full">
                          Báo trễ
                        </span>
                      )}

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          isApproved
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {isApproved ? 'Đã phê duyệt' : 'Đang chờ duyệt'}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <p>
                        <strong className="text-slate-700">Lý do nghỉ:</strong> "{leave.reason}"
                      </p>
                      <p>
                        <strong className="text-slate-700">Đề xuất học bù:</strong>{' '}
                        <strong className="text-indigo-600 font-bold">
                          {leave.rescheduleTime
                            ? `${formatDateWithWeekday(leave.rescheduleTime)} lúc ${new Date(leave.rescheduleTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
                            : 'Chưa chọn'}
                        </strong>
                      </p>
                    </div>

                    {leave.createdAt && (
                      <div className="text-[11px] text-slate-400">
                        Gửi lúc: {formatDateTime(leave.createdAt)}
                      </div>
                    )}
                  </div>

                  {canApprove && (
                    <div className="shrink-0 flex items-center gap-2">
                      <button
                        onClick={() => handleApproveLeave(leave.id, leave.senderType)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm transition-all flex items-center gap-1.5"
                      >
                        <CheckCircle2 size={14} />
                        <span>Duyệt nghỉ & Đổi lịch bù</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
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
      </div>
    </PageTemplate>
  );
}
