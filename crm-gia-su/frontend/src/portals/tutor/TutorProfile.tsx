import React, { useState, useEffect } from 'react';
import { 
  User, ShieldCheck, Award, Edit3, Calendar, Clock, Plus, Trash2, 
  Upload, CheckCircle2, AlertTriangle, Eye, Send, FileText, Check, X, Sparkles,
  Wallet, CreditCard, Building
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';

export default function TutorProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form chỉnh sửa lý lịch
  const [editingProfile, setEditingProfile] = useState(false);
  const [profForm, setProfForm] = useState({
    fullName: '',
    gender: 'Nam',
    dateOfBirth: '2000-01-01',
    identityNumber: '',
    occupation: '',
    qualification: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Form thêm môn dạy
  const [newSubject, setNewSubject] = useState({ subject: 'Toán', grade: 'Lớp 10' });
  const [addingSubject, setAddingSubject] = useState(false);

  // Form cấu hình lịch rảnh
  const [newSched, setNewSched] = useState({ dayOfWeek: 2, slotStart: '18:00', slotEnd: '20:00' });
  const [savingSchedules, setSavingSchedules] = useState(false);

  // Form thêm tài khoản ngân hàng (UC-TUT-02 / UC-TUT-03)
  const [newBank, setNewBank] = useState({
    bankName: 'Vietcombank',
    accountNumber: '',
    accountHolder: '',
  });
  const [addingBank, setAddingBank] = useState(false);

  // Giấy tờ KYC (CCCD 2 mặt + Bằng cấp)
  const [kycDocs, setKycDocs] = useState({
    idFront: '',
    idBack: '',
    degree: '',
  });
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);
  const [submittingApproval, setSubmittingApproval] = useState(false);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const [profRes, schedRes, bankRes] = await Promise.all([
        api.get('/api/v1/crm/tutor/profile'),
        api.get('/api/v1/crm/tutor/schedules'),
        api.get('/api/v1/crm/tutor/bank-accounts').catch(() => ({ data: [] })),
      ]);

      const pData = profRes.data;
      setProfile(pData);
      setSubjects(pData?.tutorSubjects || []);
      setSchedules(schedRes.data || []);
      setBankAccounts(bankRes.data || []);

      setProfForm({
        fullName: pData?.fullName || '',
        gender: pData?.gender || 'Nam',
        dateOfBirth: pData?.dateOfBirth ? new Date(pData.dateOfBirth).toISOString().split('T')[0] : '2000-01-01',
        identityNumber: pData?.identityNumber || '',
        occupation: pData?.occupation || '',
        qualification: pData?.qualification || '',
      });

      if (pData?.fullName && !newBank.accountHolder) {
        setNewBank(prev => ({ ...prev, accountHolder: pData.fullName.toUpperCase() }));
      }

      if (pData?.certificatesJson) {
        setKycDocs({
          idFront: pData.certificatesJson.idFront || '',
          idBack: pData.certificatesJson.idBack || '',
          degree: pData.certificatesJson.degree || '',
        });
      }
    } catch (err) {
      console.error('Không thể tải thông tin hồ sơ gia sư', err);
      toast.error('Lỗi khi tải thông tin hồ sơ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  // Thêm tài khoản ngân hàng (UC-TUT-02 / UC-TUT-03)
  const handleAddBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBank.accountNumber.trim()) {
      toast.error('Vui lòng nhập số tài khoản ngân hàng');
      return;
    }
    setAddingBank(true);
    try {
      await api.post('/api/v1/crm/tutor/bank-accounts', {
        bankName: newBank.bankName,
        accountNumber: newBank.accountNumber.trim(),
        accountHolder: newBank.accountHolder.trim() || profile?.fullName?.toUpperCase() || 'CHỦ TÀI KHOẢN',
      });
      toast.success('Đã thêm tài khoản ngân hàng nhận tiền hoàn cọc thành công!');
      setNewBank(prev => ({ ...prev, accountNumber: '' }));
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thêm tài khoản ngân hàng thất bại');
    } finally {
      setAddingBank(false);
    }
  };

  // Xóa tài khoản ngân hàng (UC-TUT-04)
  const handleDeleteBank = async (id: string, bankInfo: string) => {
    if (!window.confirm(`Bạn có chắc muốn xóa tài khoản ${bankInfo}?`)) return;
    try {
      await api.delete(`/api/v1/crm/tutor/bank-accounts/${id}`);
      toast.success('Đã xóa tài khoản ngân hàng');
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xóa tài khoản thất bại');
    }
  };

  // 1. Cập nhật thông tin lý lịch
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.post('/api/v1/crm/tutor/profile', profForm);
      toast.success('Đã lưu thông tin lý lịch thành công!');
      setEditingProfile(false);
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật lý lịch thất bại');
    } finally {
      setSavingProfile(false);
    }
  };

  // 2. Tải ảnh giấy tờ KYC (giả lập upload qua reader file hoặc ảnh mẫu)
  const handleUploadImage = (key: 'idFront' | 'idBack' | 'degree', file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      const updatedDocs = { ...kycDocs, [key]: base64 };
      setKycDocs(updatedDocs);

      try {
        await api.post('/api/v1/crm/tutor/profile', {
          certificatesJson: updatedDocs,
        });
        toast.success(`Đã lưu ảnh giấy tờ (${key === 'idFront' ? 'CCCD Mặt trước' : key === 'idBack' ? 'CCCD Mặt sau' : 'Bằng cấp / Thẻ SV'})`);
      } catch (err) {
        toast.error('Lưu ảnh giấy tờ thất bại');
      }
    };
    reader.readAsDataURL(file);
  };

  // 3. Thêm môn dạy
  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.subject || !newSubject.grade) {
      toast.error('Vui lòng chọn môn học và khối lớp');
      return;
    }
    setAddingSubject(true);
    try {
      await api.post('/api/v1/crm/tutor/subjects', newSubject);
      toast.success(`Đã thêm môn: ${newSubject.subject} - ${newSubject.grade}`);
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thêm môn dạy thất bại');
    } finally {
      setAddingSubject(false);
    }
  };

  // 4. Xóa môn dạy
  const handleDeleteSubject = async (subjectId: string, name: string) => {
    if (!window.confirm(`Bạn có chắc muốn xóa môn ${name}?`)) return;
    try {
      await api.delete(`/api/v1/crm/tutor/subjects/${subjectId}`);
      toast.success(`Đã xóa môn ${name}`);
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xóa môn dạy thất bại');
    }
  };

  // 5. Thêm & Lưu Lịch rảnh
  const handleAddSchedSlot = () => {
    const exists = schedules.some(
      (s) =>
        s.dayOfWeek === Number(newSched.dayOfWeek) &&
        s.slotStart === newSched.slotStart &&
        s.slotEnd === newSched.slotEnd
    );
    if (exists) {
      toast.error('Khung giờ này đã tồn tại trong lịch đề xuất!');
      return;
    }
    setSchedules((prev) =>
      [
        ...prev,
        {
          dayOfWeek: Number(newSched.dayOfWeek),
          slotStart: newSched.slotStart,
          slotEnd: newSched.slotEnd,
        },
      ].sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.slotStart.localeCompare(b.slotStart))
    );
  };

  const handleRemoveSchedSlot = (index: number) => {
    setSchedules((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveSchedules = async () => {
    setSavingSchedules(true);
    try {
      const res = await api.post('/api/v1/crm/tutor/schedules', { schedules });
      setSchedules(res.data);
      toast.success('Đã lưu cấu hình lịch rảnh giảng dạy thành công!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lưu lịch rảnh thất bại');
    } finally {
      setSavingSchedules(false);
    }
  };

  // 6. Gửi hồ sơ để Admin duyệt
  const handleRequestApproval = async () => {
    if (!kycDocs.idFront || !kycDocs.idBack) {
      toast.error('Vui lòng tải lên tối thiểu 2 mặt CCCD để gửi thẩm định hồ sơ');
      return;
    }
    if (subjects.length === 0) {
      toast.error('Vui lòng đăng ký ít nhất 1 môn dạy trước khi gửi thẩm định');
      return;
    }
    setSubmittingApproval(true);
    try {
      await api.post('/api/v1/crm/tutor/request-approval');
      toast.success('Đã gửi yêu cầu thẩm định hồ sơ đến Ban quản trị trung tâm!');
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi yêu cầu duyệt thất bại');
    } finally {
      setSubmittingApproval(false);
    }
  };

  const getDayName = (day: number) => {
    if (day === 8) return 'Chủ Nhật';
    return `Thứ ${day}`;
  };

  const isApproved = profile?.approvalStatus === 'APPROVED' || profile?.status === 'ACTIVE';
  const isPending = profile?.approvalStatus === 'PENDING_REVIEW';
  const needUpdate = profile?.approvalStatus === 'NEED_UPDATE' || profile?.approvalStatus === 'REJECTED';

  return (
    <PageTemplate
      title="Hồ sơ Năng lực & Xác thực KYC"
      subtitle="Quản lý lý lịch cá nhân, minh chứng bằng cấp/CCCD, danh mục môn dạy, tài khoản ngân hàng và lịch rảnh trong tuần"
      badge="Hồ sơ & KYC"
    >
      <div className="space-y-6 text-left font-sans text-slate-700">
        
        {/* BANNER 1: TRẠNG THÁI KIỂM DUYỆT KYC */}
        <div className={`p-5 rounded-2xl border transition-all ${
          isApproved 
            ? 'bg-gradient-to-r from-emerald-500/10 via-teal-50 to-white border-emerald-200' 
            : isPending
            ? 'bg-gradient-to-r from-amber-500/10 via-orange-50 to-white border-amber-200'
            : 'bg-gradient-to-r from-rose-500/10 via-rose-50 to-white border-rose-200'
        }`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isApproved 
                  ? 'bg-emerald-600 text-white shadow-xs' 
                  : isPending
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-rose-500 text-white shadow-xs'
              }`}>
                {isApproved ? <ShieldCheck size={24} /> : isPending ? <Clock size={24} /> : <AlertTriangle size={24} />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-800">
                    Trạng thái thẩm định: {isApproved ? 'ĐÃ DUYỆT (ACTIVE)' : isPending ? 'ĐANG CHỜ DUYỆT (PENDING)' : 'CẦN BỔ SUNG GIẤY TỜ'}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    isApproved 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : isPending 
                      ? 'bg-amber-100 text-amber-800' 
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {profile?.approvalStatus || 'PENDING_REVIEW'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {isApproved 
                    ? 'Hồ sơ đã được trung tâm xác minh. Bạn đủ điều kiện nộp cọc và nhận lớp ngay trên Sàn nhận việc.' 
                    : isPending
                    ? 'Hồ sơ đang được nhân viên học vụ thẩm định trong vòng 2-4 giờ làm việc.'
                    : 'Hồ sơ của bạn chưa đạt yêu cầu hoặc cần cập nhật thêm ảnh rõ nét để được kích hoạt.'}
                </p>
                {profile?.approvalNotes && (
                  <div className="mt-2 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-medium">
                    📌 Lời nhắn từ Admin: {profile.approvalNotes}
                  </div>
                )}
              </div>
            </div>

            {!isApproved && (
              <button
                onClick={handleRequestApproval}
                disabled={submittingApproval}
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-all flex items-center gap-2 shrink-0 disabled:opacity-50"
              >
                <Send size={14} />
                {submittingApproval ? 'Đang gửi...' : 'Gửi Thẩm Định Hồ Sơ'}
              </button>
            )}
          </div>
        </div>

        {/* SECTION 1: THÔNG TIN LÝ LỊCH CÁ NHÂN */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <User size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Thông tin lý lịch & Chuyên môn</h3>
                <p className="text-xs text-slate-400">Thông tin cơ bản hiển thị cho phụ huynh khi được đề xuất dạy</p>
              </div>
            </div>
            <button
              onClick={() => setEditingProfile(!editingProfile)}
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Edit3 size={14} />
              <span>{editingProfile ? 'Đóng form' : 'Chỉnh sửa lý lịch'}</span>
            </button>
          </div>

          {!editingProfile ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-slate-50/80 border border-slate-200/60 rounded-xl space-y-1">
                <span className="text-slate-400 font-semibold text-[11px] uppercase">Họ và tên</span>
                <div className="font-bold text-slate-800 text-sm">{profile?.fullName || 'Chưa cập nhật'}</div>
                <div className="text-slate-500 text-[11px] pt-1">Giới tính: {profile?.gender || 'Chưa rõ'}</div>
              </div>

              <div className="p-4 bg-slate-50/80 border border-slate-200/60 rounded-xl space-y-1">
                <span className="text-slate-400 font-semibold text-[11px] uppercase">Số CCCD / CMND</span>
                <div className="font-bold text-slate-800 font-mono text-sm">{profile?.identityNumber || 'Chưa cập nhật'}</div>
                <div className="text-slate-500 text-[11px] pt-1">
                  Ngày sinh: {profile?.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString('vi-VN') : 'Chưa rõ'}
                </div>
              </div>

              <div className="p-4 bg-slate-50/80 border border-slate-200/60 rounded-xl space-y-1">
                <span className="text-slate-400 font-semibold text-[11px] uppercase">Học vị & Nghề nghiệp</span>
                <div className="font-bold text-indigo-700 text-sm">{profile?.qualification || 'Chưa rõ'}</div>
                <div className="text-slate-500 text-[11px] pt-1">{profile?.occupation || 'Sinh viên / Giáo viên'}</div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-4 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Họ và Tên</label>
                  <input
                    type="text"
                    required
                    value={profForm.fullName}
                    onChange={(e) => setProfForm((prev) => ({ ...prev, fullName: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Số CCCD / CMND</label>
                  <input
                    type="text"
                    required
                    value={profForm.identityNumber}
                    onChange={(e) => setProfForm((prev) => ({ ...prev, identityNumber: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Giới tính</label>
                  <select
                    value={profForm.gender}
                    onChange={(e) => setProfForm((prev) => ({ ...prev, gender: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày sinh</label>
                  <input
                    type="date"
                    required
                    value={profForm.dateOfBirth}
                    onChange={(e) => setProfForm((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Học vị / Trình độ</label>
                  <input
                    type="text"
                    required
                    placeholder="Cử nhân Sư phạm, Sinh viên năm 3 ĐH Bách Khoa..."
                    value={profForm.qualification}
                    onChange={(e) => setProfForm((prev) => ({ ...prev, qualification: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Nghề nghiệp hiện tại</label>
                  <input
                    type="text"
                    required
                    placeholder="Sinh viên, Giáo viên tự do, Kỹ sư..."
                    value={profForm.occupation}
                    onChange={(e) => setProfForm((prev) => ({ ...prev, occupation: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
                >
                  {savingProfile ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* SECTION 2: MINH CHỨNG GIẤY TỜ KYC (CCCD 2 MẶT & BẰNG CẤP) */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Xác thực danh tính & Bằng cấp (KYC)</h3>
              <p className="text-xs text-slate-400">Hình ảnh minh chứng để trung tâm phê duyệt hồ sơ và đảm bảo an toàn cho phụ huynh</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            {/* Ảnh CCCD Mặt Trước */}
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col justify-between space-y-3">
              <div>
                <span className="text-xs font-bold text-slate-800 block">1. Mặt trước CCCD / CMND</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">Chụp rõ số CCCD, họ tên và ảnh chân dung</span>
              </div>

              {kycDocs.idFront ? (
                <div className="relative group rounded-xl overflow-hidden border border-slate-200 bg-white h-36 flex items-center justify-center">
                  <img src={kycDocs.idFront} alt="CCCD Mặt trước" className="max-h-full object-contain" />
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => setPreviewImage({ url: kycDocs.idFront, title: 'CCCD Mặt trước' })}
                      className="p-2 bg-white rounded-lg text-slate-800 hover:bg-slate-100 cursor-pointer shadow-xs"
                      title="Xem ảnh phóng to"
                    >
                      <Eye size={15} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-36 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 bg-white p-3">
                  <Upload size={24} className="mb-1 text-slate-300" />
                  <span className="text-[11px] font-semibold">Chưa tải ảnh mặt trước</span>
                </div>
              )}

              <label className="w-full py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-center text-xs font-semibold text-slate-700 cursor-pointer transition-colors block">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleUploadImage('idFront', e.target.files[0])}
                />
                {kycDocs.idFront ? 'Thay đổi ảnh' : 'Tải ảnh lên'}
              </label>
            </div>

            {/* Ảnh CCCD Mặt Sau */}
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col justify-between space-y-3">
              <div>
                <span className="text-xs font-bold text-slate-800 block">2. Mặt sau CCCD / CMND</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">Chụp rõ đặc điểm nhận dạng và ngày cấp</span>
              </div>

              {kycDocs.idBack ? (
                <div className="relative group rounded-xl overflow-hidden border border-slate-200 bg-white h-36 flex items-center justify-center">
                  <img src={kycDocs.idBack} alt="CCCD Mặt sau" className="max-h-full object-contain" />
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => setPreviewImage({ url: kycDocs.idBack, title: 'CCCD Mặt sau' })}
                      className="p-2 bg-white rounded-lg text-slate-800 hover:bg-slate-100 cursor-pointer shadow-xs"
                      title="Xem ảnh phóng to"
                    >
                      <Eye size={15} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-36 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 bg-white p-3">
                  <Upload size={24} className="mb-1 text-slate-300" />
                  <span className="text-[11px] font-semibold">Chưa tải ảnh mặt sau</span>
                </div>
              )}

              <label className="w-full py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-center text-xs font-semibold text-slate-700 cursor-pointer transition-colors block">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleUploadImage('idBack', e.target.files[0])}
                />
                {kycDocs.idBack ? 'Thay đổi ảnh' : 'Tải ảnh lên'}
              </label>
            </div>

            {/* Thẻ sinh viên hoặc Bằng tốt nghiệp */}
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col justify-between space-y-3">
              <div>
                <span className="text-xs font-bold text-slate-800 block">3. Thẻ sinh viên / Bằng tốt nghiệp</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">Minh chứng trình độ chuyên môn giảng dạy</span>
              </div>

              {kycDocs.degree ? (
                <div className="relative group rounded-xl overflow-hidden border border-slate-200 bg-white h-36 flex items-center justify-center">
                  <img src={kycDocs.degree} alt="Bằng cấp / Thẻ SV" className="max-h-full object-contain" />
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => setPreviewImage({ url: kycDocs.degree, title: 'Bằng cấp / Thẻ Sinh viên' })}
                      className="p-2 bg-white rounded-lg text-slate-800 hover:bg-slate-100 cursor-pointer shadow-xs"
                      title="Xem ảnh phóng to"
                    >
                      <Eye size={15} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-36 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 bg-white p-3">
                  <Upload size={24} className="mb-1 text-slate-300" />
                  <span className="text-[11px] font-semibold">Chưa tải bằng cấp</span>
                </div>
              )}

              <label className="w-full py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-center text-xs font-semibold text-slate-700 cursor-pointer transition-colors block">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleUploadImage('degree', e.target.files[0])}
                />
                {kycDocs.degree ? 'Thay đổi ảnh' : 'Tải ảnh lên'}
              </label>
            </div>
          </div>
        </div>

        {/* SECTION 3: ĐĂNG KÝ MÔN DẠY & KHỐI LỚP (TUTOR SUBJECTS) */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Award size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Đăng ký Môn dạy & Khối lớp đảm nhiệm</h3>
                <p className="text-xs text-slate-400">Hệ thống Smart Matching sẽ tự động ghép lớp phù hợp theo danh sách môn này</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddSubject} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col sm:flex-row items-end gap-3">
            <div className="flex-1 w-full">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Môn học</label>
              <select
                value={newSubject.subject}
                onChange={(e) => setNewSubject((prev) => ({ ...prev, subject: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              >
                {['Toán', 'Vật lý', 'Hóa học', 'Sinh học', 'Ngữ văn', 'Tiếng Anh', 'Lịch sử', 'Địa lý', 'Tin học', 'Tiểu học toàn diện'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="flex-1 w-full">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Khối lớp</label>
              <select
                value={newSubject.grade}
                onChange={(e) => setNewSubject((prev) => ({ ...prev, grade: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              >
                {['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5', 'Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9', 'Lớp 10', 'Lớp 11', 'Lớp 12', 'Luyện thi ĐH'].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={addingSubject}
              className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
            >
              <Plus size={15} />
              <span>{addingSubject ? 'Đang thêm...' : 'Thêm môn dạy'}</span>
            </button>
          </form>

          {/* Danh sách môn dạy */}
          <div className="pt-2">
            {subjects.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-2xl">
                Bạn chưa đăng ký môn dạy nào. Vui lòng thêm môn học ở trên.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {subjects.map((sub) => (
                  <div
                    key={sub.id}
                    className="pl-3.5 pr-2 py-1.5 bg-indigo-50/80 border border-indigo-100 rounded-xl flex items-center gap-2 text-xs font-semibold text-indigo-900"
                  >
                    <span>{sub.subject} ({sub.grade})</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubject(sub.id, `${sub.subject} ${sub.grade}`)}
                      className="w-5 h-5 rounded-md hover:bg-indigo-200/60 text-indigo-500 hover:text-rose-600 flex items-center justify-center cursor-pointer transition-colors"
                      title="Xóa môn"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* SECTION 4: CẤU HÌNH LỊCH RẢNH TRONG TUẦN */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              <Calendar size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Đăng ký Lịch rảnh trong tuần</h3>
              <p className="text-xs text-slate-400">Các khung giờ bạn có thể nhận ca dạy để phụ huynh chọn khi hẹn dạy thử</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end p-4 bg-slate-50 border border-slate-200/80 rounded-2xl">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày trong tuần</label>
              <select
                value={newSched.dayOfWeek}
                onChange={(e) => setNewSched((prev) => ({ ...prev, dayOfWeek: Number(e.target.value) }))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              >
                <option value={2}>Thứ 2</option>
                <option value={3}>Thứ 3</option>
                <option value={4}>Thứ 4</option>
                <option value={5}>Thứ 5</option>
                <option value={6}>Thứ 6</option>
                <option value={7}>Thứ 7</option>
                <option value={8}>Chủ Nhật</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Giờ bắt đầu</label>
              <input
                type="time"
                step="1800"
                value={newSched.slotStart}
                onChange={(e) => setNewSched((prev) => ({ ...prev, slotStart: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Giờ kết thúc</label>
              <input
                type="time"
                step="1800"
                value={newSched.slotEnd}
                onChange={(e) => setNewSched((prev) => ({ ...prev, slotEnd: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            <button
              type="button"
              onClick={handleAddSchedSlot}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl cursor-pointer transition-all shadow-xs flex items-center justify-center gap-1.5"
            >
              <Plus size={15} />
              <span>Thêm ca rảnh</span>
            </button>
          </div>

          {schedules.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-2xl">
              Chưa có khung giờ rảnh nào được thiết lập.
            </div>
          ) : (
            <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
              {schedules.map((s, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl flex justify-between items-center"
                >
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 font-bold rounded-lg text-xs">
                      {getDayName(s.dayOfWeek)}
                    </span>
                    <span className="text-xs text-slate-700 font-semibold font-mono">
                      {s.slotStart} - {s.slotEnd}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemoveSchedSlot(idx)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    Xoá
                  </button>
                </div>
              ))}
            </div>
          )}

          {schedules.length > 0 && (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleSaveSchedules}
                disabled={savingSchedules}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-all flex items-center gap-2"
              >
                <Check size={15} />
                <span>{savingSchedules ? 'Đang lưu...' : 'Lưu Danh Sách Lịch Rảnh'}</span>
              </button>
            </div>
          )}
        </div>

        {/* SECTION 5: TÀI KHOẢN NGÂN HÀNG NHẬN HOÀN CỌC (UC-TUT-01..03) */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <CreditCard size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-800">Tài Khoản Ngân Hàng Nhận Hoàn Cọc & Thu Nhập</h3>
                </div>
                <p className="text-xs text-slate-400">Trung tâm sẽ hoàn trả tiền cọc hoặc thanh toán lương dạy vào số tài khoản này</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddBank} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Ngân hàng</label>
              <select
                value={newBank.bankName}
                onChange={(e) => setNewBank(prev => ({ ...prev, bankName: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              >
                {['Vietcombank', 'Techcombank', 'MB Bank', 'ACB', 'BIDV', 'VietinBank', 'VPBank', 'TPBank', 'Sacombank'].map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Số tài khoản *</label>
              <input
                type="text"
                required
                placeholder="1903..."
                value={newBank.accountNumber}
                onChange={(e) => setNewBank(prev => ({ ...prev, accountNumber: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tên chủ tài khoản</label>
              <input
                type="text"
                placeholder="NGUYEN VAN A"
                value={newBank.accountHolder}
                onChange={(e) => setNewBank(prev => ({ ...prev, accountHolder: e.target.value.toUpperCase() }))}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 uppercase"
              />
            </div>

            <button
              type="submit"
              disabled={addingBank}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-colors flex items-center justify-center gap-1.5"
            >
              <Plus size={14} />
              <span>{addingBank ? 'Đang thêm...' : 'Lưu Tài Khoản'}</span>
            </button>
          </form>

          {/* Danh sách STK */}
          <div className="pt-2">
            {bankAccounts.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-2xl">
                Chưa có tài khoản ngân hàng nào. Vui lòng thêm số tài khoản để nhận tiền hoàn cọc.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {bankAccounts.map((b) => (
                  <div key={b.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-800 text-xs">{b.bankName}</div>
                      <div className="font-mono text-sm font-bold text-indigo-600">{b.accountNumber}</div>
                      <div className="text-[11px] text-slate-500 uppercase">{b.accountHolder}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteBank(b.id, `${b.bankName} - ${b.accountNumber}`)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                      title="Xóa tài khoản"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* MODAL: XEM PHÓNG TO ẢNH MINH CHỨNG */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-5 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-800">{previewImage.title}</h4>
              <button
                onClick={() => setPreviewImage(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto flex items-center justify-center bg-slate-50 p-2 rounded-xl">
              <img src={previewImage.url} alt={previewImage.title} className="max-w-full max-h-[60vh] object-contain rounded-lg" />
            </div>
          </div>
        </div>
      )}
    </PageTemplate>
  );
}
