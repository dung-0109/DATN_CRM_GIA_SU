import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  RefreshCw, Award, Sparkles, Wallet, ArrowDownRight, CheckCircle2, 
  AlertCircle, X, BookOpen, Clock, Calendar, ShieldCheck, ChevronRight,
  ExternalLink, UserCheck, AlertTriangle, ArrowUpRight, DollarSign, Plus, Trash2
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';

export default function TutorPortal() {
  const [classes, setClasses] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [profileInfo, setProfileInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Bank Form State
  const [newBank, setNewBank] = useState({ bankName: '', accountNumber: '', accountHolder: '' });
  const [bankError, setBankError] = useState('');
  const [showAddBank, setShowAddBank] = useState(false);

  // Tutor Withdrawal Modal State
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState<number | string>('');
  const [selectedBankId, setSelectedBankId] = useState<string>('');
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  const fetchTutorData = async () => {
    setLoading(true);
    try {
      const [clsRes, bankRes, profRes] = await Promise.all([
        api.get('/api/v1/crm/tutor/classes'),
        api.get('/api/v1/crm/tutor/bank-accounts'),
        api.get('/api/v1/crm/tutor/profile'),
      ]);

      setClasses(clsRes.data || []);
      setBankAccounts(bankRes.data || []);
      if (bankRes.data?.length > 0 && !selectedBankId) {
        const defaultBank = bankRes.data.find((b: any) => b.isDefault) || bankRes.data[0];
        setSelectedBankId(defaultBank.id);
      }
      setProfileInfo(profRes.data);
    } catch (err) {
      console.error('Không thể tải thông tin dashboard gia sư', err);
      toast.error('Lỗi khi tải dữ liệu tổng quan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTutorData();
  }, []);

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawAmount);
    if (!amount || amount < 50000) {
      toast.error('Số tiền rút tối thiểu là 50,000 đ');
      return;
    }
    const currentBalance = Number(profileInfo?.walletBalance || 0);
    if (amount > currentBalance) {
      toast.error(`Số dư ví (${currentBalance.toLocaleString()} đ) không đủ để rút ${amount.toLocaleString()} đ`);
      return;
    }
    if (bankAccounts.length === 0) {
      toast.error('Bạn cần liên kết ít nhất 1 tài khoản ngân hàng để nhận tiền');
      return;
    }
    setWithdrawLoading(true);
    try {
      const res = await api.post('/api/v1/finance/tutor/withdraw', {
        amount,
        bankAccountId: selectedBankId || undefined,
      });
      toast.success(res.data.message || 'Yêu cầu rút tiền đã được thực hiện thành công!');
      setWithdrawModalOpen(false);
      setWithdrawAmount('');
      await fetchTutorData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Rút tiền thất bại');
    } finally {
      setWithdrawLoading(false);
    }
  };

  const handleAddBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBank.bankName || !newBank.accountNumber || !newBank.accountHolder) {
      setBankError('Vui lòng điền đầy đủ thông tin tài khoản.');
      return;
    }
    try {
      setBankError('');
      await api.post('/api/v1/crm/tutor/bank-accounts', newBank);
      setNewBank({ bankName: '', accountNumber: '', accountHolder: '' });
      setShowAddBank(false);
      const bankRes = await api.get('/api/v1/crm/tutor/bank-accounts');
      setBankAccounts(bankRes.data);
      toast.success('Đã liên kết tài khoản ngân hàng thành công!');
    } catch (err: any) {
      setBankError(err.response?.data?.message || err.message || 'Thất bại');
    }
  };

  const handleDeleteBank = async (id: string) => {
    if (!confirm('Bạn có chắc muốn huỷ liên kết tài khoản ngân hàng này?')) return;
    try {
      await api.delete(`/api/v1/crm/tutor/bank-accounts/${id}`);
      const bankRes = await api.get('/api/v1/crm/tutor/bank-accounts');
      setBankAccounts(bankRes.data);
      toast.success('Đã huỷ liên kết tài khoản ngân hàng!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thất bại');
    }
  };

  // Metrics
  const activeTeachingCount = classes.filter((c) => c.status === 'TEACHING').length;
  const pendingDepositCount = classes.filter((c) => c.status === 'DEPOSIT').length;
  const trialClassesCount = classes.filter((c) => c.status === 'TRIAL').length;
  const walletBalance = Number(profileInfo?.walletBalance || 0);
  const karmaScore = profileInfo?.karmaScore || 100;
  const isApproved = profileInfo?.approvalStatus === 'APPROVED' || profileInfo?.status === 'ACTIVE';

  return (
    <PageTemplate
      title="Tổng Quan Giảng Dạy"
      subtitle="Bảng điều hành trung tâm dành cho Gia sư & Giáo viên"
      badge="Executive Dashboard"
    >
      <div className="space-y-6 w-full text-left font-sans text-slate-700">
        
        {/* TOP HEADER GREETING & STATUS */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-7 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="absolute right-0 top-0 bottom-0 w-96 bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />
          
          <div className="relative z-10 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-white/10 text-indigo-300 text-xs font-semibold backdrop-blur-md border border-white/10">
                Gia sư chuyên nghiệp
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                isApproved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {isApproved ? '● Hồ sơ đã duyệt' : '● Chờ thẩm định KYC'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Xin chào, {profileInfo?.fullName || 'Gia sư'} 👋
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Chào mừng bạn quay lại hệ thống. Bạn đang đảm nhiệm <strong className="text-white font-bold">{activeTeachingCount} lớp học</strong> và có <strong className="text-white font-bold">{pendingDepositCount + trialClassesCount} việc cần xử lý</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2.5 relative z-10 shrink-0">
            <Link
              to="/tutor/profile"
              className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-bold border border-white/15 backdrop-blur-sm transition-all flex items-center gap-2"
            >
              <UserCheck size={15} />
              <span>Hồ sơ & KYC</span>
            </Link>
            <button
              onClick={fetchTutorData}
              className="p-2.5 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs border border-white/15 transition-all cursor-pointer"
              title="Làm mới dữ liệu"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {/* 4 STATS KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Lớp đang dạy */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Lớp Đang Dạy</span>
              <div className="text-2xl font-black text-slate-800 mt-1">{activeTeachingCount}</div>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
                <CheckCircle2 size={12} /> Hợp đồng chính thức
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <BookOpen size={22} />
            </div>
          </div>

          {/* Card 2: Chờ cọc & Dạy thử */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Chờ Cọc / Dạy Thử</span>
              <div className="text-2xl font-black text-amber-500 mt-1">{pendingDepositCount + trialClassesCount}</div>
              <span className="text-[11px] text-amber-600 font-semibold flex items-center gap-1 mt-0.5">
                <Sparkles size={12} /> Cần theo dõi tiến độ
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Clock size={22} />
            </div>
          </div>

          {/* Card 3: Điểm Karma Uy Tín */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Điểm Uy Tín (Karma)</span>
              <div className="text-2xl font-black text-emerald-600 mt-1 flex items-baseline gap-1">
                {karmaScore} <span className="text-xs text-slate-400 font-normal">/ 100</span>
              </div>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
                <Award size={12} /> Hạng tiêu chuẩn cao
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Award size={22} />
            </div>
          </div>

          {/* Card 4: Ví Thù Lao & Rút tiền */}
          <div className="p-5 bg-gradient-to-br from-indigo-50 via-white to-purple-50 rounded-2xl border border-indigo-100 shadow-xs flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700/70 block">Ví Thù Lao Khả Dụng</span>
                <div className="text-xl font-black text-indigo-700 font-mono mt-1">
                  {walletBalance.toLocaleString('vi-VN')} đ
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
                <Wallet size={18} />
              </div>
            </div>
            <button
              onClick={() => {
                setWithdrawAmount(walletBalance > 0 ? walletBalance : '');
                setWithdrawModalOpen(true);
              }}
              className="mt-3 w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <ArrowDownRight size={14} /> Rút tiền nhanh
            </button>
          </div>
        </div>

        {/* SECTION 1: VIỆC CẦN XỬ LÝ NGAY (ACTION CENTER) */}
        {(pendingDepositCount > 0 || trialClassesCount > 0 || !isApproved) && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <AlertCircle size={14} className="text-amber-500" /> Việc cần xử lý ngay ({pendingDepositCount + trialClassesCount + (!isApproved ? 1 : 0)})
            </h3>

            {/* Thông báo nộp cọc */}
            {classes.filter((c) => c.status === 'DEPOSIT').map((c) => (
              <div
                key={c.id}
                className="p-4 bg-gradient-to-r from-amber-50 via-white to-amber-50/30 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-amber-900">
                      Lớp {c.tutorRequest?.subject || 'Môn học'} (Lớp {c.tutorRequest?.grade}) - Phụ huynh đã duyệt và chọn bạn dạy thử!
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Học sinh: <strong className="text-slate-700">{c.student?.fullName || 'Chưa rõ'}</strong> | Cần nộp cọc cam kết để mở khóa SĐT & Địa chỉ phụ huynh.
                    </p>
                  </div>
                </div>
                <Link
                  to={`/tutor/classes/${c.id}`}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0 text-center"
                >
                  Nộp cọc nhận lớp &rarr;
                </Link>
              </div>
            ))}

            {/* Thông báo chưa duyệt hồ sơ */}
            {!isApproved && (
              <div className="p-4 bg-gradient-to-r from-rose-50 via-white to-rose-50/30 border border-rose-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                    <AlertTriangle size={18} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-rose-900">
                      Hồ sơ của bạn chưa hoàn tất thẩm định KYC
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Vui lòng tải đủ ảnh 2 mặt CCCD và đăng ký môn dạy để Admin duyệt hồ sơ trước khi nhận lớp.
                    </p>
                  </div>
                </div>
                <Link
                  to="/tutor/profile"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0 text-center"
                >
                  Hoàn thiện hồ sơ &rarr;
                </Link>
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: LỚP HỌC ĐANG ĐẢM NHIỆM */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-800">Lớp học đang phụ trách</h3>
              <p className="text-xs text-slate-400">Danh sách các lớp đang trong tiến trình nộp cọc, dạy thử và giảng dạy chính thức</p>
            </div>
            <Link
              to="/tutor/jobs"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              Tìm thêm lớp trên Sàn &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-10 text-slate-400 text-xs">Đang tải danh sách lớp học...</div>
          ) : classes.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-2xl space-y-2">
              <BookOpen size={32} className="mx-auto text-slate-300 opacity-60" />
              <p>Hiện bạn chưa nhận lớp nào. Hãy vào Sàn nhận lớp để khám phá các yêu cầu mới!</p>
              <Link
                to="/tutor/jobs"
                className="inline-block mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
              >
                Vào Sàn Nhận Lớp
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {classes.map((cls) => {
                const isDeposit = cls.status === 'DEPOSIT';
                const isTrial = cls.status === 'TRIAL';
                const isTeaching = cls.status === 'TEACHING';

                return (
                  <div
                    key={cls.id}
                    className="p-5 bg-slate-50/80 hover:bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col justify-between space-y-3 transition-all hover:border-indigo-200"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-800">
                            {cls.tutorRequest?.subject || 'Môn học'} - Lớp {cls.tutorRequest?.grade || cls.student?.grade}
                          </h4>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isDeposit 
                              ? 'bg-amber-100 text-amber-800' 
                              : isTrial 
                              ? 'bg-indigo-100 text-indigo-800' 
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {isDeposit ? 'Chờ nộp cọc' : isTrial ? 'Đang dạy thử' : 'Đang giảng dạy'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Học sinh: <strong className="text-slate-700">{cls.student?.fullName || 'Chưa rõ'}</strong>
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase block">Thù lao</span>
                        <div className="text-xs font-bold text-emerald-600 font-mono">
                          {parseInt(cls.tutorWageRate || cls.hourlyRate || 0).toLocaleString()} đ/b
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                      <span className="text-slate-400 text-[11px]">
                        Đã dạy: <strong className="text-slate-700">{cls._count?.sessions || 0} buổi</strong>
                      </span>
                      <Link
                        to={`/tutor/classes/${cls.id}`}
                        className="font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 hover:underline"
                      >
                        Chi tiết lớp <ChevronRight size={13} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SECTION 3: LỐI TẮT 4 MODULE NGHIỆP VỤ LỚN */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Truy Cập Nhanh 4 Phân Khu Nghiệp Vụ
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Module 1 */}
            <Link
              to="/tutor/profile"
              className="p-5 bg-white hover:bg-indigo-50/40 border border-slate-200/80 hover:border-indigo-200 rounded-2xl shadow-xs transition-all group flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors flex items-center justify-center font-bold">
                  <UserCheck size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">1. Hồ sơ năng lực & KYC</h4>
                  <span className="text-[11px] text-slate-400 block mt-0.5">CCCD, môn dạy, lịch rảnh</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-indigo-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Xem hồ sơ &rarr;
              </span>
            </Link>

            {/* Module 2 */}
            <Link
              to="/tutor/jobs"
              className="p-5 bg-white hover:bg-indigo-50/40 border border-slate-200/80 hover:border-indigo-200 rounded-2xl shadow-xs transition-all group flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors flex items-center justify-center font-bold">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">2. Nhận lớp & Dạy thử</h4>
                  <span className="text-[11px] text-slate-400 block mt-0.5">Sàn việc, cọc VietQR</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-amber-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Vào sàn việc &rarr;
              </span>
            </Link>

            {/* Module 3 */}
            <Link
              to="/tutor/attendance"
              className="p-5 bg-white hover:bg-indigo-50/40 border border-slate-200/80 hover:border-indigo-200 rounded-2xl shadow-xs transition-all group flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors flex items-center justify-center font-bold">
                  <Calendar size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">3. Lịch dạy & Điểm danh</h4>
                  <span className="text-[11px] text-slate-400 block mt-0.5">Nhật ký dạy, báo nghỉ</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-teal-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Ghi điểm danh &rarr;
              </span>
            </Link>

            {/* Module 4 */}
            <Link
              to="/tutor/transactions"
              className="p-5 bg-white hover:bg-indigo-50/40 border border-slate-200/80 hover:border-indigo-200 rounded-2xl shadow-xs transition-all group flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors flex items-center justify-center font-bold">
                  <Wallet size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">4. Ví cọc & Thu nhập</h4>
                  <span className="text-[11px] text-slate-400 block mt-0.5">Đối soát hoàn cọc, rút tiền</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-purple-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Xem tài chính &rarr;
              </span>
            </Link>
          </div>
        </div>

        {/* SECTION 4: QUẢN LÝ TÀI KHOẢN NGÂN HÀNG NHẬN LƯƠNG & HOÀN CỌC */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-800">Tài khoản ngân hàng nhận tiền</h3>
              <p className="text-xs text-slate-400">Dùng để giải ngân thù lao giảng dạy và nhận tiền hoàn cọc từ trung tâm</p>
            </div>
            {bankAccounts.length < 3 && (
              <button
                onClick={() => setShowAddBank(!showAddBank)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Plus size={14} />
                <span>{showAddBank ? 'Đóng' : 'Thêm tài khoản'}</span>
              </button>
            )}
          </div>

          {/* Form thêm tài khoản */}
          {showAddBank && (
            <form onSubmit={handleAddBank} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800 block">Liên kết tài khoản ngân hàng mới</span>
              {bankError && <div className="text-xs text-rose-600 font-semibold">{bankError}</div>}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Tên ngân hàng (Vietcombank, MB...)"
                  value={newBank.bankName}
                  onChange={(e) => setNewBank((prev) => ({ ...prev, bankName: e.target.value }))}
                  className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
                <input
                  type="text"
                  placeholder="Số tài khoản"
                  value={newBank.accountNumber}
                  onChange={(e) => setNewBank((prev) => ({ ...prev, accountNumber: e.target.value }))}
                  className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
                <input
                  type="text"
                  placeholder="Tên chủ tài khoản"
                  value={newBank.accountHolder}
                  onChange={(e) => setNewBank((prev) => ({ ...prev, accountHolder: e.target.value }))}
                  className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs uppercase font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddBank(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Lưu Tài Khoản
                </button>
              </div>
            </form>
          )}

          {/* Danh sách thẻ ngân hàng */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {bankAccounts.length === 0 ? (
              <div className="col-span-3 text-center py-6 text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-2xl">
                Chưa liên kết tài khoản ngân hàng nào. Hãy bấm "Thêm tài khoản" ở trên.
              </div>
            ) : (
              bankAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-4 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl shadow-xs relative overflow-hidden flex flex-col justify-between h-36"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-indigo-200 tracking-wider uppercase">{acc.bankName}</span>
                    <button
                      onClick={() => handleDeleteBank(acc.id)}
                      className="text-white/40 hover:text-rose-400 text-xs cursor-pointer transition-colors"
                      title="Xóa tài khoản"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="font-mono text-base font-bold tracking-widest text-white">
                    {acc.accountNumber}
                  </div>

                  <div className="flex justify-between items-end text-[10px] uppercase font-semibold text-slate-300">
                    <span>{acc.accountHolder}</span>
                    {acc.isDefault && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                        Mặc định
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* MODAL: YÊU CẦU RÚT TIỀN THÙ LAO */}
      {withdrawModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl relative overflow-hidden border border-slate-100">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-indigo-50/50 via-white to-purple-50/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <Wallet size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Yêu Cầu Rút Tiền Thù Lao</h3>
                  <p className="text-xs text-slate-400">Rút số dư về tài khoản ngân hàng liên kết</p>
                </div>
              </div>
              <button
                onClick={() => setWithdrawModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleWithdrawSubmit} className="p-6 space-y-4">
              {/* Thẻ số dư ví */}
              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Số dư khả dụng</span>
                  <div className="text-xl font-black text-indigo-700 font-mono mt-0.5">
                    {walletBalance.toLocaleString('vi-VN')} đ
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setWithdrawAmount(walletBalance)}
                  className="px-3 py-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-600 hover:text-white rounded-xl transition-colors cursor-pointer"
                >
                  Rút tất cả
                </button>
              </div>

              {/* Nhập số tiền rút */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Số tiền muốn rút (VNĐ) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={50000}
                  max={walletBalance}
                  step={10000}
                  placeholder="Ví dụ: 300000"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
                <div className="flex gap-2 pt-1">
                  {[100000, 200000, 500000, 1000000].map((quickAmt) => (
                    <button
                      key={quickAmt}
                      type="button"
                      disabled={quickAmt > walletBalance}
                      onClick={() => setWithdrawAmount(quickAmt)}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      {(quickAmt / 1000).toLocaleString()}k
                    </button>
                  ))}
                </div>
              </div>

              {/* Chọn tài khoản ngân hàng */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Tài khoản nhận tiền <span className="text-rose-500">*</span>
                </label>
                {bankAccounts.length === 0 ? (
                  <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle size={15} />
                    <span>Bạn chưa liên kết tài khoản ngân hàng. Hãy thêm thẻ trước khi rút.</span>
                  </div>
                ) : (
                  <select
                    value={selectedBankId}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bankName} - {b.accountNumber} ({b.accountHolder}) {b.isDefault ? '[Mặc định]' : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-[11px] text-emerald-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 size={13} /> Chuyển khoản ngân hàng 24/7
                </div>
                <p>Thù lao được trừ ngay vào số dư ví và trung tâm giải ngân tự động trong vòng 5-15 phút.</p>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setWithdrawModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={withdrawLoading || bankAccounts.length === 0 || walletBalance < 50000}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {withdrawLoading ? 'Đang xử lý...' : 'Xác Nhận Rút Tiền'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageTemplate>
  );
}
