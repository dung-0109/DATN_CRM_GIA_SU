import React, { useState } from 'react';
import {
  ShieldCheck,
  Phone,
  ArrowRight,
  Loader,
  Eye,
  EyeOff,
  ShieldAlert,
  Sparkles,
  Building2,
  Key,
  BarChart3,
  Users,
  CheckCircle2,
  FileCheck,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validatePhone, sanitizePhone, MAX_PASSWORD_LENGTH } from '../../utils/validation';
import AdminCRM from './AdminCRM';
import ThemeToggle from '../../components/ThemeToggle';
import AnimatedStudyBackground from '../../components/AnimatedStudyBackground';
import toast from 'react-hot-toast';

export default function AdminPortalWrapper() {
  const { user, login, selectProfile } = useAuth();

  const isStaff = user && user.role === 'ADMIN';

  // Form states for Admin Login
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);

  // If already logged in as staff/admin, render AdminCRM directly!
  if (isStaff) {
    return <AdminCRM />;
  }

  const livePhoneError = phoneTouched && phone.length > 0 ? validatePhone(phone) : null;

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const phoneError = validatePhone(phone);
    if (phoneError) {
      setError(phoneError);
      return;
    }
    if (!password) {
      setError('Vui lòng nhập mật khẩu quản trị');
      return;
    }

    setLoading(true);

    try {
      const data = await login(phone, password, 'ADMIN');
      const userRole = data?.user?.role;

      if (userRole !== 'ADMIN') {
        toast.error('Từ chối truy cập: Tài khoản không có quyền Quản trị!');
        setError(
          `Tài khoản này là vai trò ${userRole === 'PARENT' ? 'Phụ huynh' : 'Gia sư'}. Trang /admin chỉ dành riêng cho Ban Quản trị.`,
        );
        return;
      }

      const primaryProfile =
        data?.profiles?.find((p: any) => p.type === userRole && !p.subType) ||
        data?.profiles?.find((p: any) => p.type === userRole) ||
        data?.profiles?.[0];

      if (primaryProfile) {
        try {
          await selectProfile(primaryProfile.id, primaryProfile.type);
        } catch (profileErr) {
          console.warn('Admin selectProfile warning:', profileErr);
        }
      }

      toast.success('Đăng nhập Quản trị viên thành công!');
    } catch (err: any) {
      setError(err || 'Đăng nhập thất bại');
      toast.error(err || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/75 to-sky-50 font-sans text-slate-800 flex items-center justify-center py-8 px-4 sm:px-6 selection:bg-indigo-200 selection:text-indigo-900">
      {/* Inline scoped keyframes cho hiệu ứng động mượt */}
      <style>{`
        @keyframes adminKenBurns {
          0% { transform: scale(1) translate3d(0, 0, 0); }
          50% { transform: scale(1.1) translate3d(-1.5%, -1.5%, 0); }
          100% { transform: scale(1) translate3d(0, 0, 0); }
        }
        @keyframes adminFloatA {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(24px, -22px) scale(1.06); }
        }
        @keyframes adminFloatB {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-26px, 20px) scale(1.08); }
        }
        @keyframes adminBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes adminSpinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes adminBarPulse {
          0%, 100% { transform: scaleY(0.55); opacity: 0.7; }
          50% { transform: scaleY(1); opacity: 1; }
        }
        @keyframes adminShimmer {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(140%); }
        }
        .animate-admin-ken-burns { animation: adminKenBurns 22s ease-in-out infinite; will-change: transform; }
        .animate-admin-float-a { animation: adminFloatA 12s ease-in-out infinite; }
        .animate-admin-float-b { animation: adminFloatB 15s ease-in-out infinite; }
        .animate-admin-bob { animation: adminBob 4.5s ease-in-out infinite; }
        .animate-admin-bob-delay { animation: adminBob 5.2s ease-in-out infinite 0.8s; }
        .animate-admin-bob-slow { animation: adminBob 6s ease-in-out infinite 1.4s; }
        .animate-admin-spin-slow { animation: adminSpinSlow 18s linear infinite; }
        .animate-admin-bar-1 { animation: adminBarPulse 2.2s ease-in-out infinite 0s; transform-origin: bottom; }
        .animate-admin-bar-2 { animation: adminBarPulse 2.2s ease-in-out infinite 0.3s; transform-origin: bottom; }
        .animate-admin-bar-3 { animation: adminBarPulse 2.2s ease-in-out infinite 0.6s; transform-origin: bottom; }
        .animate-admin-bar-4 { animation: adminBarPulse 2.2s ease-in-out infinite 0.9s; transform-origin: bottom; }
        .animate-admin-bar-5 { animation: adminBarPulse 2.2s ease-in-out infinite 1.2s; transform-origin: bottom; }
        .admin-btn-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent);
          transform: translateX(-120%);
        }
        .admin-btn-shimmer:hover::after {
          animation: adminShimmer 0.9s ease-out;
        }
        .admin-dot-grid {
          background-image: radial-gradient(rgba(99, 102, 241, 0.14) 1px, transparent 1px);
          background-size: 24px 24px;
        }
      `}</style>

      {/* Nút chuyển sáng / tối */}
      <div className="fixed top-4 right-4 z-30">
        <ThemeToggle />
      </div>

      {/* Nền ảnh động dùng chung tự đổi Sáng / Tối */}
      <AnimatedStudyBackground imageSrc="/admin-login-bg.jpg" intensity="vivid" position="fixed" showIcons={false} />

      {/* Nền chấm bi mờ + 3 quầng sáng chuyển động */}
      <div className="absolute inset-0 admin-dot-grid pointer-events-none" />
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-300/35 blur-[100px] animate-admin-float-a pointer-events-none" />
      <div className="absolute -bottom-28 -right-24 w-[28rem] h-[28rem] rounded-full bg-sky-300/35 blur-[110px] animate-admin-float-b pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-72 h-72 rounded-full bg-violet-200/35 blur-[90px] animate-admin-float-a pointer-events-none" />

      {/* Các icon nền bay nhẹ */}
      <div className="hidden lg:flex items-center justify-center w-12 h-12 rounded-2xl bg-white/70 border border-white shadow-sm text-indigo-400 absolute top-14 left-16 animate-admin-bob pointer-events-none backdrop-blur-sm">
        <ShieldCheck size={22} />
      </div>
      <div className="hidden lg:flex items-center justify-center w-11 h-11 rounded-2xl bg-white/70 border border-white shadow-sm text-sky-500 absolute bottom-16 left-24 animate-admin-bob-slow pointer-events-none backdrop-blur-sm">
        <BarChart3 size={20} />
      </div>
      <div className="hidden lg:flex items-center justify-center w-12 h-12 rounded-2xl bg-white/70 border border-white shadow-sm text-violet-400 absolute top-20 right-20 animate-admin-bob-delay pointer-events-none backdrop-blur-sm">
        <Users size={22} />
      </div>
      <div className="hidden lg:flex items-center justify-center w-10 h-10 rounded-xl bg-white/70 border border-white shadow-sm text-emerald-500 absolute bottom-20 right-16 animate-admin-bob pointer-events-none backdrop-blur-sm">
        <Sparkles size={18} />
      </div>

      {/* Khung chính 2 cột sáng, hiện đại */}
      <div className="relative z-10 w-full max-w-4xl">
        <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-[0_24px_70px_-20px_rgba(79,70,229,0.22)] border border-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Cột trái: Logo động & giới thiệu hệ thống */}
          <div className="lg:col-span-5 relative bg-gradient-to-br from-indigo-600 via-indigo-500 to-sky-500 text-white p-7 sm:p-8 flex flex-col justify-between overflow-hidden">
            {/* Vòng tròn trang trí động */}
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full border border-white/20 animate-admin-spin-slow pointer-events-none" />
            <div className="absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-white/10 blur-2xl pointer-events-none" />

            <div className="relative z-10 space-y-6 text-left">
              {/* Logo có vòng sáng động */}
              <div className="flex items-center gap-3.5">
                <div className="relative flex items-center justify-center w-14 h-14 shrink-0">
                  <span className="absolute inset-0 rounded-2xl border-2 border-dashed border-white/45 animate-admin-spin-slow" />
                  <div className="w-11 h-11 rounded-xl bg-white text-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-900/20">
                    <Building2 size={24} />
                  </div>
                </div>
                <div>
                  <div className="text-lg font-black tracking-tight leading-none">Sneat Tutor</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-indigo-100 mt-1">
                    Admin CRM
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-extrabold leading-snug tracking-tight">
                  Điều hành trung tâm gia sư thông minh & minh bạch
                </h2>
                <p className="text-xs text-indigo-100/90 leading-relaxed">
                  Không gian quản trị tập trung giúp theo dõi hồ sơ, điều phối lớp học và đối soát ký quỹ thời gian thực.
                </p>
              </div>

              {/* 3 thẻ tính năng bay nhẹ */}
              <div className="space-y-2.5 pt-1">
                <div className="p-3 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-md flex items-center gap-3 animate-admin-bob">
                  <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                    <FileCheck size={16} />
                  </span>
                  <div className="text-xs">
                    <div className="font-bold">Thẩm định KYC gia sư</div>
                    <div className="text-[11px] text-indigo-100">Xác minh CCCD, bằng cấp & uy tín</div>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-md flex items-center gap-3 animate-admin-bob-delay">
                  <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                    <RefreshCw size={16} />
                  </span>
                  <div className="text-xs">
                    <div className="font-bold">Điều phối ghép lớp 1:1</div>
                    <div className="text-[11px] text-indigo-100">Gợi ý gia sư & theo dõi dạy thử</div>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-md flex items-center gap-3 animate-admin-bob-slow">
                  <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                    <ShieldCheck size={16} />
                  </span>
                  <div className="text-xs">
                    <div className="font-bold">Ký quỹ & Nhật ký Audit</div>
                    <div className="text-[11px] text-indigo-100">Minh bạch mọi thao tác quản trị</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Thẻ trạng thái hệ thống + biểu đồ cột nhỏ động */}
            <div className="relative z-10 mt-6 p-3.5 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-md flex items-center justify-between gap-3">
              <div className="text-left">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                  Hệ thống sẵn sàng
                </div>
                <div className="text-[10px] text-indigo-100 mt-0.5 flex items-center gap-1">
                  <CheckCircle2 size={11} /> Bảo mật phiên đăng nhập
                </div>
              </div>
              <div className="flex items-end gap-1 h-8 shrink-0">
                <span className="w-1.5 h-5 rounded-full bg-white/80 animate-admin-bar-1" />
                <span className="w-1.5 h-7 rounded-full bg-white/90 animate-admin-bar-2" />
                <span className="w-1.5 h-6 rounded-full bg-white/80 animate-admin-bar-3" />
                <span className="w-1.5 h-8 rounded-full bg-white animate-admin-bar-4" />
                <span className="w-1.5 h-5 rounded-full bg-white/85 animate-admin-bar-5" />
              </div>
            </div>
          </div>

          {/* Cột phải: Form đăng nhập sáng, sắc nét */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center text-left">
            <div className="space-y-2 mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-[11px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                QUẢN TRỊ HỆ THỐNG
              </div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Đăng Nhập Quản Trị
              </h1>
              <p className="text-xs text-slate-500">
                Sử dụng tài khoản Quản trị viên (Admin) để truy cập bảng điều hành trung tâm.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-700 flex items-start gap-2">
                <ShieldAlert size={16} className="shrink-0 text-rose-500 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              {/* Số điện thoại */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Số điện thoại Admin
                </label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                    <Phone size={16} />
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    maxLength={11}
                    onChange={(e) => setPhone(sanitizePhone(e.target.value))}
                    onBlur={() => setPhoneTouched(true)}
                    placeholder="0123456789"
                    className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 focus:bg-white border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none transition-all text-sm font-mono ${
                      livePhoneError
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100'
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'
                    }`}
                  />
                </div>
                {livePhoneError && (
                  <p className="mt-1 text-[11px] text-rose-600 font-medium">{livePhoneError}</p>
                )}
              </div>

              {/* Mật khẩu */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mật khẩu quản trị
                </label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                    <Key size={16} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    maxLength={MAX_PASSWORD_LENGTH}
                    placeholder="Nhập mật khẩu"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-11 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Nút đăng nhập có hiệu ứng ánh sáng lướt */}
              <button
                type="submit"
                disabled={loading}
                className="relative overflow-hidden admin-btn-shimmer w-full py-3 bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-500 hover:to-sky-400 active:scale-[0.99] text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <Loader size={18} className="animate-spin" />
                ) : (
                  <>
                    <ShieldCheck size={18} />
                    <span>Xác Thực & Vào Quản Trị CRM</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
