import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  Lock, Phone, ArrowRight, Loader, Eye, EyeOff, Sparkles, 
  ShieldCheck, GraduationCap, Users, HeartHandshake, CheckCircle2,
  Briefcase, BookOpen, Shield
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validatePhone, sanitizePhone, MAX_PASSWORD_LENGTH } from '../../utils/validation';
import toast from 'react-hot-toast';

export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, selectProfile } = useAuth();

  const searchParams = new URLSearchParams(location.search);
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);

  const livePhoneError = phoneTouched && phone.length > 0 ? validatePhone(phone) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const phoneError = validatePhone(phone);
    if (phoneError) {
      setError(phoneError);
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

      // Tự động kích hoạt profile chính tương ứng với role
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

      // Tự động phân quyền và điều hướng theo vai trò (Role)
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
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-700 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl mx-auto">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
          
          {/* CỘT TRÁI: Quảng bá giá trị kết nối & Tạo việc làm */}
          <div className="lg:col-span-5 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-16 -left-16 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -right-16 w-56 h-56 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10">
                <Sparkles size={14} className="text-amber-300" />
                <span className="text-xs font-semibold tracking-wide text-indigo-200 uppercase">
                  Cổng Đăng Nhập Chung
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  Kết Nối Tri Thức & Cơ Hội Việc Làm
                </h1>
                <p className="text-indigo-200/80 text-xs sm:text-sm mt-3 leading-relaxed">
                  Hệ thống thông minh tự động nhận diện tài khoản và đưa bạn đến đúng không gian làm việc.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {/* Lợi ích Phụ huynh */}
                <div className="p-3.5 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <GraduationCap size={16} />
                    <span>Dành Cho Phụ Huynh</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Tìm gia sư giỏi kèm 1-1, kiểm tra hồ sơ bằng cấp, học thử 1 buổi và theo dõi điểm danh buổi học minh bạch.
                  </p>
                </div>

                {/* Lợi ích Gia sư */}
                <div className="p-3.5 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                    <Briefcase size={16} />
                    <span>Dành Cho Gia Sư</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Tạo cơ hội việc làm dạy kèm chất lượng, bảo đảm hoàn cọc 100%, tích lũy uy tín Karma và nhận thù lao đều đặn.
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-6 mt-6 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
              <span>Sneat Tutor CRM v2.0</span>
              <Link to="/" className="text-indigo-300 hover:text-white transition-colors font-semibold">
                ← Về trang chủ
              </Link>
            </div>
          </div>

          {/* CỘT PHẢI: Form Đăng Nhập Chung Không Cần Chọn Role */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            <div className="max-w-md mx-auto w-full space-y-6">
              
              <div>
                <div className="inline-flex items-center gap-2 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
                    S
                  </div>
                  <span className="text-xl font-bold text-slate-800 tracking-tight">Sneat Tutor CRM</span>
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Đăng Nhập Tài Khoản 👋</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Áp dụng cho cả Phụ huynh và Gia sư. Vui lòng nhập số điện thoại và mật khẩu của bạn.
                </p>
              </div>

              {error && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 animate-in fade-in">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Số điện thoại */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Số điện thoại đăng nhập
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Phone size={16} />
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      maxLength={11}
                      onChange={(e) => setPhone(sanitizePhone(e.target.value))}
                      onBlur={() => setPhoneTouched(true)}
                      placeholder="VD: 0912345678"
                      className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none transition-all text-sm ${
                        livePhoneError
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20'
                      }`}
                    />
                  </div>
                  {livePhoneError && (
                    <p className="mt-1 text-[11px] text-rose-600 font-medium">{livePhoneError}</p>
                  )}
                </div>

                {/* Mật khẩu */}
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
                      placeholder="Nhập mật khẩu của bạn"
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

                {/* Nút đăng nhập */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50 mt-2"
                >
                  {loading ? (
                    <Loader size={18} className="animate-spin" />
                  ) : (
                    <>
                      <span>Đăng Nhập Vào Hệ Thống</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {/* Ghi chú tự động phân quyền */}
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 pt-1">
                <CheckCircle2 size={14} className="text-emerald-500" />
                <span>Hệ thống tự động đưa bạn vào Cổng Phụ huynh hoặc Gia sư</span>
              </div>

              {/* Điều hướng đăng ký */}
              <div className="text-center pt-4 text-xs text-slate-600 border-t border-slate-100">
                Chưa có tài khoản?{' '}
                <Link
                  to="/register"
                  className="font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  Đăng ký tài khoản ngay
                </Link>
              </div>

              {/* Cổng đăng nhập Admin riêng biệt */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 text-center text-xs text-slate-500 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield size={14} className="text-slate-400" />
                  <span>Dành riêng cho Ban Quản trị:</span>
                </div>
                <Link
                  to="/admin"
                  className="font-bold text-slate-700 hover:text-indigo-600 transition-colors underline"
                >
                  Đăng nhập Admin &rarr;
                </Link>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}