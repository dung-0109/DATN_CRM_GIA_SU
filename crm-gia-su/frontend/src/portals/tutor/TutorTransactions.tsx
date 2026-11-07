import { useState, useEffect } from 'react';
import { 
  ArrowUpRight, ArrowDownRight, Clock, CheckCircle, XCircle, 
  ShieldCheck, AlertTriangle, RefreshCw, ExternalLink, Check, AlertCircle, Star, MessageSquareQuote
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';

export default function TutorTransactions() {
  const [activeTab, setActiveTab] = useState<'deposits' | 'slips' | 'history' | 'reviews'>('deposits');
  const [deposits, setDeposits] = useState<any[]>([]);
  const [refundSlips, setRefundSlips] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Dispute Modal
  const [disputeModal, setDisputeModal] = useState<{ isOpen: boolean; slipId: string | null }>({
    isOpen: false,
    slipId: null,
  });
  const [disputeReason, setDisputeReason] = useState('');
  const [submittingDispute, setSubmittingDispute] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [depRes, slipRes, txnRes, revRes] = await Promise.all([
        api.get('/api/v1/finance/tutor-deposits').catch(() => ({ data: [] })),
        api.get('/api/v1/finance/refund-slips/my').catch(() => ({ data: [] })),
        api.get('/api/v1/finance/tutor/transactions').catch(() => ({ data: [] })),
        api.get('/api/v1/crm/tutor/reviews').catch(() => ({ data: [] })),
      ]);
      setDeposits(depRes.data || []);
      setRefundSlips(slipRes.data || []);
      setTransactions(txnRes.data || []);
      setReviews(revRes.data || []);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu tài chính gia sư', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleConfirmReceived = async (slipId: string) => {
    try {
      const res = await api.post(`/api/v1/finance/refund-slips/${slipId}/tutor-confirm`);
      toast.success(res.data?.message || 'Đã xác nhận nhận tiền hoàn cọc thành công!');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể xác nhận nhận tiền');
    }
  };

  const handleSubmitDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeModal.slipId || !disputeReason.trim()) {
      toast.error('Vui lòng nhập lý do chưa nhận được tiền');
      return;
    }
    setSubmittingDispute(true);
    try {
      const res = await api.post(`/api/v1/finance/refund-slips/${disputeModal.slipId}/tutor-dispute`, {
        disputeReason: disputeReason.trim(),
      });
      toast.success(res.data?.message || 'Đã gửi báo cáo chưa nhận tiền tới Ban quản trị!');
      setDisputeModal({ isOpen: false, slipId: null });
      setDisputeReason('');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi báo cáo khiếu nại thất bại');
    } finally {
      setSubmittingDispute(false);
    }
  };

  const getDepositStatusBadge = (status: string) => {
    switch (status) {
      case 'HELD':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#fff2d6] text-[#ffab00]">
            <Clock size={12} /> Đang giữ cọc
          </span>
        );
      case 'REFUNDED_FULL':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#e8fadf] text-[#71dd37]">
            <CheckCircle size={12} /> Hoàn cọc 100%
          </span>
        );
      case 'REFUNDED_PARTIAL':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#e7e7ff] text-[#696cff]">
            <CheckCircle size={12} /> Hoàn một phần
          </span>
        );
      case 'FORFEITED':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#ffe0db] text-[#ff3e1d]">
            <XCircle size={12} /> Trung tâm giữ cọc
          </span>
        );
      default:
        return <span className="text-xs font-semibold px-2 py-1 rounded bg-gray-100 text-gray-600">{status || 'Chờ nộp'}</span>;
    }
  };

  const getSlipStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING_TRANSFER':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#fff8e1] text-[#ffab00]">
            <Clock size={12} /> Chờ Admin chuyển khoản
          </span>
        );
      case 'TRANSFERRED':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#d7f5fc] text-[#03c3ec]">
            <Check size={12} /> Admin đã chuyển - Chờ bạn xác nhận
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#e8fadf] text-[#71dd37]">
            <CheckCircle size={12} /> Hoàn tất
          </span>
        );
      case 'DISPUTED':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#ffe0db] text-[#ff3e1d]">
            <AlertTriangle size={12} /> Đang khiếu nại
          </span>
        );
      default:
        return <span className="text-xs font-semibold px-2 py-1 rounded bg-gray-100 text-gray-600">{status}</span>;
    }
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, curr) => acc + (curr.rating || 5), 0);
    return (sum / reviews.length).toFixed(1);
  };

  return (
    <PageTemplate
      title="Quản lý Tiền cọc & Hoàn cọc"
      subtitle="Theo dõi ký quỹ cọc nhận lớp, kiểm tra phiếu hoàn cọc và xác nhận nhận tiền hoàn tất"
      badge="Ví & Tiền cọc"
    >
      <div className="space-y-6">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap bg-white rounded-xl shadow-xs p-1.5 border border-slate-200/80 w-full sm:w-fit gap-1">
          <button
            onClick={() => setActiveTab('deposits')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'deposits'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck size={15} /> Tiền cọc nhận lớp ({deposits.length})
          </button>
          <button
            onClick={() => setActiveTab('slips')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'slips'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ArrowDownRight size={15} /> Phiếu hoàn cọc ({refundSlips.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Clock size={15} /> Lịch sử ví ({transactions.length})
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Star size={15} /> Đánh giá phụ huynh ({reviews.length})
          </button>
        </div>

        {/* Tab 1: Quản lý tiền cọc nhận lớp (UC 2.4.1 & 2.4.2) */}
        {activeTab === 'deposits' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden text-left font-sans">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-[#f9f9fa]">
              <div>
                <h3 className="text-lg font-bold text-[#566a7f]">Danh sách tiền cọc nhận lớp</h3>
                <p className="text-xs text-[#a1acb8] mt-1">
                  Căn cứ số buổi/tuần (250.000đ/buổi). Nộp cọc để mở khóa số điện thoại và địa chỉ phụ huynh.
                </p>
              </div>
              <button
                onClick={fetchData}
                className="px-4 py-2 bg-[#696cff] hover:bg-[#5f61e6] text-white rounded-lg text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12 text-[#a1acb8] text-sm">Đang tải danh sách tiền cọc...</div>
            ) : deposits.length === 0 ? (
              <div className="text-center py-16 px-4">
                <ShieldCheck size={48} className="text-gray-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-[#566a7f]">Chưa có khoản cọc nào</h4>
                <p className="text-xs text-[#a1acb8] mt-1">Khi bạn nhận lớp và nộp cọc, các khoản cọc sẽ hiển thị tại đây.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#f9f9fa] border-b border-gray-100 text-xs font-bold text-[#566a7f] uppercase">
                    <tr>
                      <th className="px-6 py-4">Lớp / Môn</th>
                      <th className="px-6 py-4">Phụ huynh</th>
                      <th className="px-6 py-4 text-right">Tiền cọc</th>
                      <th className="px-6 py-4 text-center">Trạng thái cọc</th>
                      <th className="px-6 py-4">Lý do xử lý cọc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {deposits.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-[#696cff] text-sm">{item.subject}</div>
                          <div className="text-[#a1acb8] mt-0.5">Khối {item.grade} • {item.sessionsPerWeek} buổi/tuần</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-[#566a7f]">{item.parent?.fullName || 'Phụ huynh'}</div>
                          <div className="text-[#71dd37] font-mono mt-0.5">{item.parent?.user?.phone || 'Đã mở khóa'}</div>
                        </td>
                        <td className="px-6 py-4 text-right font-bold font-mono text-sm text-[#566a7f]">
                          {Number(item.depositAmount || 0).toLocaleString('vi-VN')}đ
                        </td>
                        <td className="px-6 py-4 text-center">
                          {getDepositStatusBadge(item.depositStatus)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-[#697a8d] max-w-xs">
                            {item.depositReason || (item.depositStatus === 'HELD' ? 'Đang giữ cọc trong thời gian dạy thử / vận hành' : 'Không có ghi chú')}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Quản lý Phiếu hoàn cọc (UC 2.4.3 & 2.4.4) */}
        {activeTab === 'slips' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden text-left font-sans">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-[#f9f9fa]">
              <div>
                <h3 className="text-lg font-bold text-[#566a7f]">Phiếu hoàn cọc (Refund Slips)</h3>
                <p className="text-xs text-[#a1acb8] mt-1">
                  Tự động sinh khi: Dạy thử không đạt (không do lỗi gia sư) hoặc Phụ huynh giảm số buổi/tuần sau dạy thử.
                </p>
              </div>
              <button
                onClick={fetchData}
                className="px-4 py-2 bg-[#696cff] hover:bg-[#5f61e6] text-white rounded-lg text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12 text-[#a1acb8] text-sm">Đang tải phiếu hoàn cọc...</div>
            ) : refundSlips.length === 0 ? (
              <div className="text-center py-16 px-4">
                <ArrowDownRight size={48} className="text-gray-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-[#566a7f]">Chưa có phiếu hoàn cọc nào</h4>
                <p className="text-xs text-[#a1acb8] mt-1">Khi có khoản hoàn cọc phát sinh, phiếu sẽ xuất hiện tại đây để bạn đối soát.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#f9f9fa] border-b border-gray-100 text-xs font-bold text-[#566a7f] uppercase">
                    <tr>
                      <th className="px-6 py-4">Mã phiếu / Ngày tạo</th>
                      <th className="px-6 py-4">Lớp / Môn</th>
                      <th className="px-6 py-4 text-right">Số tiền hoàn</th>
                      <th className="px-6 py-4">Trạng thái</th>
                      <th className="px-6 py-4">Thông tin chuyển khoản</th>
                      <th className="px-6 py-4 text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {refundSlips.map((slip) => (
                      <tr key={slip.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-mono font-bold text-[#696cff]">#{slip.id.substring(0, 8).toUpperCase()}</div>
                          <div className="text-[#a1acb8] mt-1">{new Date(slip.createdAt).toLocaleDateString('vi-VN')}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-[#566a7f]">{slip.tutorRequest?.subject || 'Lớp gia sư'}</div>
                          <div className="text-[#a1acb8]">{slip.reason}</div>
                        </td>
                        <td className="px-6 py-4 text-right font-mono font-bold text-[#71dd37] text-sm">
                          +{Number(slip.amount).toLocaleString('vi-VN')}đ
                        </td>
                        <td className="px-6 py-4">
                          {getSlipStatusBadge(slip.status)}
                          {slip.disputeReason && (
                            <div className="mt-1.5 p-1.5 bg-[#ffe0db] text-[#ff3e1d] rounded text-[11px]">
                              <strong>Khiếu nại:</strong> {slip.disputeReason}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {slip.transferRefCode ? (
                            <div>
                              <div className="text-[#566a7f] font-mono">Mã GD: <strong>{slip.transferRefCode}</strong></div>
                              {slip.transferredAt && (
                                <div className="text-[10px] text-[#a1acb8] mt-0.5">
                                  {new Date(slip.transferredAt).toLocaleString('vi-VN')}
                                </div>
                              )}
                              {slip.receiptUrl && (
                                <a 
                                  href={slip.receiptUrl} 
                                  target="_blank" 
                                  rel="noreferrer" 
                                  className="text-[11px] text-[#696cff] flex items-center gap-1 mt-1 hover:underline font-semibold"
                                >
                                  <ExternalLink size={11} /> Xem biên lai chuyển tiền
                                </a>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400 italic">Chưa chuyển khoản</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {slip.status === 'TRANSFERRED' && (
                            <div className="flex flex-col gap-1.5 items-center justify-center">
                              <button
                                onClick={() => handleConfirmReceived(slip.id)}
                                className="px-3 py-1.5 bg-[#71dd37] hover:bg-[#60c42d] text-white font-bold rounded-lg text-xs shadow-sm flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Check size={12} /> Đã nhận tiền
                              </button>
                              <button
                                onClick={() => setDisputeModal({ isOpen: true, slipId: slip.id })}
                                className="px-3 py-1 bg-white border border-[#ff3e1d] text-[#ff3e1d] hover:bg-[#ffe0db] font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <AlertCircle size={12} /> Báo chưa nhận
                              </button>
                            </div>
                          )}
                          {slip.status === 'COMPLETED' && (
                            <span className="text-xs text-[#71dd37] font-semibold flex items-center justify-center gap-1">
                              <CheckCircle size={13} /> Đã tất toán
                            </span>
                          )}
                          {slip.status === 'DISPUTED' && (
                            <span className="text-xs text-[#ff3e1d] font-semibold flex items-center justify-center gap-1">
                              <Clock size={13} /> Chờ Admin xử lý
                            </span>
                          )}
                          {slip.status === 'PENDING_TRANSFER' && (
                            <span className="text-xs text-[#ffab00] font-semibold">Chờ kế toán</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Lịch sử biến động số dư ví (Transaction History) */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden text-left font-sans">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-[#f9f9fa]">
              <div>
                <h3 className="text-lg font-bold text-[#566a7f]">Biến động số dư ví lương</h3>
                <p className="text-xs text-[#a1acb8] mt-1">Lịch sử tích lũy lương từ các buổi dạy thành công.</p>
              </div>
              <button
                onClick={fetchData}
                className="px-4 py-2 bg-[#696cff] hover:bg-[#5f61e6] text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
              >
                Làm mới
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12 text-[#a1acb8] text-sm">Đang tải lịch sử...</div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-16 px-4">
                <Clock size={48} className="text-gray-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-[#566a7f]">Chưa có giao dịch ví nào</h4>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#f9f9fa] border-b border-gray-100 text-xs font-bold text-[#566a7f] uppercase">
                    <tr>
                      <th className="px-6 py-4">Thời gian</th>
                      <th className="px-6 py-4">Loại giao dịch</th>
                      <th className="px-6 py-4 text-right">Số tiền</th>
                      <th className="px-6 py-4">Trạng thái</th>
                      <th className="px-6 py-4">Nội dung</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {transactions.map((txn) => {
                      const isPositive = ['DEPOSIT_REFUNDED', 'TUTOR_SALARY'].includes(txn.type);
                      return (
                        <tr key={txn.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-[#566a7f]">{new Date(txn.createdAt).toLocaleDateString('vi-VN')}</div>
                            <div className="text-[11px] text-[#a1acb8]">{new Date(txn.createdAt).toLocaleTimeString('vi-VN')}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5 font-semibold">
                              {isPositive ? <ArrowDownRight size={14} className="text-[#71dd37]" /> : <ArrowUpRight size={14} className="text-[#ff3e1d]" />}
                              {txn.type}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right font-mono font-bold text-sm">
                            <span className={isPositive ? 'text-[#71dd37]' : 'text-[#ff3e1d]'}>
                              {isPositive ? '+' : '-'}{Number(txn.amount).toLocaleString('vi-VN')}đ
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-0.5 rounded font-semibold bg-[#e8fadf] text-[#71dd37]">
                              {txn.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-[#697a8d]">
                            {txn.reference || 'Không có mô tả'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Đánh giá & Phản hồi từ Phụ huynh */}
        {activeTab === 'reviews' && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-6 text-left">
            <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-800">Đánh giá & Phản hồi của Phụ huynh</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Nhận xét thực tế sau các buổi học và khóa học giúp gia sư nâng cao uy tín
                </p>
              </div>

              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
                <div className="text-center">
                  <div className="text-2xl font-black text-amber-500 flex items-center justify-center gap-1.5">
                    {getAverageRating()} <Star size={20} className="fill-amber-400 text-amber-400" />
                  </div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Trung bình</div>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div className="text-center">
                  <div className="text-2xl font-black text-indigo-600">{reviews.length}</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Lượt đánh giá</div>
                </div>
              </div>
            </div>

            {reviews.length === 0 ? (
              <div className="text-center py-16 px-4 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
                <MessageSquareQuote size={40} className="mx-auto text-slate-300 mb-2 opacity-60" />
                <h4 className="text-sm font-bold text-slate-700">Chưa có đánh giá nào</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Các đánh giá sao và phản hồi từ phụ huynh sau khi hoàn thành buổi học sẽ hiển thị tại đây.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-5 bg-slate-50/80 border border-slate-200/80 rounded-2xl flex flex-col justify-between space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-xs font-bold text-slate-800">{rev.parent?.fullName || 'Phụ huynh'}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Học sinh: <strong className="text-slate-600">{rev.class?.student?.fullName || 'Học sinh'}</strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={13} className={i < (rev.rating || 5) ? 'fill-amber-400' : 'text-slate-200'} />
                        ))}
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-100 italic">
                      "{rev.comment || 'Gia sư giảng dạy nhiệt tình, đúng giờ và nắm vững kiến thức.'}"
                    </div>

                    <div className="text-[10px] text-slate-400 text-right">
                      {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('vi-VN') : 'Gần đây'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Báo Chưa Nhận Tiền Hoàn Cọc (UC 2.4.4) */}
      {disputeModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-[#233446]/50 flex items-center justify-center p-4 backdrop-blur-sm font-sans">
          <div className="bg-white rounded-xl max-w-md w-full p-6 text-left shadow-2xl relative">
            <div className="flex items-center gap-2 text-[#ff3e1d] mb-2 font-bold text-lg">
              <AlertTriangle size={22} /> Báo chưa nhận được tiền hoàn cọc
            </div>
            <p className="text-xs text-[#a1acb8] mb-4">
              Vui lòng kiểm tra lại tài khoản ngân hàng của bạn. Nếu vẫn chưa thấy giao dịch, hãy nêu chi tiết để Kế toán trung tâm tra soát ngay.
            </p>
            <form onSubmit={handleSubmitDispute} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#566a7f] mb-1">
                  Lý do / Mô tả chi tiết: <span className="text-[#ff3e1d]">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tôi đã kiểm tra biến động số dư ngân hàng nhưng chưa nhận được khoản tiền này..."
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#ff3e1d] text-[#566a7f] resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDisputeModal({ isOpen: false, slipId: null })}
                  className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-[#566a7f] font-semibold rounded-lg text-xs transition-colors"
                >
                  Đóng lại
                </button>
                <button
                  type="submit"
                  disabled={submittingDispute}
                  className="flex-1 py-2 bg-[#ff3e1d] hover:bg-[#e6381a] text-white font-bold rounded-lg text-xs transition-colors shadow-sm disabled:opacity-50"
                >
                  {submittingDispute ? 'Đang gửi...' : 'Gửi khiếu nại'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageTemplate>
  );
}
