import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { 
  Briefcase, Calendar, DollarSign, ArrowLeft, Loader, Send, X, 
  CheckCircle, ShieldAlert, Phone, MapPin, Clock, Star, AlertCircle, 
  Check, QrCode, RefreshCw, FileText, UserCheck, MessageSquare,
  Search, Eye, ChevronLeft, ChevronRight, RotateCcw
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/date';

export default function TutorJobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get('tab');
  const [activeTab, setActiveTabState] = useState<'assigned' | 'public'>(() =>
    queryTab === 'public' ? 'public' : 'assigned',
  );

  const setActiveTab = (tab: 'assigned' | 'public') => {
    setActiveTabState(tab);
    const next = new URLSearchParams(searchParams);
    if (tab !== 'assigned') {
      next.set('tab', tab);
      next.delete('detailId');
    } else {
      next.delete('tab');
    }
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    setActiveTabState(queryTab === 'public' ? 'public' : 'assigned');
  }, [queryTab]);
  
  // Lớp được đề xuất riêng
  const [assignedRequests, setAssignedRequests] = useState<any[]>([]);
  // Lớp công khai tham khảo
  const [publicRequests, setPublicRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Bộ lọc thông minh cho Sàn Lớp Tuyển & Tiến trình nhận lớp
  const [jobSearch, setJobSearch] = useState('');
  const [jobSubjectFilter, setJobSubjectFilter] = useState('ALL');
  const [jobModeFilter, setJobModeFilter] = useState('ALL');
  const [jobMinRate, setJobMinRate] = useState('');
  const [assignedSearch, setAssignedSearch] = useState('');
  const [assignedStatusFilter, setAssignedStatusFilter] = useState<'ALL' | 'PENDING_DEPOSIT' | 'TRIALING' | 'TRIAL_DONE'>('ALL');
  const [publicPage, setPublicPage] = useState(1);
  const [assignedPage, setAssignedPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const queryDetailId = searchParams.get('detailId');
  const setDetailRequestId = (id: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (id) next.set('detailId', id);
    else next.delete('detailId');
    setSearchParams(next);
  };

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

  // Modal từ chối nhận lớp có lý do
  const [rejectModal, setRejectModal] = useState<{ isOpen: boolean; requestId: string | null; reason: string }>({
    isOpen: false,
    requestId: null,
    reason: '',
  });
  const [submittingReject, setSubmittingReject] = useState(false);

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

  // 2. Gia sư từ chối nhận lớp (kèm lý do)
  const handleRejectAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModal.requestId || !rejectModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do từ chối nhận lớp');
      return;
    }
    setSubmittingReject(true);
    try {
      const res = await api.post(`/api/v1/tutor-requests/${rejectModal.requestId}/reject-assignment`, {
        reason: rejectModal.reason.trim(),
      });
      toast.success(res.data?.message || 'Đã từ chối nhận lớp');
      setRejectModal({ isOpen: false, requestId: null, reason: '' });
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể từ chối lớp');
    } finally {
      setSubmittingReject(false);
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
              {publicRequests.length > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-[#e7e7ff] text-[#696cff]">
                  {publicRequests.length}
                </span>
              )}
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
          /* TAB 1: LỚP TRUNG TÂM ĐỀ XUẤT CHO GIA SƯ — COMPACT TABLE + DRAWER */
          assignedRequests.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-16 text-center text-[#a1acb8] space-y-3">
              <Briefcase size={40} className="mx-auto text-gray-300" />
              <p className="text-sm font-semibold">Hiện chưa có lớp nào được trung tâm điều phối cho bạn.</p>
              <p className="text-xs text-gray-400">
                Hãy hoàn thiện hồ sơ năng lực và các môn dạy để được hệ thống Smart Matching ưu tiên gợi ý!
              </p>
            </div>
          ) : (() => {
            const getAssignedStatus = (req: any): 'PENDING_DEPOSIT' | 'TRIALING' | 'TRIAL_DONE' => {
              if (!req.depositPaid) return 'PENDING_DEPOSIT';
              if (req.trialCompleted) return 'TRIAL_DONE';
              return 'TRIALING';
            };

            const statusCounts = assignedRequests.reduce(
              (acc, r) => {
                acc[getAssignedStatus(r)] += 1;
                return acc;
              },
              { PENDING_DEPOSIT: 0, TRIALING: 0, TRIAL_DONE: 0 }
            );

            const filteredAssigned = assignedRequests.filter((req) => {
              const q = assignedSearch.trim().toLowerCase();
              const matchSearch =
                !q ||
                (req.subject || '').toLowerCase().includes(q) ||
                (req.grade || '').toLowerCase().includes(q) ||
                (req.student?.fullName || '').toLowerCase().includes(q) ||
                (req.parent?.fullName || '').toLowerCase().includes(q) ||
                (req.parent?.district || '').toLowerCase().includes(q) ||
                (req.parent?.province || '').toLowerCase().includes(q) ||
                (req.scheduleNotes || '').toLowerCase().includes(q);
              const matchStatus = assignedStatusFilter === 'ALL' || getAssignedStatus(req) === assignedStatusFilter;
              return matchSearch && matchStatus;
            });

            const totalAssignedPages = Math.max(1, Math.ceil(filteredAssigned.length / pageSize));
            const safeAssignedPage = Math.min(assignedPage, totalAssignedPages);
            const assignedStart = (safeAssignedPage - 1) * pageSize;
            const pagedAssigned = filteredAssigned.slice(assignedStart, assignedStart + pageSize);
            const hasAssignedFilter = assignedSearch.trim() !== '' || assignedStatusFilter !== 'ALL';

            return (
              <div className="space-y-3">
                {/* Thanh lọc gọn cho lớp được giao */}
                <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm flex flex-col md:flex-row md:items-center gap-3">
                  <div className="relative flex-1 min-w-0">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Tìm môn học, học sinh, phụ huynh, khu vực..."
                      value={assignedSearch}
                      onChange={(e) => {
                        setAssignedSearch(e.target.value);
                        setAssignedPage(1);
                      }}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#696cff]"
                    />
                  </div>
                  <select
                    value={assignedStatusFilter}
                    onChange={(e) => {
                      setAssignedStatusFilter(e.target.value as any);
                      setAssignedPage(1);
                    }}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold outline-none focus:border-[#696cff]"
                  >
                    <option value="ALL">Tất cả trạng thái ({assignedRequests.length})</option>
                    <option value="PENDING_DEPOSIT">Chờ nộp cọc ({statusCounts.PENDING_DEPOSIT})</option>
                    <option value="TRIALING">Đang dạy thử ({statusCounts.TRIALING})</option>
                    <option value="TRIAL_DONE">Đã dạy thử ({statusCounts.TRIAL_DONE})</option>
                  </select>
                  {hasAssignedFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setAssignedSearch('');
                        setAssignedStatusFilter('ALL');
                        setAssignedPage(1);
                      }}
                      className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <RotateCcw size={13} /> Xóa lọc
                    </button>
                  )}
                  <span className="text-[11px] font-semibold text-[#a1acb8] whitespace-nowrap md:ml-auto">
                    {filteredAssigned.length} lớp
                  </span>
                </div>

                {/* Bảng danh sách gọn đáp ứng 20+ yêu cầu */}
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                  {pagedAssigned.length === 0 ? (
                    <div className="p-12 text-center text-[#a1acb8] text-xs">
                      Không tìm thấy lớp nào khớp bộ lọc hiện tại.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[820px]">
                        <thead>
                          <tr className="bg-[#f8f9fa] border-b border-gray-100 text-[11px] font-bold uppercase tracking-wider text-[#8592a3]">
                            <th className="py-2.5 px-4">Môn / Học sinh</th>
                            <th className="py-2.5 px-3">Liên hệ / Khu vực</th>
                            <th className="py-2.5 px-3">Lịch & Hình thức</th>
                            <th className="py-2.5 px-3 text-right">Thù lao / Cọc</th>
                            <th className="py-2.5 px-3">Trạng thái</th>
                            <th className="py-2.5 px-4 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-xs">
                          {pagedAssigned.map((req) => {
                            const depositVal = Number(req.depositAmount || (req.sessionsPerWeek || 2) * 250000);
                            const isPaid = Boolean(req.depositPaid);
                            const status = getAssignedStatus(req);
                            const isSelected = queryDetailId === req.id;

                            return (
                              <tr
                                key={req.id}
                                onClick={() => setDetailRequestId(req.id)}
                                className={`transition-colors cursor-pointer ${
                                  isSelected ? 'bg-[#e7e7ff]/35' : 'hover:bg-slate-50/80'
                                }`}
                              >
                                <td className="py-2.5 px-4">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#e7e7ff] text-[#696cff]">
                                      {req.subject}
                                    </span>
                                    <span className="text-[11px] font-semibold text-gray-500">
                                      {req.student?.grade || req.grade}
                                    </span>
                                  </div>
                                  <p className="font-bold text-[#566a7f] mt-0.5 truncate max-w-[180px]">
                                    HS: {req.student?.fullName || '—'}
                                  </p>
                                </td>

                                <td className="py-2.5 px-3">
                                  <p className="font-semibold text-[#566a7f] truncate max-w-[170px]">
                                    {req.parent?.fullName || 'Phụ huynh'}
                                  </p>
                                  <p className="text-[11px] text-gray-400 truncate max-w-[170px] mt-0.5">
                                    {isPaid
                                      ? req.parent?.phone || req.parent?.district || '—'
                                      : `${req.parent?.district || 'Ẩn SĐT'}${req.parent?.province ? `, ${req.parent.province}` : ''}`}
                                  </p>
                                </td>

                                <td className="py-2.5 px-3">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                                        req.learningMode === 'ONLINE'
                                          ? 'bg-sky-50 text-sky-700'
                                          : 'bg-gray-100 text-gray-600'
                                      }`}
                                    >
                                      {req.learningMode === 'ONLINE' ? 'Online' : 'Offline'}
                                    </span>
                                    <span className="text-[11px] font-semibold text-[#566a7f]">
                                      {req.sessionsPerWeek || 2} b/tuần
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-gray-400 truncate max-w-[165px] mt-0.5" title={req.scheduleNotes || ''}>
                                    {req.scheduleNotes || 'Thỏa thuận'}
                                  </p>
                                </td>

                                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                  <p className="font-bold text-[#71dd37]">
                                    {Number(req.budgetPerSession || 0).toLocaleString()} đ/b
                                  </p>
                                  <p className={`text-[11px] mt-0.5 ${isPaid ? 'text-gray-400' : 'text-[#ffab00] font-semibold'}`}>
                                    Cọc: {depositVal.toLocaleString()} đ
                                  </p>
                                </td>

                                <td className="py-2.5 px-3 whitespace-nowrap">
                                  {status === 'PENDING_DEPOSIT' && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#fff2d6] text-[#d97706]">
                                      Chờ nộp cọc
                                    </span>
                                  )}
                                  {status === 'TRIALING' && (
                                    <div>
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#e7e7ff] text-[#696cff]">
                                        Đang dạy thử
                                      </span>
                                      {req.trialScheduleClient && (
                                        <p className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[130px]" title={req.trialScheduleClient}>
                                          Có đề xuất lịch
                                        </p>
                                      )}
                                    </div>
                                  )}
                                  {status === 'TRIAL_DONE' && (
                                    <div>
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#e8fadf] text-[#15803d]">
                                        Đã dạy thử
                                      </span>
                                      <p className="text-[10px] text-gray-400 mt-0.5">
                                        {req.tutorTrialNotes ? 'Đã gửi nhận xét' : 'Chưa nhận xét'}
                                      </p>
                                    </div>
                                  )}
                                </td>

                                <td className="py-2.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                  <div className="inline-flex items-center gap-1.5">
                                    {status === 'PENDING_DEPOSIT' && (
                                      <button
                                        type="button"
                                        onClick={() => setDepositingRequest(req)}
                                        className="px-2.5 py-1.5 bg-[#696cff] hover:bg-[#5f61e6] text-white text-[11px] font-bold rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <QrCode size={12} /> Nộp cọc
                                      </button>
                                    )}
                                    {status === 'TRIALING' && (
                                      <button
                                        type="button"
                                        onClick={() => handleCompleteTrial(req.id)}
                                        className="px-2.5 py-1.5 bg-[#71dd37] hover:bg-[#64c830] text-white text-[11px] font-bold rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <CheckCircle size={12} /> Xong thử
                                      </button>
                                    )}
                                    {status === 'TRIAL_DONE' && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEvaluatingRequest(req);
                                          setTutorTrialNotes(req.tutorTrialNotes || '');
                                        }}
                                        className="px-2.5 py-1.5 bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <FileText size={12} /> {req.tutorTrialNotes ? 'Sửa NX' : 'Nhận xét'}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => setDetailRequestId(req.id)}
                                      className="px-2.5 py-1.5 bg-gray-100 hover:bg-[#e7e7ff] text-[#566a7f] hover:text-[#696cff] text-[11px] font-semibold rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Eye size={12} /> Chi tiết
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Phân trang Tab 1 */}
                  {filteredAssigned.length > 0 && (
                    <div className="px-4 py-2.5 border-t border-gray-100 bg-[#f8f9fa]/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#697a8d]">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span>
                          Hiển thị <strong>{assignedStart + 1}–{Math.min(assignedStart + pageSize, filteredAssigned.length)}</strong> / <strong>{filteredAssigned.length}</strong> lớp
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-[#697a8d]">
                          <span>Mỗi trang:</span>
                          <select
                            value={pageSize}
                            onChange={(e) => {
                              setPageSize(Number(e.target.value));
                              setAssignedPage(1);
                              setPublicPage(1);
                            }}
                            className="px-2 py-1 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-[#566a7f] outline-none focus:border-[#696cff] cursor-pointer"
                          >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                          </select>
                        </label>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={safeAssignedPage <= 1}
                          onClick={() => setAssignedPage((p) => Math.max(1, p - 1))}
                          className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                        >
                          <ChevronLeft size={13} />
                        </button>
                        {Array.from({ length: totalAssignedPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => setAssignedPage(page)}
                            className={`min-w-[26px] h-[26px] px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                              page === safeAssignedPage
                                ? 'bg-[#696cff] text-white'
                                : 'bg-white border border-gray-200 text-[#697a8d] hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={safeAssignedPage >= totalAssignedPages}
                          onClick={() => setAssignedPage((p) => Math.min(totalAssignedPages, p + 1))}
                          className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                        >
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()
        ) : (
          /* TAB 2: BẢNG TIN TUYỂN DỤNG CÔNG KHAI — COMPACT TABLE + PAGINATION */
          (() => {
            const uniqueSubjects = Array.from(new Set(publicRequests.map((r) => r.subject).filter(Boolean)));
            const filteredPublic = publicRequests.filter((req) => {
              const q = jobSearch.trim().toLowerCase();
              const matchSearch =
                !q ||
                (req.subject || '').toLowerCase().includes(q) ||
                (req.grade || '').toLowerCase().includes(q) ||
                (req.parent?.district || '').toLowerCase().includes(q) ||
                (req.parent?.province || '').toLowerCase().includes(q) ||
                (req.scheduleNotes || '').toLowerCase().includes(q);
              const matchSubject = jobSubjectFilter === 'ALL' || req.subject === jobSubjectFilter;
              const matchMode = jobModeFilter === 'ALL' || (req.learningMode || 'OFFLINE') === jobModeFilter;
              const minVal = Number(jobMinRate || 0);
              const matchRate = !minVal || Number(req.budgetPerSession || 0) >= minVal;
              return matchSearch && matchSubject && matchMode && matchRate;
            });

            const totalPublicPages = Math.max(1, Math.ceil(filteredPublic.length / pageSize));
            const safePublicPage = Math.min(publicPage, totalPublicPages);
            const publicStart = (safePublicPage - 1) * pageSize;
            const pagedPublic = filteredPublic.slice(publicStart, publicStart + pageSize);
            const hasPublicFilter =
              jobSearch.trim() !== '' || jobSubjectFilter !== 'ALL' || jobModeFilter !== 'ALL' || jobMinRate !== '';

            return (
              <div className="space-y-3">
                {/* Thanh bộ lọc thông minh */}
                <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm flex flex-col lg:flex-row lg:items-center gap-2.5">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Tìm môn, khối lớp, quận/huyện, lịch..."
                      value={jobSearch}
                      onChange={(e) => {
                        setJobSearch(e.target.value);
                        setPublicPage(1);
                      }}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#696cff]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={jobSubjectFilter}
                      onChange={(e) => {
                        setJobSubjectFilter(e.target.value);
                        setPublicPage(1);
                      }}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold outline-none focus:border-[#696cff]"
                    >
                      <option value="ALL">Tất cả môn học</option>
                      {uniqueSubjects.map((s) => (
                        <option key={String(s)} value={String(s)}>{String(s)}</option>
                      ))}
                    </select>
                    <select
                      value={jobModeFilter}
                      onChange={(e) => {
                        setJobModeFilter(e.target.value);
                        setPublicPage(1);
                      }}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold outline-none focus:border-[#696cff]"
                    >
                      <option value="ALL">Mọi hình thức</option>
                      <option value="OFFLINE">Tại nhà (Offline)</option>
                      <option value="ONLINE">Trực tuyến (Online)</option>
                    </select>
                    <select
                      value={jobMinRate}
                      onChange={(e) => {
                        setJobMinRate(e.target.value);
                        setPublicPage(1);
                      }}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold outline-none focus:border-[#696cff]"
                    >
                      <option value="">Mọi mức thù lao</option>
                      <option value="150000">Từ 150.000đ/buổi</option>
                      <option value="200000">Từ 200.000đ/buổi</option>
                      <option value="250000">Từ 250.000đ/buổi</option>
                      <option value="300000">Từ 300.000đ/buổi</option>
                    </select>
                  </div>
                  {hasPublicFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setJobSearch('');
                        setJobSubjectFilter('ALL');
                        setJobModeFilter('ALL');
                        setJobMinRate('');
                        setPublicPage(1);
                      }}
                      className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <RotateCcw size={13} /> Xóa lọc
                    </button>
                  )}
                </div>

                {/* Bảng tin lớp tuyển gọn 7 cột */}
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                  {pagedPublic.length === 0 ? (
                    <div className="p-14 text-center text-[#a1acb8] text-xs">
                      Không tìm thấy lớp tuyển nào khớp bộ lọc hiện tại.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[820px]">
                        <thead>
                          <tr className="bg-[#f8f9fa] border-b border-gray-100 text-[11px] font-bold uppercase tracking-wider text-[#8592a3]">
                            <th className="py-2.5 px-4">Môn / Khối</th>
                            <th className="py-2.5 px-3">Khu vực & Hình thức</th>
                            <th className="py-2.5 px-3">Lịch học dự kiến</th>
                            <th className="py-2.5 px-3 text-center">Buổi/tuần</th>
                            <th className="py-2.5 px-3 text-right">Thù lao</th>
                            <th className="py-2.5 px-3 text-right">Tiền cọc</th>
                            <th className="py-2.5 px-4 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-xs">
                          {pagedPublic.map((req) => (
                            <tr
                              key={req.id}
                              onClick={() => setDetailRequestId(req.id)}
                              className={`transition-colors cursor-pointer ${
                                queryDetailId === req.id ? 'bg-[#e7e7ff]/35' : 'hover:bg-slate-50/80'
                              }`}
                            >
                              <td className="py-2.5 px-4">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#e7e7ff] text-[#696cff]">
                                    {req.subject}
                                  </span>
                                  <span className="font-semibold text-[#566a7f]">
                                    {req.student?.grade || req.grade}
                                  </span>
                                </div>
                                {req.requirements && (
                                  <p className="text-[11px] text-gray-400 truncate max-w-[210px] mt-0.5" title={req.requirements}>
                                    {req.requirements}
                                  </p>
                                )}
                              </td>

                              <td className="py-2.5 px-3">
                                <p className="font-medium text-[#566a7f] truncate max-w-[170px]">
                                  {req.parent?.district || 'Hà Nội'}{req.parent?.province ? `, ${req.parent.province}` : ''}
                                </p>
                                <span
                                  className={`inline-block mt-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded ${
                                    req.learningMode === 'ONLINE'
                                      ? 'bg-sky-50 text-sky-700'
                                      : 'bg-gray-100 text-gray-600'
                                  }`}
                                >
                                  {req.learningMode === 'ONLINE' ? 'Online' : 'Tại nhà'}
                                </span>
                              </td>

                              <td className="py-2.5 px-3">
                                <p className="text-[#566a7f] truncate max-w-[170px]" title={req.scheduleNotes || ''}>
                                  {req.scheduleNotes || 'Thỏa thuận'}
                                </p>
                              </td>

                              <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#e8fadf] text-[#15803d]">
                                  {req.sessionsPerWeek || 2} buổi
                                </span>
                              </td>

                              <td className="py-2.5 px-3 text-right whitespace-nowrap font-bold text-[#71dd37]">
                                {Number(req.budgetPerSession || 0).toLocaleString()} đ/b
                              </td>

                              <td className="py-2.5 px-3 text-right whitespace-nowrap font-semibold text-[#d97706]">
                                {((req.sessionsPerWeek || 2) * 250000).toLocaleString()} đ
                              </td>

                              <td className="py-2.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setDetailRequestId(req.id)}
                                    className="px-2.5 py-1.5 bg-gray-100 hover:bg-[#e7e7ff] text-[#566a7f] hover:text-[#696cff] text-[11px] font-semibold rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Eye size={12} /> Chi tiết
                                  </button>
                                  <button
                                    type="button"
                                    disabled={Boolean(req.hasApplied)}
                                    onClick={() => {
                                      if (req.hasApplied) return;
                                      setApplyingRequest(req);
                                      setCoverLetter('');
                                    }}
                                    className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-all inline-flex items-center gap-1.5 ${
                                      req.hasApplied
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                                        : 'bg-[#696cff] hover:bg-[#5f61e6] text-white cursor-pointer shadow-sm'
                                    }`}
                                  >
                                    {req.hasApplied ? (
                                      <>
                                        <CheckCircle size={12} /> Đã ứng tuyển
                                      </>
                                    ) : (
                                      <>
                                        <Send size={12} /> Ứng tuyển
                                      </>
                                    )}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Phân trang Tab 2 */}
                  {filteredPublic.length > 0 && (
                    <div className="px-4 py-2.5 border-t border-gray-100 bg-[#f8f9fa]/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#697a8d]">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span>
                          Hiển thị <strong>{publicStart + 1}–{Math.min(publicStart + pageSize, filteredPublic.length)}</strong> / <strong>{filteredPublic.length}</strong> lớp tuyển
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-[#697a8d]">
                          <span>Mỗi trang:</span>
                          <select
                            value={pageSize}
                            onChange={(e) => {
                              setPageSize(Number(e.target.value));
                              setAssignedPage(1);
                              setPublicPage(1);
                            }}
                            className="px-2 py-1 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-[#566a7f] outline-none focus:border-[#696cff] cursor-pointer"
                          >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                          </select>
                        </label>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={safePublicPage <= 1}
                          onClick={() => setPublicPage((p) => Math.max(1, p - 1))}
                          className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                        >
                          <ChevronLeft size={13} />
                        </button>
                        {Array.from({ length: totalPublicPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => setPublicPage(page)}
                            className={`min-w-[26px] h-[26px] px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                              page === safePublicPage
                                ? 'bg-[#696cff] text-white'
                                : 'bg-white border border-gray-200 text-[#697a8d] hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={safePublicPage >= totalPublicPages}
                          onClick={() => setPublicPage((p) => Math.min(totalPublicPages, p + 1))}
                          className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                        >
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()
        )}
      </div>

      {/* CENTERED DETAIL MODAL (Synced with ?detailId=... for BOTH tabs) */}
      {(() => {
        if (!queryDetailId) return null;
        const assignedDetail = activeTab === 'assigned'
          ? assignedRequests.find((r) => r.id === queryDetailId)
          : null;
        const publicDetail = activeTab === 'public'
          ? publicRequests.find((r) => r.id === queryDetailId)
          : null;

        if (!assignedDetail && !publicDetail) return null;

        if (publicDetail) {
          const depositVal = Number(publicDetail.depositAmount || (publicDetail.sessionsPerWeek || 2) * 250000);
          return (
            <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
              <div
                className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
                onClick={() => setDetailRequestId(null)}
              />
              <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl max-h-[88vh] flex flex-col overflow-hidden text-left font-sans text-[#566a7f]">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-3 bg-[#f8f9fa]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 text-[11px] font-black rounded-md bg-[#e7e7ff] text-[#696cff]">
                        {publicDetail.subject}
                      </span>
                      <span className="px-2 py-0.5 text-[11px] font-bold rounded-md bg-gray-200/70 text-[#566a7f]">
                        {publicDetail.student?.grade || publicDetail.grade}
                      </span>
                      <span className="px-2 py-0.5 text-[11px] font-bold rounded-md bg-[#e8fadf] text-[#15803d]">
                        {publicDetail.sessionsPerWeek || 2} buổi / tuần
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-bold rounded-md ${
                          publicDetail.learningMode === 'ONLINE'
                            ? 'bg-sky-100 text-sky-700'
                            : 'bg-gray-200/70 text-gray-700'
                        }`}
                      >
                        {publicDetail.learningMode === 'ONLINE' ? 'Trực tuyến (Online)' : 'Tại nhà (Offline)'}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-[#566a7f] mt-2">
                      Chi tiết lớp tuyển: {publicDetail.subject} — {publicDetail.student?.grade || publicDetail.grade}
                    </h3>
                    {publicDetail.createdAt && (
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Đăng ngày: {formatDate(publicDetail.createdAt)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailRequestId(null)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-200/60 transition-colors cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
                  {/* Thù lao & Tiền cọc */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-xl bg-[#f0fdf4] border border-green-200/80">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Thù lao dự kiến</p>
                      <p className="text-lg font-black text-[#15803d] mt-1">
                        {Number(publicDetail.budgetPerSession || 0).toLocaleString()} đ / buổi
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#fff8e1] border border-amber-200/80">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Tiền cọc giữ lớp</p>
                      <p className="text-lg font-black text-[#d97706] mt-1">
                        {depositVal.toLocaleString()} đ
                      </p>
                    </div>
                  </div>

                  {/* Khu vực & Bảo mật thông tin */}
                  <div className="p-4 rounded-xl bg-white border border-gray-200/80 space-y-2">
                    <p className="font-bold text-[#566a7f] flex items-center gap-1.5 border-b border-gray-100 pb-2">
                      <MapPin size={14} className="text-[#696cff]" /> Khu vực giảng dạy
                    </p>
                    <p className="text-xs font-semibold text-[#566a7f]">
                      {publicDetail.parent?.district || 'Hà Nội'}
                      {publicDetail.parent?.province ? `, ${publicDetail.parent.province}` : ''}
                    </p>
                    <p className="text-[11px] text-gray-400 italic">
                      * Số điện thoại và địa chỉ cụ thể của phụ huynh sẽ được mở khóa sau khi bạn được chọn nhận lớp và nộp cọc cam kết.
                    </p>
                  </div>

                  {/* Lịch học dự kiến */}
                  <div className="p-4 rounded-xl bg-white border border-gray-200/80 space-y-2">
                    <p className="font-bold text-[#566a7f] flex items-center gap-1.5 border-b border-gray-100 pb-2">
                      <Clock size={14} className="text-[#ffab00]" /> Lịch học dự kiến
                    </p>
                    <p className="text-xs text-[#566a7f] leading-relaxed whitespace-pre-line">
                      {publicDetail.scheduleNotes || 'Thỏa thuận linh hoạt giữa gia sư và gia đình.'}
                    </p>
                  </div>

                  {/* Yêu cầu chi tiết */}
                  <div className="p-4 rounded-xl bg-white border border-gray-200/80 space-y-2">
                    <p className="font-bold text-[#566a7f] flex items-center gap-1.5 border-b border-gray-100 pb-2">
                      <FileText size={14} className="text-[#696cff]" /> Yêu cầu của gia đình
                    </p>
                    <p className="text-xs text-[#566a7f] leading-relaxed whitespace-pre-line">
                      {publicDetail.requirements || 'Không có yêu cầu đặc biệt.'}
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-3.5 border-t border-gray-100 bg-[#f8f9fa] flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDetailRequestId(null)}
                    className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-600 text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(publicDetail.hasApplied)}
                    onClick={() => {
                      if (publicDetail.hasApplied) return;
                      setApplyingRequest(publicDetail);
                      setCoverLetter('');
                    }}
                    className={`px-5 py-2 text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1.5 ${
                      publicDetail.hasApplied
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                        : 'bg-[#696cff] hover:bg-[#5f61e6] text-white cursor-pointer shadow-sm'
                    }`}
                  >
                    {publicDetail.hasApplied ? (
                      <>
                        <CheckCircle size={14} /> Đã Ứng Tuyển — Chờ Trung Tâm Duyệt
                      </>
                    ) : (
                      <>
                        <Send size={14} /> Gửi Đơn Ứng Tuyển
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        }

        const detailReq = assignedDetail!;
        const depositVal = Number(detailReq.depositAmount || (detailReq.sessionsPerWeek || 2) * 250000);
        const isPaid = Boolean(detailReq.depositPaid);

        return (
          <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
              onClick={() => setDetailRequestId(null)}
            />
            <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl max-h-[88vh] flex flex-col overflow-hidden text-left font-sans text-[#566a7f]">
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-3 bg-[#f8f9fa]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 text-[11px] font-black rounded-md bg-[#e7e7ff] text-[#696cff]">
                      {detailReq.subject}
                    </span>
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-md bg-gray-200/70 text-[#566a7f]">
                      {detailReq.student?.grade || detailReq.grade}
                    </span>
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-md bg-[#fff2d6] text-[#d97706]">
                      {detailReq.sessionsPerWeek || 2} buổi/tuần
                    </span>
                  </div>
                  <h3 className="text-base font-black text-[#566a7f] mt-2 truncate">
                    Học sinh: {detailReq.student?.fullName || '—'}
                  </h3>
                  <p className="text-xs text-[#71dd37] font-bold mt-0.5">
                    Thù lao: {Number(detailReq.budgetPerSession || 0).toLocaleString()} đ / buổi
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailRequestId(null)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-200/60 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
                {/* Trạng thái cọc */}
                <div className="p-4 rounded-xl bg-[#f8f9fa] border border-gray-200/80 space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white shadow-sm shrink-0 ${
                        isPaid ? 'bg-[#71dd37]' : 'bg-[#ffab00]'
                      }`}
                    >
                      {isPaid ? <Check size={18} /> : <QrCode size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Trạng thái cam kết</p>
                      <p className="text-xs font-bold text-[#566a7f]">
                        {isPaid
                          ? `Đã nộp cọc — Mở khóa liên hệ (${detailReq.depositPaidAt ? formatDate(detailReq.depositPaidAt) : 'vừa xong'})`
                          : `Chờ nộp cọc: ${depositVal.toLocaleString()} đ`}
                      </p>
                    </div>
                  </div>
                  {!isPaid && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setDepositingRequest(detailReq)}
                        className="flex-1 px-3 py-2 bg-[#696cff] hover:bg-[#5f61e6] text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <QrCode size={14} /> Nhận Lớp & Nộp Cọc
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectModal({ isOpen: true, requestId: detailReq.id, reason: '' })}
                        className="px-3.5 py-2 bg-white hover:bg-rose-50 border border-gray-300 hover:border-rose-200 text-gray-600 hover:text-rose-600 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                      >
                        Từ chối
                      </button>
                    </div>
                  )}
                </div>

                {/* Thông tin phụ huynh */}
                <div className="p-4 rounded-xl bg-white border border-gray-200/80 space-y-2.5">
                  <p className="font-bold text-[#566a7f] flex items-center gap-1.5 border-b border-gray-100 pb-2">
                    <UserCheck size={14} className="text-[#696cff]" /> Thông tin Phụ huynh
                  </p>
                  <p><span className="text-gray-400">Họ tên PH:</span> <strong className="text-[#566a7f]">{detailReq.parent?.fullName || '—'}</strong></p>
                  <p className="flex items-center gap-2 flex-wrap">
                    <span className="text-gray-400">Số điện thoại:</span>
                    {isPaid ? (
                      <a
                        href={`tel:${detailReq.parent?.phone}`}
                        className="font-bold text-[#696cff] bg-[#e7e7ff] px-2 py-0.5 rounded inline-flex items-center gap-1"
                      >
                        <Phone size={12} /> {detailReq.parent?.phone}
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
                      {isPaid
                        ? detailReq.parent?.address || `${detailReq.parent?.district || ''}, ${detailReq.parent?.province || ''}`
                        : `${detailReq.parent?.district || ''}, ${detailReq.parent?.province || ''} ***`}
                    </span>
                  </p>
                </div>

                {/* Lịch học & Yêu cầu */}
                <div className="p-4 rounded-xl bg-white border border-gray-200/80 space-y-2.5">
                  <p className="font-bold text-[#566a7f] flex items-center gap-1.5 border-b border-gray-100 pb-2">
                    <Clock size={14} className="text-[#ffab00]" /> Lịch học & Yêu cầu gia đình
                  </p>
                  <p><span className="text-gray-400">Lịch mong muốn:</span> <strong className="text-[#566a7f]">{detailReq.scheduleNotes || 'Thỏa thuận'}</strong></p>
                  <p><span className="text-gray-400">Hình thức:</span> <strong className="text-[#566a7f]">{detailReq.learningMode || 'OFFLINE'}</strong></p>
                  <p><span className="text-gray-400">Lưu ý:</span> <span className="text-gray-600">{detailReq.requirements || 'Không có'}</span></p>
                </div>

                {/* Giai đoạn dạy thử */}
                {isPaid && (
                  <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#71dd37]/40 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-green-200/60 pb-2.5">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={15} className="text-[#71dd37]" />
                        <h4 className="font-black text-xs text-[#166534]">Giai Đoạn Dạy Thử & Đánh Giá</h4>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#15803d] border border-green-200">
                        {detailReq.trialCompleted ? 'Đã hoàn thành' : 'Đang hẹn lịch'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <p className="text-gray-500 font-medium">Lịch Phụ huynh đề xuất:</p>
                        <p className="font-bold text-[#15803d] mt-0.5">
                          {detailReq.trialScheduleClient || 'Phụ huynh đang chuẩn bị đề xuất lịch thử...'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 font-medium">Phản hồi của bạn:</p>
                        <p className="font-bold text-[#566a7f] mt-0.5">
                          {detailReq.trialScheduleTutor || 'Chưa phản hồi'}
                        </p>
                      </div>
                    </div>

                    {!detailReq.trialCompleted ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleAgreeTrialSchedule(detailReq.id)}
                          className="px-3 py-1.5 bg-[#71dd37] hover:bg-[#64c830] text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Check size={13} /> Đồng Ý Lịch
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReschedulingRequest(detailReq);
                            setCounterSchedule('');
                          }}
                          className="px-3 py-1.5 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 text-xs font-semibold rounded-lg transition-all cursor-pointer"
                        >
                          Đề Xuất Đổi Lịch
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCompleteTrial(detailReq.id)}
                          className="px-3 py-1.5 bg-[#696cff] hover:bg-[#5f61e6] text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle size={13} /> Xác Nhận Đã Dạy Thử Xong
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2 pt-1">
                        <span className="text-xs font-bold text-[#15803d] flex items-center gap-1">
                          <CheckCircle size={13} /> Bạn đã xác nhận hoàn thành buổi dạy thử!
                        </span>
                        {detailReq.tutorTrialNotes && (
                          <p className="p-2.5 rounded-lg bg-white border border-green-200/80 text-gray-600 italic">
                            “{detailReq.tutorTrialNotes}”
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEvaluatingRequest(detailReq);
                            setTutorTrialNotes(detailReq.tutorTrialNotes || '');
                          }}
                          className="px-3 py-1.5 bg-white hover:bg-gray-50 border border-green-300 text-[#15803d] text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <FileText size={13} /> {detailReq.tutorTrialNotes ? 'Sửa Nhận Xét Bài Dạy' : 'Gửi Nhận Xét Bài Dạy'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="px-6 py-3 border-t border-gray-100 bg-[#f8f9fa] flex justify-end">
                <button
                  type="button"
                  onClick={() => setDetailRequestId(null)}
                  className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-600 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        );
      })()}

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

      {/* MODAL 5: TỪ CHỐI NHẬN LỚP KÈM LÝ DO */}
      {rejectModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left font-sans">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-base text-[#566a7f]">Từ Chối Nhận Lớp</h3>
              <button onClick={() => setRejectModal({ isOpen: false, requestId: null, reason: '' })} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRejectAssignment} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#566a7f]">Lý do từ chối (để Admin điều phối lại) *</label>
                <textarea
                  rows={3}
                  required
                  value={rejectModal.reason}
                  onChange={(e) => setRejectModal((prev) => ({ ...prev, reason: e.target.value }))}
                  placeholder="VD: Trùng lịch dạy tối Thứ 3/5 hoặc địa điểm di chuyển quá xa..."
                  className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:border-[#696cff] outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectModal({ isOpen: false, requestId: null, reason: '' })}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={submittingReject}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {submittingReject ? 'Đang gửi...' : 'Xác Nhận Từ Chối'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageTemplate>
  );
}
