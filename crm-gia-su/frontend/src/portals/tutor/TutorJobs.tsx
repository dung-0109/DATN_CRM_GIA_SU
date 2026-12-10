import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { 
  Briefcase, Calendar, DollarSign, ArrowLeft, Loader, Send, X, 
  CheckCircle, ShieldAlert, Phone, MapPin, Clock, Star, AlertCircle, 
  Check, QrCode, RefreshCw, FileText, UserCheck, MessageSquare
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/date';

export default function TutorJobs() {
  const [activeTab, setActiveTab] = useState<'assigned' | 'public'>('assigned');
  
  // Lớp được đề xuất riêng
  const [assignedRequests, setAssignedRequests] = useState<any[]>([]);
  // Lớp công khai tham khảo
  const [publicRequests, setPublicRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal nộp cọc
  const [depositingRequest, setDepositingRequest] = useState<any | null>(null);
  const [submittingDeposit, setSubmittingDeposit] = useState(false);

  // Modal phản hồi lịch dạy thử
  const [reschedulingRequest, setReschedulingRequest] = useState<any | null>(null);
  const [counterSchedule, setCounterSchedule] = useState('');
  const [submittingReschedule, setSubmittingReschedule] = useState(false);

  // Modal đánh giá buổi dạy thử
  const [evaluatingRequest, setEvaluatingRequest] = useState<any | null>(null);
  const [tutorTrialNotes, setTutorTrialNotes] = useState('');
  const [submittingTrialEval, setSubmittingTrialEval] = useState(false);

  // Modal ứng tuyển công khai
  const [applyingRequest, setApplyingRequest] = useState<any | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submittingApply, setSubmittingApply] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [assignedRes, publicRes] = await Promise.all([
        api.get('/api/v1/tutor-requests/assigned').catch(() => ({ data: [] })),
        api.get('/api/v1/tutor-requests').catch(() => ({ data: [] })),
      ]);
      setAssignedRequests(assignedRes.data || []);
      setPublicRequests(publicRes.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể tải dữ liệu lớp học');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 1. Gia sư nộp cọc nhận lớp
  const handleConfirmDeposit = async () => {
    if (!depositingRequest) return;
    setSubmittingDeposit(true);
    try {
      const res = await api.post(`/api/v1/tutor-requests/${depositingRequest.id}/accept-deposit`);
      toast.success(res.data?.message || 'Nộp cọc thành công! Đã mở khóa liên hệ phụ huynh.');
      setDepositingRequest(null);
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Nộp cọc thất bại');
    } finally {
      setSubmittingDeposit(false);
    }
  };

  // 2. Gia sư từ chối nhận lớp
  const handleRejectAssignment = async (requestId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn từ chối nhận lớp này?')) return;
    try {
      const res = await api.post(`/api/v1/tutor-requests/${requestId}/reject-assignment`, {
        reason: 'Gia sư bận lịch hoặc không thuận tiện di chuyển',
      });
      toast.success(res.data?.message || 'Đã từ chối nhận lớp');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể từ chối lớp');
    }
  };

  // 3. Gia sư đồng ý lịch dạy thử
  const handleAgreeTrialSchedule = async (requestId: string) => {
    try {
      await api.post(`/api/v1/tutor-requests/${requestId}/respond-trial-schedule`, {
        agree: true,
      });
      toast.success('Đã xác nhận đồng ý lịch dạy thử!');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thao tác thất bại');
    }
  };

  // 4. Gia sư đề xuất lại lịch dạy thử khác
  const handleSubmitReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedulingRequest || !counterSchedule.trim()) return;
    setSubmittingReschedule(true);
    try {
      await api.post(`/api/v1/tutor-requests/${reschedulingRequest.id}/respond-trial-schedule`, {
        agree: false,
        counterSchedule: counterSchedule.trim(),
      });
      toast.success('Đã gửi đề xuất lịch dạy thử mới cho phụ huynh!');
      setReschedulingRequest(null);
      setCounterSchedule('');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi đề xuất');
    } finally {
      setSubmittingReschedule(false);
    }
  };

  // 5. Gia sư bấm xác nhận đã hoàn thành buổi dạy thử
  const handleCompleteTrial = async (requestId: string) => {
    if (!window.confirm('Xác nhận bạn đã hoàn thành buổi dạy thử thực tế với học sinh?')) return;
    try {
      await api.post(`/api/v1/tutor-requests/${requestId}/complete-trial`);
      toast.success('Đã xác nhận hoàn thành buổi dạy thử! Vui lòng viết nhận xét đánh giá buổi học.');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể xác nhận hoàn thành');
    }
  };

  // 6. Gia sư gửi nhận xét đánh giá buổi dạy thử
  const handleSubmitTrialEval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evaluatingRequest || !tutorTrialNotes.trim()) return;
    setSubmittingTrialEval(true);
    try {
      await api.post(`/api/v1/tutor-requests/${evaluatingRequest.id}/evaluate-trial-tutor`, {
        notes: tutorTrialNotes.trim(),
      });
      toast.success('Đã lưu nhận xét đánh giá buổi dạy thử thành công!');
      setEvaluatingRequest(null);
      setTutorTrialNotes('');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi nhận xét');
    } finally {
      setSubmittingTrialEval(false);
    }
  };

  // 7. Ứng tuyển lớp công khai
  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingRequest) return;
    setSubmittingApply(true);
    try {
      await api.post(`/api/v1/tutor-requests/${applyingRequest.id}/apply`, { coverLetter });
      toast.success('Ứng tuyển thành công! Vui lòng chờ trung tâm thẩm định và ghép lớp.');
      setApplyingRequest(null);
      setCoverLetter('');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Ứng tuyển thất bại');
    } finally {
      setSubmittingApply(false);
    }
  };

  return (
    <PageTemplate
      title="Danh sách lớp tuyển & Quản lý ứng tuyển"
      subtitle="Tìm kiếm lớp tuyển gia sư, nộp cọc giữ lớp VietQR và theo dõi tiến trình dạy thử"
      badge="Lớp tuyển & Ứng tuyển"
    >
      <div className="w-full space-y-6 text-left font-sans text-[#566a7f]">
        {/* Navigation & Tabs */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <Link
            to="/tutor"
            className="text-xs font-semibold text-[#697a8d] hover:text-[#696cff] bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> Về Trang Tổng Quan
          </Link>

          <div className="flex bg-[#f5f5f9] p-1 rounded-xl border border-gray-200">
            <button
              onClick={() => setActiveTab('assigned')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'assigned'
                  ? 'bg-white text-[#696cff] shadow-sm'
                  : 'text-[#697a8d] hover:text-[#566a7f]'
              }`}
            >
              <Briefcase size={14} />
              Tiến Trình Ứng Tuyển & Dạy Thử
              {assignedRequests.length > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-[#ffab00] text-white">
                  {assignedRequests.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('public')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'public'
                  ? 'bg-white text-[#696cff] shadow-sm'
                  : 'text-[#697a8d] hover:text-[#566a7f]'
              }`}
            >
              <Calendar size={14} />
              Bảng Tin Lớp Tuyển
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-[#a1acb8] text-sm flex flex-col items-center gap-3">
            <Loader size={32} className="animate-spin text-[#696cff]" />
            Đang tải dữ liệu lớp học...
          </div>
        ) : error ? (
          <div className="p-4 bg-[#ffe0db] border border-[#ff3e1d]/40 rounded-xl text-center text-[#ff3e1d] text-xs font-semibold">
            {error}
          </div>
        ) : activeTab === 'assigned' ? (
          /* TAB 1: LỚP TRUNG TÂM ĐỀ XUẤT CHO GIA SƯ */
          assignedRequests.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-16 text-center text-[#a1acb8] space-y-3">
              <Briefcase size={40} className="mx-auto text-gray-300" />
              <p className="text-sm font-semibold">Hiện chưa có lớp nào được trung tâm điều phối cho bạn.</p>
              <p className="text-xs text-gray-400">
                Hãy hoàn thiện hồ sơ năng lực và các môn dạy để được hệ thống Smart Matching ưu tiên gợi ý!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {assignedRequests.map((req) => {
                const depositVal = Number(req.depositAmount || req.sessionsPerWeek * 250000);
                const isPaid = req.depositPaid;

                return (
                  <div
                    key={req.id}
                    className="bg-white border border-gray-100 hover:border-[#696cff]/40 rounded-2xl p-6 shadow-sm space-y-6 transition-all"
                  >
                    {/* Header Card */}
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="px-3 py-1 text-xs font-black rounded-lg bg-[#e7e7ff] text-[#696cff]">
                            {req.subject}
                          </span>
                          <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-gray-100 text-[#566a7f]">
                            {req.grade}
                          </span>
                          <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-[#fff2d6] text-[#ffab00]">
                            {req.sessionsPerWeek} buổi / tuần
                          </span>
                        </div>
                        <h3 className="text-lg font-black text-[#566a7f] mt-2">
                          Học sinh: {req.student?.fullName} ({req.student?.grade || req.grade})
                        </h3>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-gray-400 font-medium">Học phí gia sư nhận</p>
                        <p className="text-lg font-black text-[#71dd37]">
                          {Number(req.budgetPerSession).toLocaleString()} đ / buổi
                        </p>
                      </div>
                    </div>

                    {/* Progress Banner */}
                    <div className="p-4 rounded-xl bg-[#f8f9fa] border border-gray-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-sm ${
                            isPaid ? 'bg-[#71dd37]' : 'bg-[#ffab00]'
                          }`}
                        >
                          {isPaid ? <Check size={20} /> : <QrCode size={20} />}
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Trạng thái cam kết</p>
                          <p className="text-sm font-bold text-[#566a7f]">
                            {isPaid ? '✅ Đã nộp cọc - Đã mở khóa liên hệ' : `⏳ Chờ nộp cọc: ${depositVal.toLocaleString()} đ`}
                          </p>
                        </div>
                      </div>

                      {!isPaid ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setDepositingRequest(req)}
                            className="px-4 py-2 bg-[#696cff] hover:bg-[#5f61e6] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5"
                          >
                            <QrCode size={14} /> Nhận Lớp & Nộp Cọc ({depositVal.toLocaleString()} đ)
                          </button>
                          <button
                            onClick={() => handleRejectAssignment(req.id)}
                            className="px-3 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-600 text-xs font-semibold rounded-xl transition-all"
                          >
                            Từ chối
                          </button>
                        </div>
                      ) : (
                        <span className="px-3 py-1 text-xs font-bold text-[#71dd37] bg-[#e8fadf] rounded-lg">
                          Đã thanh toán cọc ngày {req.depositPaidAt ? formatDate(req.depositPaidAt) : 'vừa xong'}
                        </span>
                      )}
                    </div>

                    {/* Thông tin chi tiết */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {/* Cột 1: Thông tin liên hệ Phụ huynh */}
                      <div className="p-4 rounded-xl bg-white border border-gray-200/80 space-y-2">
                        <p className="font-bold text-[#566a7f] flex items-center gap-1.5 border-b border-gray-100 pb-2">
                          <UserCheck size={14} className="text-[#696cff]" /> Thông tin Phụ huynh (Client)
                        </p>
                        <p><span className="text-gray-400">Họ tên PH:</span> <strong className="text-[#566a7f]">{req.parent?.fullName}</strong></p>
                        <p className="flex items-center gap-2">
                          <span className="text-gray-400">Số điện thoại:</span>
                          {isPaid ? (
                            <a
                              href={`tel:${req.parent?.phone}`}
                              className="font-bold text-[#696cff] bg-[#e7e7ff] px-2 py-0.5 rounded flex items-center gap-1"
                            >
                              <Phone size={12} /> {req.parent?.phone}
                            </a>
                          ) : (
                            <span className="text-gray-400 italic font-mono bg-gray-100 px-2 py-0.5 rounded">
                              *** (Mở sau khi nộp cọc)
                            </span>
                          )}
                        </p>
                        <p className="flex items-start gap-1.5">
                          <span className="text-gray-400 shrink-0">Địa chỉ:</span>
                          <span className="font-medium text-[#566a7f]">
                            {isPaid ? req.parent?.address : `${req.parent?.district || ''}, ${req.parent?.province || ''} ***`}
                          </span>
                        </p>
                      </div>

                      {/* Cột 2: Lịch học & Yêu cầu */}
                      <div className="p-4 rounded-xl bg-white border border-gray-200/80 space-y-2">
                        <p className="font-bold text-[#566a7f] flex items-center gap-1.5 border-b border-gray-100 pb-2">
                          <Clock size={14} className="text-[#ffab00]" /> Lịch học & Yêu cầu gia đình
                        </p>
                        <p><span className="text-gray-400">Lịch mong muốn:</span> <strong className="text-[#566a7f]">{req.scheduleNotes || 'Thỏa thuận'}</strong></p>
                        <p><span className="text-gray-400">Hình thức:</span> <span className="font-bold text-[#566a7f]">{req.learningMode || 'OFFLINE'}</span></p>
                        <p><span className="text-gray-400">Lưu ý:</span> <span className="text-gray-500">{req.requirements || 'Không có'}</span></p>
                      </div>
                    </div>

                    {/* VÙNG ĐIỀU PHỐI DẠY THỬ (Chỉ mở sau khi đã nộp cọc) */}
                    {isPaid && (
                      <div className="p-5 rounded-2xl bg-[#f0fdf4] border border-[#71dd37]/40 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-green-200/60 pb-3">
                          <div className="flex items-center gap-2">
                            <Calendar size={18} className="text-[#71dd37]" />
                            <h4 className="font-black text-sm text-[#166534]">Giai Đoạn Dạy Thử & Đánh Giá</h4>
                          </div>
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#15803d] border border-green-200">
                            {req.trialCompleted ? 'Đã hoàn thành buổi dạy thử' : 'Đang hẹn lịch dạy thử'}
                          </span>
                        </div>

                        {/* Chi tiết lịch dạy thử */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div>
                            <p className="text-gray-500 font-medium">Lịch Phụ huynh đề xuất:</p>
                            <p className="text-sm font-bold text-[#15803d] mt-1">
                              {req.trialScheduleClient || 'Phụ huynh đang chuẩn bị đề xuất lịch thử...'}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500 font-medium">Phản hồi của bạn:</p>
                            <p className="text-sm font-bold text-[#566a7f] mt-1">
                              {req.trialScheduleTutor ? `👉 ${req.trialScheduleTutor}` : 'Chưa phản hồi'}
                            </p>
                          </div>
                        </div>

                        {/* Thao tác của Gia sư */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-2">
                          {!req.trialCompleted ? (
                            <>
                              <button
                                onClick={() => handleAgreeTrialSchedule(req.id)}
                                className="px-3.5 py-2 bg-[#71dd37] hover:bg-[#64c830] text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                              >
                                <Check size={14} /> Đồng Ý Lịch Này
                              </button>
                              <button
                                onClick={() => {
                                  setReschedulingRequest(req);
                                  setCounterSchedule('');
                                }}
                                className="px-3.5 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 text-xs font-semibold rounded-xl transition-all"
                              >
                                Đề Xuất Đổi Lịch Khác
                              </button>
                              <button
                                onClick={() => handleCompleteTrial(req.id)}
                                className="px-3.5 py-2 bg-[#696cff] hover:bg-[#5f61e6] text-white text-xs font-bold rounded-xl shadow-sm transition-all ml-auto flex items-center gap-1.5"
                              >
                                <CheckCircle size={14} /> Xác Nhận Đã Dạy Thử Xong
                              </button>
                            </>
                          ) : (
                            <div className="w-full flex items-center justify-between gap-4">
                              <span className="text-xs font-bold text-[#15803d] flex items-center gap-1">
                                <CheckCircle size={14} /> Bạn đã xác nhận hoàn thành buổi dạy thử!
                              </span>
                              <button
                                onClick={() => {
                                  setEvaluatingRequest(req);
                                  setTutorTrialNotes(req.tutorTrialNotes || '');
                                }}
                                className="px-3.5 py-2 bg-white hover:bg-gray-50 border border-green-300 text-[#15803d] text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                              >
                                <FileText size={14} /> {req.tutorTrialNotes ? 'Sửa Nhận Xét Bài Dạy' : 'Gửi Nhận Xét Bài Dạy'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* TAB 2: BẢNG TIN TUYỂN DỤNG CÔNG KHAI THAM KHẢO */
          publicRequests.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-16 text-center text-[#a1acb8] text-sm">
              Hiện tại không có lớp học nào đang tuyển gia sư.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {publicRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white border border-gray-100 hover:border-[#696cff]/40 rounded-xl p-6 shadow-sm flex flex-col justify-between transition-all space-y-4"
                >
                  <div>
                    <div className="flex justify-between items-start gap-4">
                      <span className="px-2.5 py-1 text-xs font-bold rounded-md bg-[#e7e7ff] text-[#696cff]">
                        {req.subject}
                      </span>
                      <span className="px-2.5 py-1 text-xs font-bold rounded-md bg-[#e8fadf] text-[#71dd37]">
                        {req.sessionsPerWeek || 2} buổi/tuần
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-[#566a7f]">
                      {req.subject} — {req.student?.grade || req.grade}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Khu vực: {req.parent?.district || 'Hà Nội'}, {req.parent?.province || ''}
                    </p>

                    <div className="mt-4 pt-3 border-t border-gray-100 text-xs space-y-1.5">
                      <p><span className="text-gray-400">Lịch:</span> <strong>{req.scheduleNotes || 'Thỏa thuận'}</strong></p>
                      <p><span className="text-gray-400">Thù lao:</span> <strong className="text-[#71dd37]">{Number(req.budgetPerSession).toLocaleString()} đ/buổi</strong></p>
                      <p><span className="text-gray-400">Tiền cọc cam kết:</span> <strong className="text-[#ffab00]">{((req.sessionsPerWeek || 2) * 250000).toLocaleString()} đ</strong></p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setApplyingRequest(req);
                      setCoverLetter('');
                    }}
                    className="w-full py-2 bg-[#696cff] hover:bg-[#5f61e6] text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5"
                  >
                    <Send size={14} /> Gửi Đơn Ứng Tuyển
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* MODAL 1: QUÉT VIETQR NỘP TIỀN CỌC */}
      {depositingRequest && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-black text-lg text-[#566a7f] flex items-center gap-2">
                <QrCode className="text-[#696cff]" /> Quét Mã Nộp Cọc Nhận Lớp
              </h3>
              <button onClick={() => setDepositingRequest(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#566a7f]">
              <div className="p-3 bg-[#e7e7ff]/40 rounded-xl space-y-1">
                <p>Môn học: <strong>{depositingRequest.subject} ({depositingRequest.grade})</strong></p>
                <p>Số buổi: <strong>{depositingRequest.sessionsPerWeek} buổi / tuần</strong></p>
                <p className="text-sm font-black text-[#696cff] pt-1">
                  Mức cọc cần đóng: {Number(depositingRequest.depositAmount || depositingRequest.sessionsPerWeek * 250000).toLocaleString()} VNĐ
                </p>
              </div>

              {/* VietQR Mockup image */}
              <div className="text-center p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
                <img
                  src={`https://api.vietqr.io/image/970422-0901234567-compact2.jpg?amount=${Number(depositingRequest.depositAmount || depositingRequest.sessionsPerWeek * 250000)}&addInfo=COC%20${depositingRequest.id.slice(0, 8)}`}
                  alt="VietQR nộp cọc"
                  className="mx-auto w-48 h-48 object-contain rounded-lg border border-gray-300"
                />
                <p className="text-[11px] text-gray-500 font-mono">
                  Nội dung chuyển khoản: <strong>COC {depositingRequest.id.slice(0, 8)}</strong>
                </p>
              </div>

              <p className="text-[11px] text-gray-500 italic">
                * Sau khi nộp cọc thành công, hệ thống sẽ mở khóa số điện thoại và địa chỉ nhà phụ huynh để bạn hẹn ngày dạy thử.
              </p>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDepositingRequest(null)}
                className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDeposit}
                disabled={submittingDeposit}
                className="px-5 py-2 bg-[#696cff] hover:bg-[#5f61e6] text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5"
              >
                {submittingDeposit ? <Loader size={14} className="animate-spin" /> : <Check size={14} />}
                Tôi Đã Chuyển Tiền Cọc
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ĐỀ XUẤT ĐỔI LỊCH DẠY THỬ */}
      {reschedulingRequest && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-base text-[#566a7f]">Đề Xuất Lại Lịch Dạy Thử</h3>
              <button onClick={() => setReschedulingRequest(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitReschedule} className="space-y-4">
              <div className="text-xs text-gray-600 space-y-1">
                <p>Lịch phụ huynh đề xuất: <strong>{reschedulingRequest.trialScheduleClient}</strong></p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#566a7f]">Khung giờ bạn có thể dạy thử:</label>
                <input
                  type="text"
                  required
                  value={counterSchedule}
                  onChange={(e) => setCounterSchedule(e.target.value)}
                  placeholder="Ví dụ: Tối Chủ Nhật lúc 19:30 - 21:00"
                  className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:border-[#696cff] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReschedulingRequest(null)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingReschedule}
                  className="px-5 py-2 bg-[#696cff] text-white text-xs font-bold rounded-xl shadow-md"
                >
                  {submittingReschedule ? 'Đang gửi...' : 'Gửi Phụ Huynh'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: NHẬN XÉT ĐÁNH GIÁ BUỔI DẠY THỬ */}
      {evaluatingRequest && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-base text-[#566a7f]">Đánh Giá Buổi Dạy Thử</h3>
              <button onClick={() => setEvaluatingRequest(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitTrialEval} className="space-y-4">
              <p className="text-xs text-gray-500">
                Nhận xét về học lực, tinh thần học của học sinh. Đây là căn cứ khách quan đối chiếu với trung tâm:
              </p>

              <textarea
                rows={4}
                required
                value={tutorTrialNotes}
                onChange={(e) => setTutorTrialNotes(e.target.value)}
                placeholder="Ví dụ: Học sinh nắm chắc lý thuyết nhưng tính toán còn ẩu, cần kèm thêm các dạng bài tự luận..."
                className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:border-[#696cff] outline-none"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEvaluatingRequest(null)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingTrialEval}
                  className="px-5 py-2 bg-[#71dd37] text-white text-xs font-bold rounded-xl shadow-md"
                >
                  {submittingTrialEval ? 'Đang lưu...' : 'Lưu Nhận Xét'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: ỨNG TUYỂN LỚP CÔNG KHAI */}
      {applyingRequest && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-base text-[#566a7f]">Ứng Tuyển Lớp Dạy</h3>
              <button onClick={() => setApplyingRequest(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div className="text-xs p-3 bg-gray-50 rounded-xl space-y-1">
                <p>Lớp: <strong>{applyingRequest.subject} ({applyingRequest.grade})</strong></p>
                <p>Học phí: <strong>{Number(applyingRequest.budgetPerSession).toLocaleString()} đ/buổi</strong></p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#566a7f]">Thư ngỏ / Kinh nghiệm của bạn:</label>
                <textarea
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Giới thiệu kinh nghiệm dạy kèm môn này..."
                  className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:border-[#696cff] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyingRequest(null)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingApply}
                  className="px-5 py-2 bg-[#696cff] text-white text-xs font-bold rounded-xl shadow-md"
                >
                  {submittingApply ? 'Đang gửi...' : 'Xác Nhận Ứng Tuyển'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageTemplate>
  );
}
