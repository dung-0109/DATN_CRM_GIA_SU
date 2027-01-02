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
import { formatDateTime, toLocalDateKey, addDaysToDateKey } from '../../utils/date';

export default function TutorPortal() {
  const [classes, setClasses] = useState<any[]>([]);
  const [assignedRequests, setAssignedRequests] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [profileInfo, setProfileInfo] = useState<any>(null);
  const [pendingStudentLeaves, setPendingStudentLeaves] = useState<any[]>([]);
  const [pendingRefundConfirm, setPendingRefundConfirm] = useState<any[]>([]);
  const [heldDepositTotal, setHeldDepositTotal] = useState<number>(0);
  const [upcomingSessions, setUpcomingSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Bank Form State
  const [newBank, setNewBank] = useState({ bankName: '', accountNumber: '', accountHolder: '' });
  const [bankError, setBankError] = useState('');
  const [showAddBank, setShowAddBank] = useState(false);
  const [addingBank, setAddingBank] = useState(false);
  const [deletingBankId, setDeletingBankId] = useState<string | null>(null);

  const fetchTutorData = async () => {
    setLoading(true);
    try {
      const [clsRes, assignedRes, bankRes, profRes, leavesRes, depRes, slipRes] = await Promise.allSettled([
        api.get('/api/v1/crm/tutor/classes'),
        api.get('/api/v1/tutor-requests/assigned'),
        api.get('/api/v1/crm/tutor/bank-accounts'),
        api.get('/api/v1/crm/tutor/profile'),
        api.get('/api/v1/leaves'),
        api.get('/api/v1/finance/tutor-deposits'),
        api.get('/api/v1/finance/refund-slips/my'),
      ]);

      const loadedClasses = clsRes.status === 'fulfilled' ? clsRes.value.data || [] : [];
      setClasses(loadedClasses);
      setAssignedRequests(assignedRes.status === 'fulfilled' && Array.isArray(assignedRes.value.data) ? assignedRes.value.data : []);
      const teachingList = loadedClasses.filter((c: any) => c.status === 'TEACHING');
      if (teachingList.length > 0) {
        const sessRes = await Promise.allSettled(teachingList.map((c: any) => api.get(`/api/v1/sessions?classId=${c.id}`)));
        const todayKey = toLocalDateKey(new Date());
        const tmrKey = addDaysToDateKey(todayKey, 1);
        const near: any[] = [];
        sessRes.forEach((r, idx) => {
          if (r.status === 'fulfilled' && Array.isArray(r.value.data)) {
            r.value.data.forEach((s: any) => {
              const raw = s.scheduledTime || s.sessionDate;
              if (!raw) return;
              const k = toLocalDateKey(raw);
              if ((k === todayKey || k === tmrKey) && s.status === 'SCHEDULED') {
                near.push({ ...s, classObj: teachingList[idx], dateKey: k, todayKey });
              }
            });
          }
        });
        near.sort((a, b) => new Date(a.scheduledTime || a.sessionDate).getTime() - new Date(b.scheduledTime || b.sessionDate).getTime());
        setUpcomingSessions(near);
      } else {
        setUpcomingSessions([]);
      }
      const banks = bankRes.status === 'fulfilled' ? bankRes.value.data || [] : [];
      setBankAccounts(banks);
      setProfileInfo(profRes.status === 'fulfilled' ? profRes.value.data : null);

      if (leavesRes.status === 'fulfilled' && leavesRes.value.data) {
        const sLeaves = leavesRes.value.data.studentLeaves || [];
        setPendingStudentLeaves(sLeaves.filter((l: any) => l.status === 'PENDING'));
      }
      if (depRes.status === 'fulfilled' && Array.isArray(depRes.value.data)) {
        const held = depRes.value.data
          .filter((d: any) => (d.depositStatus || d.status) === 'HELD')
          .reduce((sum: number, d: any) => sum + Number(d.depositAmount ?? d.amount ?? 0), 0);
        setHeldDepositTotal(held);
      }
      if (slipRes.status === 'fulfilled' && Array.isArray(slipRes.value.data)) {
        setPendingRefundConfirm(slipRes.value.data.filter((s: any) => s.status === 'TRANSFERRED'));
      }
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

  const handleAddBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (addingBank) return;
    const bankName = newBank.bankName.trim();
    const accountNumber = newBank.accountNumber.replace(/\s+/g, '').trim();
    const accountHolder = newBank.accountHolder.trim().toUpperCase();
    if (!bankName || !accountNumber || !accountHolder) {
      setBankError('Vui lòng điền đầy đủ thông tin tài khoản.');
      return;
    }
    if (!/^\d{6,20}$/.test(accountNumber)) {
      setBankError('Số tài khoản chỉ gồm chữ số (6–20 ký tự).');
      return;
    }
    setAddingBank(true);
    try {
      setBankError('');
      await api.post('/api/v1/crm/tutor/bank-accounts', { bankName, accountNumber, accountHolder });
      setNewBank({ bankName: '', accountNumber: '', accountHolder: '' });
      setShowAddBank(false);
      const bankRes = await api.get('/api/v1/crm/tutor/bank-accounts');
      setBankAccounts(bankRes.data);
      toast.success('Đã liên kết tài khoản ngân hàng thành công!');
    } catch (err: any) {
      setBankError(err.response?.data?.message || err.message || 'Thất bại');
    } finally {
      setAddingBank(false);
    }
  };

  const handleDeleteBank = async (id: string) => {
    if (deletingBankId) return;
    if (!confirm('Bạn có chắc muốn huỷ liên kết tài khoản ngân hàng này?')) return;
    setDeletingBankId(id);
    try {
      await api.delete(`/api/v1/crm/tutor/bank-accounts/${id}`);
      const bankRes = await api.get('/api/v1/crm/tutor/bank-accounts');
      setBankAccounts(bankRes.data);
      toast.success('Đã huỷ liên kết tài khoản ngân hàng!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thất bại');
    } finally {
      setDeletingBankId(null);
    }
  };

  // Metrics (gộp cả lớp chính thức + yêu cầu đang chờ nộp cọc / dạy thử từ /tutor-requests/assigned)
  const activeTeachingCount = classes.filter((c) => c.status === 'TEACHING').length;
  const pendingDepositReqs = assignedRequests.filter(
    (r) => r.status === 'CONSULTING' && Boolean(r.clientApprovedAt) && !r.depositPaid && !r.depositReceiptUrl,
  );
  const trialingReqs = assignedRequests.filter(
    (r) => r.status === 'CONSULTING' && Boolean(r.depositPaid),
  );
  const pendingDepositCount = classes.filter((c) => c.status === 'DEPOSIT').length + pendingDepositReqs.length;
  const trialClassesCount = classes.filter((c) => c.status === 'TRIAL').length + trialingReqs.length;
  const karmaScore = Number(profileInfo?.karmaScore ?? 100);
  const karmaMeta =
    karmaScore >= 110
      ? { label: 'Gia sư Uy tín', text: 'text-emerald-600', bg: 'bg-emerald-50 text-emerald-600' }
      : karmaScore >= 60
      ? { label: 'Bình thường', text: 'text-indigo-600', bg: 'bg-indigo-50 text-indigo-600' }
      : karmaScore >= 40
      ? { label: 'Cảnh báo uy tín', text: 'text-amber-600', bg: 'bg-amber-50 text-amber-600' }
      : { label: 'Tạm khóa nhận lớp', text: 'text-rose-600', bg: 'bg-rose-50 text-rose-600' };
  const isApproved = profileInfo?.approvalStatus === 'APPROVED' || profileInfo?.status === 'ACTIVE';
  const actionCount =
    pendingDepositCount +
    trialClassesCount +
    pendingStudentLeaves.length +
    pendingRefundConfirm.length +
    (!isApproved ? 1 : 0);

  return (
    <PageTemplate
      title="Tổng Quan Giảng Dạy"
      subtitle="Bảng điều hành trung tâm dành cho Gia sư & Giáo viên"
      badge="Gia Sư"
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
              Chào mừng bạn quay lại hệ thống. Bạn đang đảm nhiệm <strong className="text-white font-bold">{activeTeachingCount} lớp học</strong> và có <strong className="text-white font-bold">{actionCount} việc cần xử lý</strong>.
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
                <CheckCircle2 size={12} /> Thanh toán trực tiếp cuối tháng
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
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Điểm Tín Nhiệm Karma</span>
              <div className={`text-2xl font-black mt-1 flex items-baseline gap-1 ${karmaMeta.text}`}>
                {karmaScore} <span className="text-xs text-slate-400 font-normal">/ 150</span>
              </div>
              <span className={`text-[11px] font-semibold flex items-center gap-1 mt-0.5 ${karmaMeta.text}`}>
                <Award size={12} /> {karmaMeta.label}
              </span>
            </div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold ${karmaMeta.bg}`}>
              <Award size={22} />
            </div>
          </div>

          {/* Card 4: Tiền Cọc Đang Giữ Tại Trung Tâm */}
          <div className="p-5 bg-gradient-to-br from-indigo-50 via-white to-purple-50 rounded-2xl border border-indigo-100 shadow-xs flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700/70 block">Cọc Đang Giữ Tại TT</span>
                <div className="text-xl font-black text-indigo-700 font-mono mt-1">
                  {heldDepositTotal.toLocaleString('vi-VN')} đ
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
                <ShieldCheck size={18} />
              </div>
            </div>
            <Link
              to="/tutor/transactions"
              className="mt-3 w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <ArrowUpRight size={14} /> Quản lý Cọc & Hoàn cọc
            </Link>
          </div>
        </div>

        {/* SECTION 1: VIỆC CẦN XỬ LÝ NGAY (ACTION CENTER) */}
        {actionCount > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <AlertCircle size={14} className="text-amber-500" /> Việc cần xử lý ngay ({actionCount})
            </h3>

            {/* Thông báo đơn học sinh xin nghỉ chờ gia sư duyệt lịch bù */}
            {pendingStudentLeaves.map((leave: any) => (
              <div
                key={leave.id}
                className="p-4 bg-gradient-to-r from-sky-50 via-white to-sky-50/30 border border-sky-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-sky-900">
                      Học sinh {leave.student?.fullName || ''} xin báo nghỉ & đề xuất học bù
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Lý do: <em>"{leave.reason}"</em> • Vui lòng kiểm tra và xác nhận lịch dạy bù với phụ huynh.
                    </p>
                  </div>
                </div>
                <Link
                  to="/tutor/leaves"
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0 text-center"
                >
                  Duyệt lịch bù &rarr;
                </Link>
              </div>
            ))}

            {/* Thông báo phiếu hoàn cọc đã chuyển khoản chờ gia sư xác nhận */}
            {pendingRefundConfirm.map((slip: any) => (
              <div
                key={slip.id}
                className="p-4 bg-gradient-to-r from-emerald-50 via-white to-emerald-50/30 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-emerald-900">
                      Trung tâm đã chuyển khoản hoàn cọc {Number(slip.amount || 0).toLocaleString('vi-VN')} đ
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Mã GD: <strong>{slip.transferTxCode || slip.transferRefCode || 'Đã chuyển'}</strong> • Hãy kiểm tra tài khoản ngân hàng và bấm xác nhận đã nhận tiền.
                    </p>
                  </div>
                </div>
                <Link
                  to="/tutor/refund-slips"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0 text-center"
                >
                  Xác nhận nhận tiền &rarr;
                </Link>
              </div>
            ))}

            {/* Yêu cầu phụ huynh đã duyệt chờ gia sư nộp cọc nhận lớp */}
            {pendingDepositReqs.map((r: any) => (
              <div
                key={`dep-req-${r.id}`}
                className="p-4 bg-gradient-to-r from-amber-50 via-white to-amber-50/30 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-amber-900">
                      Lớp {r.subject || 'Môn học'} ({r.student?.grade || r.grade || ''}) — Phụ huynh đã duyệt hồ sơ của bạn!
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Học sinh: <strong className="text-slate-700">{r.student?.fullName || 'Chưa rõ'}</strong> • Vui lòng nộp cọc nhận lớp để mở khóa SĐT & Địa chỉ phụ huynh.
                    </p>
                  </div>
                </div>
                <Link
                  to={`/tutor/trials?detailId=${r.id}`}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0 text-center"
                >
                  Nộp cọc nhận lớp &rarr;
                </Link>
              </div>
            ))}

            {/* Yêu cầu đang dạy thử / chờ chốt lớp chính thức */}
            {trialingReqs.map((r: any) => {
              const needsOfficialConfirm = r.clientTrialPassed === true && r.tutorOfficialAccepted === null;
              return (
                <div
                  key={`trial-req-${r.id}`}
                  className="p-4 bg-gradient-to-r from-indigo-50 via-white to-indigo-50/30 border border-indigo-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Clock size={18} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-indigo-900">
                        Lớp {r.subject || 'Môn học'} ({r.student?.grade || r.grade || ''}) —{' '}
                        {needsOfficialConfirm
                          ? 'Phụ huynh đánh giá ĐẠT, chờ bạn chốt lớp chính thức'
                          : r.trialCompleted
                            ? 'Đã hoàn thành buổi dạy thử (chờ phụ huynh đánh giá)'
                            : r.trialScheduleTutor === 'Đồng ý'
                              ? 'Đang triển khai dạy thử theo lịch đã chốt'
                              : 'Cần xác nhận lịch dạy thử với phụ huynh'}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Học sinh: <strong className="text-slate-700">{r.student?.fullName || 'Chưa rõ'}</strong>
                        {r.trialScheduleClient ? ` • Lịch thử: ${r.trialScheduleClient}` : ''}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/tutor/trials?detailId=${r.id}`}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0 text-center"
                  >
                    {needsOfficialConfirm ? 'Chốt lớp chính thức →' : 'Theo dõi dạy thử →'}
                  </Link>
                </div>
              );
            })}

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

        {/* SECTION 1.5: LỊCH DẠY HÔM NAY & NGÀY MAI */}
        {upcomingSessions.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xs border border-indigo-200/80 overflow-hidden">
            <div className="px-5 py-3.5 bg-indigo-50/60 border-b border-indigo-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-indigo-600" />
                <h3 className="text-sm font-bold text-indigo-950">Lịch dạy hôm nay & ngày mai ({upcomingSessions.length} ca)</h3>
              </div>
              <Link to="/tutor/attendance" className="text-xs font-bold text-indigo-600 hover:underline">
                Vào điểm danh &rarr;
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {upcomingSessions.slice(0, 4).map((s) => (
                <div key={s.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      <span className={`px-2 py-0.5 rounded text-[10px] mr-2 ${s.dateKey === s.todayKey ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`}>
                        {s.dateKey === s.todayKey ? 'Hôm nay' : 'Ngày mai'}
                      </span>
                      {s.classObj?.tutorRequest?.subject || 'Môn học'} — HS: {s.classObj?.student?.fullName}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Phụ huynh: <strong>{s.classObj?.parent?.fullName}</strong> • {formatDateTime(s.scheduledTime || s.sessionDate)}
                    </div>
                  </div>
                  <Link
                    to="/tutor/attendance"
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shrink-0"
                  >
                    Điểm danh
                  </Link>
                </div>
              ))}
            </div>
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
                const isClosed = cls.status === 'CLOSED';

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
                              : isTeaching
                              ? 'bg-emerald-100 text-emerald-800'
                              : isClosed
                              ? 'bg-slate-200 text-slate-600'
                              : 'bg-sky-100 text-sky-700'
                          }`}>
                            {isDeposit ? 'Chờ nộp cọc' : isTrial ? 'Đang dạy thử' : isTeaching ? 'Đang giảng dạy' : isClosed ? 'Đã kết thúc' : cls.status}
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
              to="/tutor/applications"
              className="p-5 bg-white hover:bg-indigo-50/40 border border-slate-200/80 hover:border-indigo-200 rounded-2xl shadow-xs transition-all group flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors flex items-center justify-center font-bold">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">2. Lớp đã ứng tuyển</h4>
                  <span className="text-[11px] text-slate-400 block mt-0.5">Theo dõi đơn, cọc VietQR</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-amber-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Xem tiến trình &rarr;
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
                  disabled={addingBank}
                  onClick={() => setShowAddBank(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={addingBank}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  {addingBank ? 'Đang lưu...' : 'Lưu Tài Khoản'}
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
                      type="button"
                      disabled={deletingBankId === acc.id}
                      onClick={() => handleDeleteBank(acc.id)}
                      className="text-white/40 hover:text-rose-400 disabled:opacity-30 text-xs cursor-pointer transition-colors"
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
    </PageTemplate>
  );
}
