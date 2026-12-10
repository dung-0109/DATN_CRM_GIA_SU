import { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  ShieldAlert, CheckCircle2, RefreshCw, Calendar, User, 
  Clock, AlertCircle, Star, MessageSquareQuote, Eye, EyeOff, Send, MessageCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDateTime } from '../../utils/date';

export default function AcademicDisputes() {
  const [activeTab, setActiveTab] = useState<'DISPUTES' | 'REVIEWS'>('DISPUTES');
  const [disputes, setDisputes] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  // Modal phản hồi đánh giá
  const [replyModal, setReplyModal] = useState<{
    isOpen: boolean;
    reviewId: string;
    parentName: string;
    tutorName: string;
    comment: string;
    response: string;
  }>({
    isOpen: false,
    reviewId: '',
    parentName: '',
    tutorName: '',
    comment: '',
    response: '',
  });
  const [submittingReply, setSubmittingReply] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dispRes, revRes] = await Promise.all([
        api.get('/api/v1/sessions/disputes').catch(() => ({ data: [] })),
        api.get('/api/v1/crm/reviews').catch(() => ({ data: [] })),
      ]);
      setDisputes(dispRes.data || []);
      setReviews(revRes.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể tải danh sách khiếu nại & đánh giá');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Xử lý khiếu nại ca dạy
  const handleResolve = async (disputeId: string, outcome: 'RESOLVED_CONFIRM' | 'RESOLVED_CANCEL') => {
    setResolvingId(disputeId);
    try {
      const res = await api.post(`/api/v1/sessions/disputes/${disputeId}/resolve`, {
        outcome,
        note: `Học vụ xử lý: Chốt ${outcome === 'RESOLVED_CONFIRM' ? 'Buổi học hợp lệ (Tính lương gia sư)' : 'Hủy ca dạy (Hoàn tiền phụ huynh)'}`,
      });
      toast.success(res.data.message || 'Đã phân xử khiếu nại thành công!');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xử lý khiếu nại thất bại');
    } finally {
      setResolvingId(null);
    }
  };

  // Ẩn/Hiện đánh giá
  const handleToggleVisibility = async (reviewId: string) => {
    try {
      await api.post(`/api/v1/crm/reviews/${reviewId}/toggle-visibility`);
      toast.success('Đã cập nhật trạng thái hiển thị đánh giá');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thao tác thất bại');
    }
  };

  // Gửi phản hồi chính thức từ trung tâm
  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyModal.response.trim()) {
      toast.error('Vui lòng nhập nội dung phản hồi!');
      return;
    }
    setSubmittingReply(true);
    try {
      await api.post(`/api/v1/crm/reviews/${replyModal.reviewId}/respond`, {
        response: replyModal.response.trim(),
      });
      toast.success('Đã gửi phản hồi chính thức từ trung tâm!');
      setReplyModal({ isOpen: false, reviewId: '', parentName: '', tutorName: '', comment: '', response: '' });
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi phản hồi thất bại');
    } finally {
      setSubmittingReply(false);
    }
  };

  return (
    <div className="w-full space-y-6 font-sans text-slate-700 antialiased text-left">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Trung Tâm Khiếu Nại & Đánh Giá Dịch Vụ</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700 border border-rose-200">
              {disputes.length + reviews.length} hồ sơ
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Đối soát tranh chấp buổi dạy & kiểm duyệt, phản hồi đánh giá sao từ phụ huynh
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 hover:text-indigo-600 hover:border-indigo-300 text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-2"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Modern Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => setActiveTab('DISPUTES')}
          className={`pb-3 px-2 text-xs font-bold transition-all relative flex items-center gap-2 cursor-pointer ${
            activeTab === 'DISPUTES'
              ? 'text-indigo-600 border-b-2 border-indigo-600 font-extrabold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldAlert size={15} /> Khiếu Nại Buổi Học ({disputes.length})
          {disputes.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-bold animate-pulse">
              {disputes.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('REVIEWS')}
          className={`pb-3 px-2 text-xs font-bold transition-all relative flex items-center gap-2 cursor-pointer ${
            activeTab === 'REVIEWS'
              ? 'text-indigo-600 border-b-2 border-indigo-600 font-extrabold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Star size={15} /> Kiểm Duyệt Đánh Giá ({reviews.length})
        </button>
      </div>

      {/* Main Container */}
      <div className="space-y-6">
        {loading ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200/80 space-y-3">
            <RefreshCw size={32} className="animate-spin text-indigo-600 mx-auto" />
            <p className="text-slate-400 text-xs font-medium">Đang tải danh sách khiếu nại & đánh giá...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-center text-rose-700 text-xs flex items-center justify-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        ) : activeTab === 'DISPUTES' ? (
          /* TAB 1: KHIẾU NẠI BUỔI HỌC */
          disputes.length === 0 ? (
            <div className="p-16 text-center space-y-3 bg-white rounded-2xl border border-dashed border-slate-200">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Không có khiếu nại ca dạy nào tồn đọng!</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Tất cả các buổi học đều diễn ra bình thường hoặc các tranh chấp trước đó đã được nhân viên học vụ xử lý thỏa đáng.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {disputes.map((dis) => (
                <div
                  key={dis.id}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-indigo-300 transition-colors shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        MÃ: {dis.id.slice(0, 8).toUpperCase()}
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        Lớp: {dis.session?.class?.student?.fullName || 'Học sinh'} ({dis.session?.class?.tutorRequest?.subject || 'Môn học'})
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock size={12} />
                      Gửi: {formatDateTime(dis.createdAt)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 space-y-1">
                      <span className="text-slate-400 font-semibold flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                        <User size={12} /> Gia sư phụ trách
                      </span>
                      <div className="font-bold text-indigo-600 text-xs">
                        {dis.session?.class?.tutor?.fullName || 'Chưa rõ'}
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 space-y-1">
                      <span className="text-slate-400 font-semibold flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                        <User size={12} /> Người khiếu nại (Phụ huynh)
                      </span>
                      <div className="font-bold text-slate-800 text-xs">
                        {dis.parent?.fullName || 'Ẩn danh'}
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 space-y-1">
                      <span className="text-slate-400 font-semibold flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                        <Calendar size={12} /> Thời gian buổi dạy
                      </span>
                      <div className="font-bold text-slate-700 text-xs">
                        {formatDateTime(dis.session?.startTime || dis.scheduledTime)}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-rose-50/60 border border-rose-200 rounded-xl">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-800 uppercase tracking-wider mb-1.5">
                      <ShieldAlert size={14} /> Lý do khiếu nại từ Phụ huynh:
                    </div>
                    <p className="text-xs text-slate-700 italic leading-relaxed font-medium">
                      "{dis.reason}"
                    </p>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2.5 pt-1">
                    <button
                      disabled={resolvingId !== null}
                      onClick={() => handleResolve(dis.id, 'RESOLVED_CANCEL')}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <AlertCircle size={14} />
                      <span>Hủy ca dạy (Hoàn tiền PH)</span>
                    </button>
                    <button
                      disabled={resolvingId !== null}
                      onClick={() => handleResolve(dis.id, 'RESOLVED_CONFIRM')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={14} />
                      <span>Phê duyệt hợp lệ (Tính lương GS)</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          /* TAB 2: KIỂM DUYỆT ĐÁNH GIÁ PHỤ HUYNH */
          reviews.length === 0 ? (
            <div className="p-16 text-center space-y-3 bg-white rounded-2xl border border-dashed border-slate-200">
              <div className="w-12 h-12 mx-auto rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Star size={24} />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Chưa có đánh giá nào từ phụ huynh!</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Khi các lớp học hoàn tất chu kỳ hoặc phụ huynh để lại review sao, dữ liệu sẽ xuất hiện tại đây.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-indigo-300 transition-colors shadow-xs space-y-3.5"
                >
                  <div className="flex justify-between items-start pb-2 border-b border-slate-100">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{rev.parent?.fullName || 'Phụ huynh'}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Gia sư: <span className="font-semibold text-slate-700">{rev.class?.tutor?.fullName || 'Chưa rõ'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={13} className={i < (rev.rating || 5) ? 'fill-amber-400' : 'text-slate-200'} />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-amber-600 ml-1">({rev.rating || 5}/5)</span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-50 border border-slate-200/60 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Ý kiến nhận xét:
                    </span>
                    <p className="text-xs text-slate-700 italic leading-relaxed">
                      "{rev.comment || 'Không có nhận xét chi tiết'}"
                    </p>
                  </div>

                  {rev.adminResponse && (
                    <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl text-xs space-y-1">
                      <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1">
                        <MessageSquareQuote size={12} /> Phản hồi từ Trung tâm:
                      </span>
                      <p className="text-slate-700 text-xs italic">"{rev.adminResponse}"</p>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      rev.isVisible !== false 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {rev.isVisible !== false ? 'Đang công khai' : 'Đã ẩn'}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleVisibility(rev.id)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        {rev.isVisible !== false ? <EyeOff size={13} /> : <Eye size={13} />}
                        <span>{rev.isVisible !== false ? 'Ẩn' : 'Hiện'}</span>
                      </button>

                      <button
                        onClick={() => setReplyModal({
                          isOpen: true,
                          reviewId: rev.id,
                          parentName: rev.parent?.fullName || 'Phụ huynh',
                          tutorName: rev.class?.tutor?.fullName || 'Gia sư',
                          comment: rev.comment || '',
                          response: rev.adminResponse || '',
                        })}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <MessageCircle size={13} />
                        <span>Phản hồi</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* Modal phản hồi đánh giá */}
      {replyModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <MessageSquareQuote size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Phản Hồi Đánh Giá Của Phụ Huynh</h4>
                  <p className="text-[11px] text-slate-400">PH: {replyModal.parentName} - GS: {replyModal.tutorName}</p>
                </div>
              </div>
              <button
                onClick={() => setReplyModal(prev => ({ ...prev, isOpen: false }))}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl text-xs text-slate-600 italic">
              "{replyModal.comment || 'Không có nhận xét chi tiết'}"
            </div>

            <form onSubmit={handleSendReply} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nội dung phản hồi chính thức từ trung tâm <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Cảm ơn quý phụ huynh đã tin tưởng trung tâm..."
                  value={replyModal.response}
                  onChange={(e) => setReplyModal(prev => ({ ...prev, response: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setReplyModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submittingReply}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Send size={13} />
                  <span>{submittingReply ? 'Đang gửi...' : 'Gửi phản hồi'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
