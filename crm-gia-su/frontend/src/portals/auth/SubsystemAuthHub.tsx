import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  Users, GraduationCap, ShieldCheck, Sparkles, Lock, Phone, User, 
  ArrowRight, Loader, Eye, EyeOff, CheckCircle2, Shield, LogOut, 
  RotateCcw, HeartHandshake, BookOpen, Clock, AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validatePhone, validatePassword, sanitizePhone, MAX_PASSWORD_LENGTH } from '../../utils/validation';
import toast from 'react-hot-toast';

export type SubsystemType = 'PARENT' | 'TUTOR' | 'ADMIN';
export type AuthMode = 'login' | 'register';

interface SubsystemAuthHubProps {
  initialSubsystem?: SubsystemType;
  initialMode?: AuthMode;
}

export default function SubsystemAuthHub({ 
  initialSubsystem, 
  initialMode = 'login' 
}: SubsystemAuthHubProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, login, register, logout, logoutAll, selectProfile } = useAuth();

  // Đọc query parameters nếu có
  const searchParams = new URLSearchParams(location.search);
  const portalParam = searchParams.get('portal');
  const roleParam = searchParams.get('role');
  const modeParam = searchParams.get('mode') as AuthMode | null;

  // Xác định phân hệ ban đầu
  const getInitialTab = (): SubsystemType => {
    if (initialSubsystem) return initialSubsystem;
    if (portalParam === 'admin' || roleParam === 'ADMIN') return 'ADMIN';
    if (portalParam === 'tutor' || roleParam === 'TUTOR') return 'TUTOR';
    if (portalParam === 'client' || roleParam === 'PARENT') return 'PARENT';
    return 'PARENT'; // Mặc định là Cổng Phụ Huynh
  };

  const [activeSubsystem, setActiveSubsystem] = useState<SubsystemType>(getInitialTab);
  const [authMode, setAuthMode] = useState<AuthMode>(
    modeParam === 'register' || initialMode === 'register' ? 'register' : 'login'
  );

  // Form states
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  // Cập nhật khi query params thay đổi
  useEffect(() => {
    if (portalParam === 'admin' || roleParam === 'ADMIN') {
      setActiveSubsystem('ADMIN');
      setAuthMode('login'); // Admin không có đăng ký
    } else if (portalParam === 'tutor' || roleParam === 'TUTOR') {
      setActiveSubsystem('TUTOR');
    } else if (portalParam === 'client' || roleParam === 'PARENT') {
      setActiveSubsystem('PARENT');
    }
    if (modeParam === 'register' && activeSubsystem !== 'ADMIN') {
      setAuthMode('register');
    } else if (modeParam === 'login') {
      setAuthMode('login');
    }
  }, [portalParam, roleParam, modeParam]);

  // Nếu chuyển sang ADMIN thì luôn ép mode về 'login'
  const handleSelectSubsystem = (subsystem: SubsystemType) => {
    setActiveSubsystem(subsystem);
    setError(null);
    if (subsystem === 'ADMIN') {
      setAuthMode('login');
    }
  };

  // Validation
  const livePhoneError = phoneTouched && phone.length > 0 ? validatePhone(phone) : null;
  const livePasswordError = passwordTouched && password.length > 0 && authMode === 'register' 
    ? validatePassword(password) 
    : null;

  // Xử lý Đăng Nhập
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const phoneErr = validatePhone(phone);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    if (!password) {
      setError('Vui lòng nhập mật khẩu');
      return;
    }

    setLoading(true);
    try {
      const data = await login(phone, password);
      const userRole = data?.user?.role;

      // Kiểm tra vai trò tài khoản
      if (activeSubsystem === 'ADMIN' && !['ADMIN', 'SALES', 'ACADEMIC', 'ACCOUNTANT'].includes(userRole)) {
        toast.error('Tài khoản này không có quyền truy cập Cổng Quản trị CRM!');
        setError('Tài khoản của bạn là ' + (userRole === 'PARENT' ? 'Phụ huynh' : 'Gia sư') + '. Vui lòng chuyển sang tab tương ứng.');
        setLoading(false);
        return;
      }
      if (activeSubsystem === 'PARENT' && userRole !== 'PARENT') {
        toast.error('Tài khoản này không phải là tài khoản Phụ huynh!');
        setError('Tài khoản này có vai trò ' + userRole + '. Vui lòng chọn đúng Cổng Gia Sư hoặc Quản trị.');
        setLoading(false);
        return;
      }
      if (activeSubsystem === 'TUTOR' && userRole !== 'TUTOR') {
        toast.error('Tài khoản này không phải là tài khoản Gia sư!');
        setError('Tài khoản này có vai trò ' + userRole + '. Vui lòng chọn đúng Cổng Phụ Huynh hoặc Quản trị.');
        setLoading(false);
        return;
      }

      // Auto select primary profile
      const primaryProfile =
        data?.profiles?.find((p: any) => p.type === userRole && !p.subType) ||
        data?.profiles?.find((p: any) => p.type === userRole) ||
        data?.profiles?.[0];

      if (primaryProfile) {
        try {
          await selectProfile(primaryProfile.id, primaryProfile.type);
        } catch (profileErr) {
          console.warn('Auto selectProfile warning:', profileErr);
        }
      }

      toast.success('Đăng nhập thành công!');

      // Chuyển thẳng vào phân hệ làm việc, KHÔNG hiển thị trang trung gian /portals
      if (['ADMIN', 'SALES', 'ACADEMIC', 'ACCOUNTANT'].includes(userRole)) {
        navigate('/admin-crm', { replace: true });
      } else if (userRole === 'TUTOR') {
        navigate('/tutor', { replace: true });
      } else {
        navigate('/client', { replace: true });
      }
    } catch (err: any) {
      setError(err);
      toast.error(err || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  // Xử lý Đăng Ký
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPhoneTouched(true);
    setPasswordTouched(true);

    if (!fullName.trim()) {
      setError('Vui lòng nhập họ và tên');
      return;
    }
    const phoneErr = validatePhone(phone);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    const passErr = validatePassword(password);
    if (passErr) {
      setError(passErr);
      return;
    }

    setLoading(true);
    try {
      const regRole = activeSubsystem === 'TUTOR' ? 'TUTOR' : 'PARENT';
      await register({ phone, password, fullName, role: regRole });
      toast.success(`Đăng ký tài khoản ${regRole === 'PARENT' ? 'Phụ huynh' : 'Gia sư'} thành công!`);

      // Tự động chuyển sang chế độ đăng nhập hoặc đăng nhập tự động
      setAuthMode('login');
      toast('Vui lòng nhập mật khẩu để đăng nhập vào cổng làm việc', { icon: '🔑' });
    } catch (err: any) {
      setError(err);
      toast.error(err || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };


  // Đăng xuất và reset toàn bộ
  const handleResetSessions = () => {
    logoutAll();
    setPhone('');
    setPassword('');
    setFullName('');
    setError(null);
    toast.success('Đã xóa toàn bộ phiên đăng nhập. Sẵn sàng test đăng ký mới từ số 0!');
  };

  // Lấy đường dẫn phân hệ cho user đang đăng nhập
  const getUserPortalLink = () => {
    if (!user) return '/';
    if (user.role === 'PARENT') return '/client';
    if (user.role === 'TUTOR') return '/tutor';
    return '/admin-crm';
  };

  return (
    <div className="min-h-screen bg-[#f5f5f9] font-sans text-[#566a7f] flex flex-col justify-between selection:bg-[#696cff]/20 selection:text-[#696cff]">
      
      {/* 1. Header tinh gọn, chuyên nghiệp */}
      <header className="bg-white border-b border-gray-100 shadow-[0_2px_8px_rgba(67,89,113,0.04)] px-4 sm:px-8 py-3.5">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#696cff] to-[#4f46e5] flex items-center justify-center text-white font-black text-lg shadow-[0_3px_8px_rgba(105,108,255,0.35)] group-hover:scale-105 transition-transform">
              S
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-[#32475c] group-hover:text-[#696cff] transition-colors">
                Sneat Tutor CRM
              </span>
              <p className="text-[11px] text-[#a1acb8] hidden sm:block">
                Hệ Thống Quản Lý & Kết Nối Gia Sư Toàn Diện
              </p>
            </div>
          </Link>
        </div>
      </header>

      {/* 2. Main Content Area */}
      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 flex-1 flex flex-col justify-center">

        {/* Thông báo nếu đang có phiên đăng nhập cũ */}
        {user && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs animate-fadeIn">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-900">
                  Hệ thống đang ghi nhận phiên đăng nhập: <span className="underline">{user.phone}</span> ({user.role === 'PARENT' ? 'Phụ huynh' : user.role === 'TUTOR' ? 'Gia sư' : 'Quản trị viên'})
                </p>
                <p className="text-[11px] text-emerald-700">
                  Bạn có thể tiếp tục vào cổng làm việc hoặc đăng xuất để test đăng ký/đăng nhập tài khoản mới.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={() => navigate(getUserPortalLink())}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1 cursor-pointer"
              >
                <span>Vào Cổng Làm Việc</span>
                <ArrowRight size={14} />
              </button>
              <button
                onClick={handleResetSessions}
                className="px-3 py-1.5 bg-white border border-gray-300 hover:bg-gray-50 text-[#ff3e1d] text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <LogOut size={13} />
                <span>Đăng Xuất</span>
              </button>
            </div>
          </div>
        )}

        {/* 3 Thẻ Phân Hệ Trực Quan */}
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-black text-[#32475c] tracking-tight">
            Chọn Phân Hệ Truy Cập
          </h1>
          <p className="text-xs sm:text-sm text-[#8a99a8] mt-1.5 max-w-xl mx-auto">
            Vui lòng chọn phân hệ làm việc tương ứng để đăng nhập hoặc tạo tài khoản mới.
          </p>
        </div>

        {/* Subsystem Cards Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 mb-6">
          
          {/* Card 1: Phụ Huynh */}
          <button
            type="button"
            onClick={() => handleSelectSubsystem('PARENT')}
            className={`p-4 sm:p-5 rounded-2xl border text-left transition-all relative overflow-hidden cursor-pointer ${
              activeSubsystem === 'PARENT'
                ? 'bg-white border-[#696cff] shadow-[0_8px_20px_rgba(105,108,255,0.18)] ring-2 ring-[#696cff]/20'
                : 'bg-white/70 hover:bg-white border-gray-200 hover:border-gray-300 shadow-xs'
            }`}
          >
            {activeSubsystem === 'PARENT' && (
              <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden pointer-events-none">
                <div className="absolute transform rotate-45 bg-[#696cff] text-white text-[9px] font-black py-0.5 right-[-24px] top-[10px] w-[80px] text-center shadow-xs">
                  ĐANG CHỌN
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 mb-2.5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-colors ${
                activeSubsystem === 'PARENT' ? 'bg-[#696cff] text-white' : 'bg-[#e7e7ff] text-[#696cff]'
              }`}>
                <Users size={20} />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#696cff]">
                  Client Portal
                </span>
                <h3 className="font-extrabold text-base text-[#32475c]">
                  Phụ Huynh & Học Sinh
                </h3>
              </div>
            </div>
            <p className="text-xs text-[#697a8d] leading-relaxed mb-3">
              Tạo yêu cầu tìm gia sư, quản lý hồ sơ con, duyệt gia sư học thử 1 buổi và xác nhận buổi dạy bằng mã PIN.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#696cff]">
              <span>Đăng nhập hoặc Đăng ký tìm gia sư</span>
              <ArrowRight size={13} />
            </div>
          </button>

          {/* Card 2: Gia Sư */}
          <button
            type="button"
            onClick={() => handleSelectSubsystem('TUTOR')}
            className={`p-4 sm:p-5 rounded-2xl border text-left transition-all relative overflow-hidden cursor-pointer ${
              activeSubsystem === 'TUTOR'
                ? 'bg-white border-[#03c3ec] shadow-[0_8px_20px_rgba(3,195,236,0.18)] ring-2 ring-[#03c3ec]/20'
                : 'bg-white/70 hover:bg-white border-gray-200 hover:border-gray-300 shadow-xs'
            }`}
          >
            {activeSubsystem === 'TUTOR' && (
              <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden pointer-events-none">
                <div className="absolute transform rotate-45 bg-[#03c3ec] text-white text-[9px] font-black py-0.5 right-[-24px] top-[10px] w-[80px] text-center shadow-xs">
                  ĐANG CHỌN
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 mb-2.5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-colors ${
                activeSubsystem === 'TUTOR' ? 'bg-[#03c3ec] text-white' : 'bg-[#d7f5fc] text-[#03c3ec]'
              }`}>
                <GraduationCap size={20} />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#03c3ec]">
                  Tutor Portal
                </span>
                <h3 className="font-extrabold text-base text-[#32475c]">
                  Gia Sư & Giảng Dạy
                </h3>
              </div>
            </div>
            <p className="text-xs text-[#697a8d] leading-relaxed mb-3">
              Thẩm định bằng cấp KYC, đăng ký lịch rảnh, nhận lớp đề xuất, cọc nhận lớp & hoàn cọc 100% nếu dạy thử không đạt.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#03c3ec]">
              <span>Đăng nhập hoặc Đăng ký nhận lớp</span>
              <ArrowRight size={13} />
            </div>
          </button>

          {/* Card 3: Quản Trị CRM */}
          <button
            type="button"
            onClick={() => handleSelectSubsystem('ADMIN')}
            className={`p-4 sm:p-5 rounded-2xl border text-left transition-all relative overflow-hidden cursor-pointer ${
              activeSubsystem === 'ADMIN'
                ? 'bg-white border-[#233446] shadow-[0_8px_20px_rgba(35,52,70,0.18)] ring-2 ring-[#233446]/20'
                : 'bg-white/70 hover:bg-white border-gray-200 hover:border-gray-300 shadow-xs'
            }`}
          >
            {activeSubsystem === 'ADMIN' && (
              <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden pointer-events-none">
                <div className="absolute transform rotate-45 bg-[#233446] text-white text-[9px] font-black py-0.5 right-[-24px] top-[10px] w-[80px] text-center shadow-xs">
                  ĐANG CHỌN
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 mb-2.5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-colors ${
                activeSubsystem === 'ADMIN' ? 'bg-[#233446] text-white' : 'bg-[#e2e7ec] text-[#233446]'
              }`}>
                <ShieldCheck size={20} />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#697a8d]">
                  Back-office CRM
                </span>
                <h3 className="font-extrabold text-base text-[#32475c]">
                  Quản Trị Viên & Học Vụ
                </h3>
              </div>
            </div>
            <p className="text-xs text-[#697a8d] leading-relaxed mb-3">
              Ghép lớp, thẩm định hồ sơ gia sư, phán quyết kết quả dạy thử, phê duyệt hoàn cọc và thống kê vận hành.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#233446]">
              <span>Đăng nhập Quản trị Hệ Thống</span>
              <ArrowRight size={13} />
            </div>
          </button>
        </div>

        {/* 3. Form Auth Khối Trung Tâm */}
        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgba(67,89,113,0.08)] border border-gray-100 overflow-hidden max-w-2xl mx-auto w-full transition-all">
          
          {/* Header của Khối Form */}
          <div className={`p-5 sm:p-6 text-white transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            activeSubsystem === 'PARENT'
              ? 'bg-gradient-to-r from-[#696cff] to-[#5558e6]'
              : activeSubsystem === 'TUTOR'
              ? 'bg-gradient-to-r from-[#03c3ec] to-[#029ab9]'
              : 'bg-gradient-to-r from-[#233446] to-[#17222e]'
          }`}>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold mb-1">
                <Sparkles size={12} className="text-amber-300" />
                <span>
                  {activeSubsystem === 'PARENT' && 'Phân hệ Phụ Huynh (Client)'}
                  {activeSubsystem === 'TUTOR' && 'Phân hệ Gia Sư (Tutor)'}
                  {activeSubsystem === 'ADMIN' && 'Phân hệ Quản Trị Viên (Admin CRM)'}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white">
                {activeSubsystem === 'ADMIN'
                  ? 'Đăng Nhập Quản Trị Hệ Thống'
                  : authMode === 'login'
                  ? `Đăng Nhập Cổng ${activeSubsystem === 'PARENT' ? 'Phụ Huynh' : 'Gia Sư'}`
                  : `Đăng Ký Tài Khoản ${activeSubsystem === 'PARENT' ? 'Phụ Huynh' : 'Gia Sư'}`
                }
              </h2>
            </div>

            {/* Switch Đăng Nhập / Đăng Ký (Nếu không phải ADMIN) */}
            {activeSubsystem !== 'ADMIN' ? (
              <div className="flex bg-black/20 p-1 rounded-xl backdrop-blur-sm self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => { setAuthMode('login'); setError(null); }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-white text-[#32475c] shadow-sm'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  Đăng Nhập
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode('register'); setError(null); }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-white text-[#32475c] shadow-sm'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  Đăng Ký Mới
                </button>
              </div>
            ) : null}
          </div>

          {/* Thân Form */}
          <div className="p-6 sm:p-8 space-y-5">
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-[#ff3e1d] text-xs font-semibold rounded-xl flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* FORM ĐĂNG NHẬP */}
            {authMode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">

                <div>
                  <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-1.5">
                    Số Điện Thoại Đăng Nhập
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <Phone size={16} />
                    </div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(sanitizePhone(e.target.value))}
                      onBlur={() => setPhoneTouched(true)}
                      placeholder="Nhập số điện thoại"
                      className={`w-full pl-10 pr-4 py-2.5 bg-gray-50 border rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-hidden transition-all ${
                        livePhoneError ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20'
                      }`}
                      required
                    />
                  </div>
                  {livePhoneError && (
                    <p className="text-[11px] text-[#ff3e1d] mt-1 font-medium">{livePhoneError}</p>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-[#566a7f] uppercase tracking-wider">
                      Mật Khẩu
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-[11px] font-semibold text-[#696cff] hover:underline"
                    >
                      Quên mật khẩu?
                    </Link>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <Lock size={16} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      maxLength={MAX_PASSWORD_LENGTH}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Nhập mật khẩu"
                      className="w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-hidden focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20 transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-xl text-white font-extrabold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-70 ${
                    activeSubsystem === 'PARENT'
                      ? 'bg-[#696cff] hover:bg-[#5f61e6] shadow-[0_4px_12px_rgba(105,108,255,0.35)]'
                      : activeSubsystem === 'TUTOR'
                      ? 'bg-[#03c3ec] hover:bg-[#02a9cd] shadow-[0_4px_12px_rgba(3,195,236,0.35)]'
                      : 'bg-[#233446] hover:bg-[#2d4257] shadow-[0_4px_12px_rgba(35,52,70,0.35)]'
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader size={16} className="animate-spin" />
                      <span>Đang xác thực tài khoản...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        Đăng Nhập Vào {activeSubsystem === 'PARENT' ? 'Cổng Phụ Huynh' : activeSubsystem === 'TUTOR' ? 'Cổng Gia Sư' : 'Quản Trị CRM'}
                      </span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                {activeSubsystem !== 'ADMIN' && (
                  <div className="pt-2 text-center text-xs text-[#a1acb8]">
                    Chưa có tài khoản {activeSubsystem === 'PARENT' ? 'Phụ huynh' : 'Gia sư'}?{' '}
                    <button
                      type="button"
                      onClick={() => { setAuthMode('register'); setError(null); }}
                      className="text-[#696cff] font-bold hover:underline cursor-pointer"
                    >
                      Đăng ký ngay tại đây
                    </button>
                  </div>
                )}
              </form>
            ) : (
              /* FORM ĐĂNG KÝ (PHỤ HUYNH HOẶC GIA SƯ) */
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                
                {/* Họ và tên */}
                <div>
                  <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-1.5">
                    Họ Và Tên {activeSubsystem === 'PARENT' ? 'Phụ Huynh' : 'Gia Sư'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <User size={16} />
                    </div>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nhập họ và tên"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-hidden focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20 transition-all"
                      required
                    />
                  </div>
                </div>

                {/* Số điện thoại */}
                <div>
                  <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-1.5">
                    Số Điện Thoại (Dùng để Đăng nhập & Nhận thông báo)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <Phone size={16} />
                    </div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(sanitizePhone(e.target.value))}
                      onBlur={() => setPhoneTouched(true)}
                      placeholder="Nhập số điện thoại"
                      className={`w-full pl-10 pr-4 py-2.5 bg-gray-50 border rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-hidden transition-all ${
                        livePhoneError ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20'
                      }`}
                      required
                    />
                  </div>
                  {livePhoneError && (
                    <p className="text-[11px] text-[#ff3e1d] mt-1 font-medium">{livePhoneError}</p>
                  )}
                </div>

                {/* Mật khẩu */}
                <div>
                  <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-1.5">
                    Mật Khẩu (Tối thiểu 6 ký tự)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <Lock size={16} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      maxLength={MAX_PASSWORD_LENGTH}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() => setPasswordTouched(true)}
                      placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                      className={`w-full pl-10 pr-10 py-2.5 bg-gray-50 border rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-hidden transition-all ${
                        livePasswordError ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20'
                      }`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {livePasswordError && (
                    <p className="text-[11px] text-[#ff3e1d] mt-1 font-medium">{livePasswordError}</p>
                  )}
                </div>

                {/* Cam kết & Quyền lợi phân hệ */}
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-[11px] text-[#697a8d] space-y-1">
                  <div className="font-bold text-[#32475c] flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-emerald-500" />
                    <span>Cam kết & Quyền lợi thành viên:</span>
                  </div>
                  {activeSubsystem === 'PARENT' ? (
                    <p>• Học thử 1 buổi trước khi chốt chính thức • Đổi gia sư miễn phí nếu chưa phù hợp • Xác nhận điểm danh bằng mã PIN minh bạch.</p>
                  ) : (
                    <p>• Nhận lớp đề xuất chuẩn năng lực • Hoàn cọc 100% nếu học thử không đạt không do lỗi gia sư • Rút ví thù lao chủ động.</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-xl text-white font-extrabold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-70 ${
                    activeSubsystem === 'PARENT'
                      ? 'bg-[#696cff] hover:bg-[#5f61e6] shadow-[0_4px_12px_rgba(105,108,255,0.35)]'
                      : 'bg-[#03c3ec] hover:bg-[#02a9cd] shadow-[0_4px_12px_rgba(3,195,236,0.35)]'
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader size={16} className="animate-spin" />
                      <span>Đang tạo tài khoản...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        Hoàn Tất Đăng Ký Tài Khoản {activeSubsystem === 'PARENT' ? 'Phụ Huynh' : 'Gia Sư'}
                      </span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <div className="pt-2 text-center text-xs text-[#a1acb8]">
                  Đã có tài khoản?{' '}
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); setError(null); }}
                    className="text-[#696cff] font-bold hover:underline cursor-pointer"
                  >
                    Đăng nhập tại đây
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* 4. Footer */}
      <footer className="py-4 text-center text-xs text-[#a1acb8] border-t border-gray-100 bg-white/50">
        <p>© 2026 Sneat Tutor CRM — Hệ Thống Đa Phân Hệ: Client Portal • Tutor Portal • Admin Back-Office.</p>
      </footer>
    </div>
  );
}
