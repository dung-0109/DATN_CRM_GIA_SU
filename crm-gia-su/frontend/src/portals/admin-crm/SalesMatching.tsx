import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Users, Check, AlertTriangle, Loader, Settings, DollarSign, 
  Search, Filter, Sparkles, Clock, CheckCircle, RefreshCw, Eye, ShieldCheck, ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/date';

export default function SalesMatching() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // States cho modal xem hồ sơ ứng cử viên
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [appLoading, setAppLoading] = useState(false);
  const [proposingTutorId, setProposingTutorId] = useState<string | null>(null);

  // States cho xét duyệt kết quả dạy thử & xử lý cọc (UC 3.3.3)
  const [verdictModal, setVerdictModal] = useState<{
    isOpen: boolean;
    request: any | null;
    verdict: 'FAILED_NO_FAULT' | 'FAILED_TUTOR_FAULT';
    note: string;
  }>({
    isOpen: false,
    request: null,
    verdict: 'FAILED_NO_FAULT',
    note: '',
  });
  const [submittingVerdict, setSubmittingVerdict] = useState(false);
  const [rematchingId, setRematchingId] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Pagination
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 8;

  const filteredRequests = requests.filter((req: any) => {
    const queryLower = searchQuery.toLowerCase();
    const matchQuery = (req.subject || '').toLowerCase().includes(queryLower) || 
                       (req.parent?.fullName || '').toLowerCase().includes(queryLower) ||
                       (req.student?.fullName || '').toLowerCase().includes(queryLower) ||
                       (req.address || '').toLowerCase().includes(queryLower);
    const matchStatus = filterStatus === 'ALL' || req.status === filterStatus;
    return matchQuery && matchStatus;
  });

  const paginatedRequests = filteredRequests.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const totalPages = Math.ceil(filteredRequests.length / ITEMS_PER_PAGE);

  const fetchRequestsAndClasses = async () => {
    setLoading(true);
    setError(null);
    try {
      const reqResponse = await api.get('/api/v1/matching/requests');
      setRequests(reqResponse.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể tải dữ liệu điều phối');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequestsAndClasses();
  }, []);

  // 1. Mở danh sách ứng cử viên
  const handleViewApplicants = async (request: any) => {
    setSelectedRequest(request);
    setAppLoading(true);
    setApplications([]);
    try {
      const res = await api.get(`/api/v1/matching/requests/${request.id}/suggest`);
      setApplications(res.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể tải hồ sơ ứng cử');
    } finally {
      setAppLoading(false);
    }
  };

  // 2. Đề xuất 1 Gia sư cho Phụ huynh duyệt (Agency Curation Model - UC 3.3.1)
  const handleProposeTutor = async (tutorId: string, tutorName: string) => {
    if (!selectedRequest) return;
    setProposingTutorId(tutorId);
    try {
      const res = await api.post(`/api/v1/matching/requests/${selectedRequest.id}/propose`, { tutorId });
      toast.success(res.data?.message || `Đã gửi đề xuất gia sư ${tutorName} cho Phụ huynh duyệt!`);
      const refreshApp = await api.get(`/api/v1/matching/requests/${selectedRequest.id}/suggest`);
      setApplications(refreshApp.data);
      fetchRequestsAndClasses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể gửi đề xuất cho phụ huynh');
    } finally {
      setProposingTutorId(null);
    }
  };

  // 3. Admin xét duyệt kết quả dạy thử & xử lý cọc (UC 3.3.3)
  const handleOpenVerdictModal = (request: any) => {
    setVerdictModal({
      isOpen: true,
      request,
      verdict: 'FAILED_NO_FAULT',
      note: '',
    });
  };

  const handleVerdictSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verdictModal.request) return;
    if (!verdictModal.note.trim()) {
      toast.error('Vui lòng nhập lý do/ghi chú phân xử kết quả dạy thử');
      return;
    }

    setSubmittingVerdict(true);
    try {
      const res = await api.post(`/api/v1/matching/requests/${verdictModal.request.id}/verdict-trial`, {
        verdict: verdictModal.verdict,
        note: verdictModal.note.trim(),
      });
      toast.success(res.data?.message || 'Đã phân xử kết quả dạy thử và xử lý cọc!');
      setVerdictModal({ isOpen: false, request: null, verdict: 'FAILED_NO_FAULT', note: '' });
      fetchRequestsAndClasses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xét duyệt kết quả dạy thử thất bại');
    } finally {
      setSubmittingVerdict(false);
    }
  };

  // 4. Kích hoạt ghép lại gia sư khác (UC 3.3.4)
  const handleRematch = async (requestId: string) => {
    setRematchingId(requestId);
    try {
      const res = await api.post(`/api/v1/matching/requests/${requestId}/rematch`);
      toast.success(res.data?.message || 'Đã làm mới yêu cầu để ghép gia sư khác!');
      fetchRequestsAndClasses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể kích hoạt ghép lại');
    } finally {
      setRematchingId(null);
    }
  };

  return (
    <div className="w-full flex flex-col font-sans">
      <main className="flex-1 w-full pb-6">
        {loading ? (
          <div className="text-center py-12">
            <Loader size={36} className="animate-spin text-[#696cff] mx-auto" />
            <p className="mt-4 text-[#a1acb8] text-sm">Đang tải dữ liệu điều phối lớp học...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-center text-[#ff3e1d] text-sm">
            {error}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-8 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight flex items-center gap-3 text-[#566a7f]">
                  <Settings className="text-[#696cff]" /> Điều phối Ghép lớp & Xử lý Cọc
                </h2>
                <p className="text-xs text-[#a1acb8] mt-1">
                  Đề xuất gia sư, giám sát nộp cọc & giải quyết dạy thử không đạt
                </p>
              </div>
              
              <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#a1acb8]" />
                  <input 
                    type="text" 
                    placeholder="Tìm môn học, phụ huynh..." 
                    className="w-full pl-9 pr-3 py-2 border border-[#d9dee3] rounded-lg text-sm focus:outline-none focus:border-[#696cff] transition-colors"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  />
                </div>
                <div className="relative shrink-0">
                  <Filter size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#a1acb8]" />
                  <select 
                    className="pl-9 pr-8 py-2 border border-[#d9dee3] rounded-lg text-sm appearance-none focus:outline-none focus:border-[#696cff] text-[#566a7f] bg-white cursor-pointer"
                    value={filterStatus}
                    onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
                  >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="NEW">Mới (Chờ điều phối)</option>
                    <option value="PUBLISHED">Đang tuyển / Đề xuất</option>
                    <option value="MATCHED">Đã Khớp / Dạy thử</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bảng yêu cầu tìm gia sư */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f8f9fa] text-[#a1acb8] text-xs uppercase font-bold tracking-wider border-b border-[#d9dee3]">
                  <tr>
                    <th className="px-6 py-4 rounded-tl-lg">Môn & Lớp</th>
                    <th className="px-6 py-4">Chi tiết Lịch & Cọc</th>
                    <th className="px-6 py-4">Phụ huynh</th>
                    <th className="px-6 py-4">Tiến trình Dạy thử</th>
                    <th className="px-6 py-4">Trạng Thái</th>
                    <th className="px-6 py-4 text-center rounded-tr-lg">Thao Tác Điều Phối</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d9dee3] text-xs">
                  {paginatedRequests.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[#a1acb8]">
                        Không tìm thấy yêu cầu nào phù hợp.
                      </td>
                    </tr>
                  ) : paginatedRequests.map((req) => {
                    const depositAmt = Number(req.depositAmount || req.sessionsPerWeek * 250000);
                    const isTrialFailed = req.clientTrialPassed === false;

                    return (
                      <tr key={req.id} className="hover:bg-[#fcfcfd] transition-colors group border-b border-[#f9f9fa]">
                        <td className="px-6 py-4">
                          <div className="font-bold text-[#696cff] text-sm">{req.subject}</div>
                          <div className="text-xs text-[#a1acb8] font-semibold">Khối {req.grade} • {req.learningMode === 'OFFLINE' ? 'Tại nhà' : 'Online'}</div>
                          {req.learningMode === 'OFFLINE' && req.address && (
                            <div className="text-[11px] text-[#a1acb8] mt-1 line-clamp-1">{req.address}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 space-y-1">
                          <div className="text-[#566a7f]">
                            <strong>Lịch:</strong> {req.sessionsPerWeek} buổi/tuần
                          </div>
                          <div className="text-[#71dd37] font-bold">
                            Học phí: {Number(req.budgetPerSession).toLocaleString()}đ/buổi
                          </div>
                          <div className="text-[#ffab00] font-semibold flex items-center gap-1">
                            <ShieldCheck size={12} /> Cọc: {depositAmt.toLocaleString()}đ ({req.depositPaid ? 'Đã nộp' : 'Chưa nộp'})
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-[#566a7f]">{req.parent?.fullName || 'Phụ huynh'}</div>
                          <div className="text-[11px] text-[#a1acb8]">{req.parent?.user?.phone || 'Chưa cập nhật'}</div>
                          <div className="text-[11px] text-[#697a8d] mt-1">HS: {req.student?.fullName || 'Chưa rõ'}</div>
                        </td>
                        <td className="px-6 py-4">
                          {req.proposedTutor ? (
                            <div>
                              <div className="font-semibold text-[#696cff]">GS: {req.proposedTutor.fullName}</div>
                              {req.trialDate ? (
                                <div className="text-[11px] text-[#566a7f] mt-0.5">
                                  Lịch thử: {formatDate(req.trialDate)} {req.trialTime}
                                </div>
                              ) : (
                                <div className="text-[11px] text-[#ffab00]">Chưa chốt giờ thử</div>
                              )}
                              {req.trialCompleted && (
                                <div className="text-[11px] text-[#71dd37] font-semibold mt-0.5">
                                  ✓ Đã hoàn thành thử
                                </div>
                              )}
                              {isTrialFailed && (
                                <div className="text-[11px] text-[#ff3e1d] font-bold mt-1 bg-red-50 p-1 rounded">
                                  PH đánh giá: Không đạt
                                </div>
                              )}
                              {req.adminTrialVerdict && (
                                <div className="text-[10px] text-[#697a8d] mt-1">
                                  Đã phân xử: {req.adminTrialVerdict === 'FAILED_NO_FAULT' ? 'Hoàn cọc 100%' : 'Giữ cọc lỗi GS'}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400 italic">Chưa gán gia sư</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full ${
                              isTrialFailed
                                ? 'bg-[#ffe0db] text-[#ff3e1d]'
                                : req.status === 'PUBLISHED'
                                ? 'bg-[#e8fadf] text-[#71dd37]'
                                : req.status === 'NEW'
                                ? 'bg-[#e1f0ff] text-[#03c3ec]'
                                : req.status === 'MATCHED'
                                ? 'bg-[#e7e7ff] text-[#696cff]'
                                : 'bg-[#f1f2f4] text-[#a1acb8]'
                            }`}
                          >
                            <div className={`w-1.5 h-1.5 rounded-full ${
                              isTrialFailed ? 'bg-[#ff3e1d]' :
                              req.status === 'PUBLISHED' ? 'bg-[#71dd37]' :
                              req.status === 'NEW' ? 'bg-[#03c3ec]' :
                              req.status === 'MATCHED' ? 'bg-[#696cff]' : 'bg-[#a1acb8]'
                            }`} />
                            {isTrialFailed ? 'Thử không đạt' :
                             req.status === 'PUBLISHED' ? 'Đang tuyển' :
                             req.status === 'NEW' ? 'Mới' :
                             req.status === 'MATCHED' ? 'Đã ghép' : req.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex flex-col gap-1.5 items-center justify-center">
                            {/* Nút 1: Đề xuất / Ứng cử viên */}
                            {(req.status === 'NEW' || req.status === 'PUBLISHED') && (
                              <button
                                onClick={() => handleViewApplicants(req)}
                                className="px-3 py-1.5 bg-[#696cff] hover:bg-[#5f61e6] text-white text-xs font-bold rounded-lg cursor-pointer transition-all inline-flex items-center gap-1.5 shadow-sm"
                              >
                                <Sparkles size={13} />
                                <span>Gợi ý & Ghép GS</span>
                              </button>
                            )}

                            {/* Nút 2: Xét duyệt cọc khi Dạy thử không đạt (UC 3.3.3) */}
                            {isTrialFailed && !req.adminTrialVerdict && (
                              <button
                                onClick={() => handleOpenVerdictModal(req)}
                                className="px-3 py-1.5 bg-[#ffab00] hover:bg-[#e09600] text-white text-xs font-bold rounded-lg cursor-pointer transition-all inline-flex items-center gap-1 shadow-sm"
                              >
                                <AlertTriangle size={13} />
                                <span>Xét duyệt cọc</span>
                              </button>
                            )}

                            {/* Nút 3: Ghép lại gia sư khác (UC 3.3.4) */}
                            {(req.adminTrialVerdict || (req.proposedTutor && isTrialFailed)) && (
                              <button
                                onClick={() => handleRematch(req.id)}
                                disabled={rematchingId === req.id}
                                className="px-3 py-1.5 bg-gray-100 hover:bg-[#696cff] hover:text-white text-[#566a7f] text-xs font-semibold rounded-lg cursor-pointer transition-all inline-flex items-center gap-1"
                              >
                                {rematchingId === req.id ? (
                                  <Loader size={12} className="animate-spin" />
                                ) : (
                                  <RefreshCw size={12} />
                                )}
                                <span>Ghép lại người khác</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#d9dee3]">
                <div className="text-xs text-[#a1acb8]">
                  Hiển thị <strong>{(page - 1) * ITEMS_PER_PAGE + 1}</strong> - <strong>{Math.min(page * ITEMS_PER_PAGE, filteredRequests.length)}</strong> trên <strong>{filteredRequests.length}</strong> yêu cầu
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 text-xs border border-[#d9dee3] rounded-md text-[#697a8d] hover:bg-[#f5f5f9] disabled:opacity-50">Trước</button>
                  <div className="flex items-center px-3 py-1.5 text-xs font-semibold bg-[#e7e7ff] text-[#696cff] rounded-md">{page} / {totalPages}</div>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 text-xs border border-[#d9dee3] rounded-md text-[#697a8d] hover:bg-[#f5f5f9] disabled:opacity-50">Sau</button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal danh sách ứng cử viên & Đề xuất (UC 3.3.1) */}
      {selectedRequest && (
        <div className="fixed inset-0 z-40 bg-[#233446]/40 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 text-left shadow-2xl relative max-h-[85vh] flex flex-col font-sans">
            <h3 className="text-xl font-bold mb-1 text-[#566a7f]">Thuật toán gợi ý Gia sư phù hợp</h3>
            <p className="text-[#a1acb8] text-xs mb-4">
              Lớp: {selectedRequest.subject} ({selectedRequest.grade}) • Học phí: {Number(selectedRequest.budgetPerSession).toLocaleString()}đ/buổi • Cọc: {Number(selectedRequest.sessionsPerWeek * 250000).toLocaleString()}đ
            </p>

            <div className="flex-1 overflow-y-auto mb-4 pr-1 space-y-3">
              {appLoading ? (
                <div className="text-center py-10 space-y-3">
                  <Loader size={28} className="animate-spin text-[#696cff] mx-auto" />
                  <p className="text-[#a1acb8] text-xs font-semibold uppercase tracking-wider">Đang phân tích và xếp hạng gia sư...</p>
                </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-12 px-4 border border-dashed border-gray-200 rounded-xl bg-gray-50">
                  <Users size={28} className="text-gray-300 mx-auto mb-2" />
                  <h4 className="text-[#566a7f] font-bold text-sm">Chưa tìm thấy gia sư phù hợp</h4>
                  <p className="text-[#a1acb8] text-xs mt-1">Hệ thống sẽ cập nhật khi có thêm gia sư mới đạt chuẩn môn học.</p>
                </div>
              ) : (
                applications.map((app) => (
                  <div
                    key={app.applicationId || app.tutorId}
                    className="p-4 bg-white border border-gray-100 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-[#696cff]/40 shadow-sm transition-all"
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#696cff] to-[#5f61e6] text-white flex items-center justify-center font-bold text-sm shrink-0">
                        {(app.tutorName || 'G').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-[#566a7f] text-sm">{app.tutorName}</h4>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#e8fadf] text-[#71dd37]">
                            Độ phù hợp: {app.matchScore || 90}%
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#697a8d]">
                          <span>🎓 {app.qualification || 'Cử nhân'}</span>
                          <span>• {app.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}</span>
                          <span>• ⭐ {app.karmaScore || 100} Karma</span>
                        </div>
                        {app.coverLetter && (
                          <div className="text-[11px] text-[#a1acb8] italic mt-1 bg-gray-50 p-1.5 rounded">
                            "{app.coverLetter}"
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleProposeTutor(app.tutorId, app.tutorName)}
                      disabled={proposingTutorId === app.tutorId}
                      className="px-4 py-2 bg-[#696cff] hover:bg-[#5f61e6] disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0"
                    >
                      {proposingTutorId === app.tutorId ? (
                        <Loader size={13} className="animate-spin" />
                      ) : (
                        <>
                          <Sparkles size={13} /> Đề xuất cho PH duyệt
                        </>
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={() => setSelectedRequest(null)}
              className="py-2.5 bg-[#f5f5f9] hover:bg-[#d9dee3] font-semibold rounded-lg text-xs cursor-pointer text-[#566a7f] transition-all text-center w-full"
            >
              Đóng lại
            </button>
          </div>
        </div>
      )}

      {/* Modal xét duyệt kết quả dạy thử & Xử lý cọc (UC 3.3.3) */}
      {verdictModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-[#233446]/50 flex items-center justify-center p-4 backdrop-blur-sm font-sans">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 text-left shadow-2xl relative">
            <div className="flex items-center gap-2 text-[#ffab00] mb-2 font-bold text-lg">
              <AlertTriangle size={22} /> Xét duyệt kết quả dạy thử & Xử lý cọc (UC 3.3.3)
            </div>
            <p className="text-xs text-[#a1acb8] mb-4">
              Lớp: <strong>{verdictModal.request?.subject}</strong> • Gia sư: <strong>{verdictModal.request?.proposedTutor?.fullName}</strong>
            </p>

            {/* Thông tin phản hồi phụ huynh */}
            <div className="p-3.5 bg-red-50 border border-red-100 rounded-lg text-xs space-y-1 mb-4 text-[#ff3e1d]">
              <div className="font-bold flex items-center gap-1">
                Phụ huynh đánh giá: KHÔNG ĐẠT
              </div>
              <div>
                <strong>Nhận xét của phụ huynh:</strong> {verdictModal.request?.clientTrialFeedback || 'Không có mô tả'}
              </div>
            </div>

            <form onSubmit={handleVerdictSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#566a7f] mb-2">
                  Quyết định của Ban quản trị:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className={`p-3 border rounded-xl flex items-start gap-2.5 cursor-pointer transition-all ${
                    verdictModal.verdict === 'FAILED_NO_FAULT' 
                      ? 'border-[#71dd37] bg-green-50/50' 
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}>
                    <input
                      type="radio"
                      name="verdict"
                      checked={verdictModal.verdict === 'FAILED_NO_FAULT'}
                      onChange={() => setVerdictModal(prev => ({ ...prev, verdict: 'FAILED_NO_FAULT' }))}
                      className="mt-0.5 text-[#71dd37]"
                    />
                    <div>
                      <div className="font-bold text-xs text-[#566a7f]">Không do lỗi gia sư</div>
                      <div className="text-[11px] text-[#71dd37] mt-0.5 font-semibold">Hoàn cọc 100% cho gia sư</div>
                      <div className="text-[10px] text-[#a1acb8]">Tự động tạo Phiếu hoàn cọc PENDING_TRANSFER</div>
                    </div>
                  </label>

                  <label className={`p-3 border rounded-xl flex items-start gap-2.5 cursor-pointer transition-all ${
                    verdictModal.verdict === 'FAILED_TUTOR_FAULT' 
                      ? 'border-[#ff3e1d] bg-red-50/50' 
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}>
                    <input
                      type="radio"
                      name="verdict"
                      checked={verdictModal.verdict === 'FAILED_TUTOR_FAULT'}
                      onChange={() => setVerdictModal(prev => ({ ...prev, verdict: 'FAILED_TUTOR_FAULT' }))}
                      className="mt-0.5 text-[#ff3e1d]"
                    />
                    <div>
                      <div className="font-bold text-xs text-[#566a7f]">Lỗi do gia sư</div>
                      <div className="text-[11px] text-[#ff3e1d] mt-0.5 font-semibold">Giữ cọc (Phí trung tâm)</div>
                      <div className="text-[10px] text-[#a1acb8]">Tịch thu cọc do tác phong kém / vi phạm</div>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#566a7f] mb-1">
                  Biên bản xét duyệt / Lý do chi tiết: <span className="text-[#ff3e1d]">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Ghi rõ lý do quyết định để lưu trữ đối soát và hiển thị cho gia sư..."
                  value={verdictModal.note}
                  onChange={(e) => setVerdictModal(prev => ({ ...prev, note: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs text-[#566a7f] resize-none focus:outline-none focus:border-[#696cff]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVerdictModal({ isOpen: false, request: null, verdict: 'FAILED_NO_FAULT', note: '' })}
                  className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-[#566a7f] font-semibold rounded-lg text-xs"
                >
                  Đóng lại
                </button>
                <button
                  type="submit"
                  disabled={submittingVerdict}
                  className="flex-1 py-2 bg-[#696cff] hover:bg-[#5f61e6] disabled:opacity-50 text-white font-bold rounded-lg text-xs shadow-sm"
                >
                  {submittingVerdict ? 'Đang lưu...' : 'Xác nhận phân xử'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
