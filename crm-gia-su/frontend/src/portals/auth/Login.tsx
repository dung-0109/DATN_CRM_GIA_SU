import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  Lock, Mail, ArrowRight, Loader, Eye, EyeOff, Sparkles,
  GraduationCap, CheckCircle2, Briefcase, Shield
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validatePhone, MAX_PASSWORD_LENGTH } from '../../utils/validation';
import toast from 'react-hot-toast';

export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, selectProfile } = useAuth();

  const searchParams = new URLSearchParams(location.search);
  const [identifier, setIdentifier] = useState(
    searchParams.get('identifier') || searchParams.get('email') || searchParams.get('phone') || ''
  );
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [identifierTouched, setIdentifierTouched] = useState(false);

  const validateIdentifier = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return 'Vui lòng nhập Email hoặc Số điện thoại';
    if (trimmed.includes('@')) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? null : 'Email không hợp lệ';
    }
    return validatePhone(trimmed);
  };

  const liveIdentifierError =
    identifierTouched && identifier.length > 0 ? validateIdentifier(identifier) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const idError = validateIdentifier(identifier);
    if (idError) {
      setError(idError);
      return;
    }
    if (!password) {
      setError('Vui lòng nhập mật khẩu');
      return;
    }

    setLoading(true);

    try {
      const data = await login(identifier.trim(), password);
      const userRole = data?.user?.role;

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

      if (['ADMIN', 'SALES', 'ACADEMIC', 'ACCOUNTANT'].includes(userRole)) {
        toast.success('Đăng nhập thành công! Đang chuyển hướng vào Cổng Quản Trị...');
        navigate('/admin', { replace: true });
      } else if (userRole === 'TUTOR') {
        toast.success('Đăng nhập thành công! Chào mừng Gia sư quay trở lại.');
        navigate('/tutor', { replace: true });
      } else {
        toast.success('Đăng nhập thành công! Chào mừng Quý Phụ huynh quay trở lại.');
        navigate('/client', { replace: true });
      }
    } catch (err: any) {
      setError(err);
      toast.error(err || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-700 flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0 bg-dot-grid opacity-45" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-300/25 rounded-full blur-3xl animate-blob" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-300/25 rounded-full blur-3xl animate-blob-delayed" />
      </div>

      <div className="w-full max-w-6xl mx-auto relative z-10">
        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">
          {/* CỘT TRÁI: Ảnh nền + Thông điệp ngắn */}
          <div className="lg:col-span-5 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <img
              src="/images/hero-tutor.jpg"
              alt=""
              className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/90 via-indigo-900/85 to-slate-950/90" />

            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
                <Sparkles size={14} className="text-amber-300" />
                <span className="text-xs font-semibold tracking-wide text-indigo-100 uppercase">
                  Cổng Đăng Nhập
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  Kết Nối Tri Thức & Việc Làm Gia Sư
                </h1>
                <p className="text-indigo-100/80 text-xs sm:text-sm mt-2.5 leading-relaxed">
                  Hệ thống tự động nhận diện vai trò và đưa bạn vào đúng không gian làm việc.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="p-3.5 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/15 flex items-start gap-3">
                  <GraduationCap size={18} className="text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">Phụ Huynh</div>
                    <p className="text-[11px] text-indigo-100/80 mt-0.5">
                      Tìm gia sư KYC, học thử 1 buổi & theo dõi nhật ký học.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/15 flex items-start gap-3">
                  <Briefcase size={18} className="text-cyan-300 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">Gia Sư</div>
                    <p className="text-[11px] text-indigo-100/80 mt-0.5">
                      Nhận lớp phù hợp, bảo vệ tiền cọc 100% minh bạch.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-6 mt-6 border-t border-white/15 text-xs text-indigo-200/80 flex items-center justify-between">
              <span>Sneat Tutor CRM</span>
              <Link to="/" className="text-white hover:underline font-semibold">
                ← Về trang chủ
              </Link>
            </div>
          </div>

          {/* CỘT PHẢI: Form Đăng Nhập */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
            <div className="max-w-md mx-auto w-full space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
                    S
                  </div>
                  <span className="text-lg font-extrabold text-slate-800 tracking-tight">Sneat Tutor CRM</span>
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Đăng Nhập Tài Khoản</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Nhập Email hoặc Số điện thoại và mật khẩu để tiếp tục.
                </p>
              </div>

              {error && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email hoặc Số điện thoại
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Mail size={16} />
                    </span>
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      onBlur={() => setIdentifierTouched(true)}
                      placeholder="VD: email@gmail.com hoặc 0912345678"
                      className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none transition-all text-sm ${
                        liveIdentifierError
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20'
                      }`}
                    />
                  </div>
                  {liveIdentifierError && (
                    <p className="mt-1 text-[11px] text-rose-600 font-medium">{liveIdentifierError}</p>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Mật khẩu
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                    >
                      Quên mật khẩu?
                    </Link>
                  </div>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Lock size={16} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      maxLength={MAX_PASSWORD_LENGTH}
                      placeholder="Nhập mật khẩu"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50 mt-2"
                >
                  {loading ? (
                    <Loader size={18} className="animate-spin" />
                  ) : (
                    <>
                      <span>Đăng Nhập</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              <div className="text-center pt-4 text-xs text-slate-600 border-t border-slate-100">
                Chưa có tài khoản?{' '}
                <Link
                  to="/register"
                  className="font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  Đăng ký ngay
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
