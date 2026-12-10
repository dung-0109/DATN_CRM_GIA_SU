import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Phone, Lock, User, Mail, CheckCircle, ArrowRight, Loader, Eye, EyeOff,
  GraduationCap, Sparkles, ShieldCheck, Award, HeartHandshake, Briefcase
} from 'lucide-react';
import { validatePhone, validatePassword, sanitizePhone, MAX_PASSWORD_LENGTH } from '../../utils/validation';
import toast from 'react-hot-toast';

export default function Register() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialRole = searchParams.get('role') === 'TUTOR' ? 'TUTOR' : 'PARENT';

  const [role, setRole] = useState<'PARENT' | 'TUTOR'>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const r = searchParams.get('role');
    if (r === 'TUTOR' || r === 'PARENT') {
      setRole(r);
    }
  }, [location.search]);

  const emailError =
    emailTouched && email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? 'Email không hợp lệ'
      : null;
  const phoneError = phoneTouched && phone.length > 0 ? validatePhone(phone) : null;
  const passwordError = passwordTouched && password.length > 0 ? validatePassword(password) : null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEmailTouched(true);
    setPhoneTouched(true);
    setPasswordTouched(true);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Email không hợp lệ');
      return;
    }
    const pErr = validatePhone(phone);
    if (pErr) {
      setError(pErr);
      return;
    }
    const passErr = validatePassword(password);
    if (passErr) {
      setError(passErr);
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);

    try {
      const res = await register({ email: email.trim(), phone, password, fullName, role });
      setSuccess(res.message || 'Đăng ký thành công! Đang chuyển hướng sang đăng nhập...');
      toast.success('Đăng ký tài khoản ' + (role === 'PARENT' ? 'Phụ huynh' : 'Gia sư') + ' thành công!');

      setTimeout(() => {
        navigate(`/login?identifier=${encodeURIComponent(email.trim())}`);
      }, 1200);
    } catch (err: any) {
      setError(err);
      toast.error(err || 'Đăng ký thất bại');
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
        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          {/* CỘT TRÁI: Ảnh nền + Quyền lợi ngắn gọn */}
          <div className="lg:col-span-5 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <img
              src="/images/benefit-visual.jpg"
              alt=""
              className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
            />
            <div
              className={`absolute inset-0 transition-colors duration-500 ${
                role === 'PARENT'
                  ? 'bg-gradient-to-br from-indigo-950/90 via-indigo-900/85 to-slate-950/90'
                  : 'bg-gradient-to-br from-slate-950/90 via-cyan-950/85 to-indigo-950/90'
              }`}
            />

            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
                <Sparkles size={14} className="text-amber-300" />
                <span className="text-xs font-semibold tracking-wide text-white uppercase">
                  {role === 'PARENT' ? 'Cổng Phụ Huynh' : 'Cổng Gia Sư'}
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  {role === 'PARENT'
                    ? 'Tìm Gia Sư Giỏi, Theo Sát Từng Buổi Học'
                    : 'Nhận Lớp Uy Tín, Bảo Vệ Tiền Cọc 100%'}
                </h1>
                <p className="text-indigo-100/80 text-xs sm:text-sm mt-2.5 leading-relaxed">
                  {role === 'PARENT'
                    ? 'Đăng ký miễn phí, duyệt hồ sơ gia sư KYC và học thử 1 buổi trước khi chốt lớp.'
                    : 'Cập nhật hồ sơ năng lực, nhận lớp phù hợp và hoàn cọc minh bạch.'}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {role === 'PARENT' ? (
                  <>
                    <div className="p-3.5 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/15 flex items-start gap-3">
                      <GraduationCap size={18} className="text-amber-300 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-white">Dạy Thử 1 Buổi</div>
                        <p className="text-[11px] text-indigo-100/80 mt-0.5">
                          Kiểm tra năng lực thực tế trước khi học chính thức.
                        </p>
                      </div>
                    </div>
                    <div className="p-3.5 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/15 flex items-start gap-3">
                      <ShieldCheck size={18} className="text-emerald-300 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-white">Đổi Gia Sư Miễn Phí</div>
                        <p className="text-[11px] text-indigo-100/80 mt-0.5">
                          Hỗ trợ điều phối người mới ngay nếu chưa phù hợp.
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-3.5 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/15 flex items-start gap-3">
                      <ShieldCheck size={18} className="text-emerald-300 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-white">Hoàn Cọc 100%</div>
                        <p className="text-[11px] text-indigo-100/80 mt-0.5">
                          Bảo vệ cọc nếu dạy thử không đạt không do lỗi gia sư.
                        </p>
                      </div>
                    </div>
                    <div className="p-3.5 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/15 flex items-start gap-3">
                      <Award size={18} className="text-amber-300 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-white">Tích Điểm Uy Tín</div>
                        <p className="text-[11px] text-indigo-100/80 mt-0.5">
                          Ưu tiên ghép các lớp học phí cao khi đạt đánh giá tốt.
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="relative z-10 pt-6 mt-6 border-t border-white/15 text-xs text-indigo-200/80 flex items-center justify-between">
              <span>Sneat Tutor CRM</span>
              <Link to="/" className="text-white hover:underline font-semibold">
                ← Về trang chủ
              </Link>
            </div>
          </div>

          {/* CỘT PHẢI: Form Đăng Ký */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-white">
            <div className="max-w-md mx-auto w-full space-y-5">
              <div>
                <div className="inline-flex items-center gap-2 mb-1.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
                    S
                  </div>
                  <span className="text-lg font-extrabold text-slate-800 tracking-tight">Sneat Tutor CRM</span>
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Tạo Tài Khoản Mới</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Chọn vai trò tham gia để thiết lập cổng làm việc phù hợp.
                </p>
              </div>

              {/* Tab Selector */}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => { setRole('PARENT'); setError(null); }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    role === 'PARENT'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap size={15} />
                  <span>Phụ Huynh</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setRole('TUTOR'); setError(null); }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    role === 'TUTOR'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Briefcase size={15} />
                  <span>Gia Sư</span>
                </button>
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 text-center">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-700 flex items-start gap-2">
                  <CheckCircle className="shrink-0 text-emerald-600 mt-0.5" size={16} />
                  <span>{success}</span>
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Họ và tên {role === 'PARENT' ? 'Phụ huynh' : 'Gia sư'}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <User size={16} />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Nhập họ và tên"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Mail size={16} />
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="VD: email@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => setEmailTouched(true)}
                      className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none transition-all text-sm ${
                        emailError
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20'
                      }`}
                    />
                  </div>
                  {emailError && (
                    <p className="mt-1 text-[11px] text-rose-600 font-medium">{emailError}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Số điện thoại
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Phone size={16} />
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="VD: 0912345678"
                      value={phone}
                      onChange={(e) => setPhone(sanitizePhone(e.target.value))}
                      onBlur={() => setPhoneTouched(true)}
                      className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none transition-all text-sm ${
                        phoneError
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20'
                      }`}
                    />
                  </div>
                  {phoneError && (
                    <p className="mt-1 text-[11px] text-rose-600 font-medium">{phoneError}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Lock size={16} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      maxLength={MAX_PASSWORD_LENGTH}
                      placeholder="Tối thiểu 6 ký tự"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() => setPasswordTouched(true)}
                      className={`w-full pl-10 pr-11 py-2.5 bg-slate-50 border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none transition-all text-sm ${
                        passwordError
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {passwordError && (
                    <p className="mt-1 text-[11px] text-rose-600 font-medium">{passwordError}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Lock size={16} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      maxLength={MAX_PASSWORD_LENGTH}
                      placeholder="Nhập lại mật khẩu"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 mt-2 font-bold rounded-xl text-white shadow-sm transition-all flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50 ${
                    role === 'PARENT'
                      ? 'bg-indigo-600 hover:bg-indigo-700'
                      : 'bg-slate-900 hover:bg-slate-800'
                  }`}
                >
                  {loading ? (
                    <Loader size={18} className="animate-spin" />
                  ) : (
                    <>
                      <span>Đăng Ký {role === 'PARENT' ? 'Phụ Huynh' : 'Gia Sư'}</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              <div className="text-center pt-4 text-xs text-slate-600 border-t border-slate-100">
                Đã có tài khoản?{' '}
                <Link
                  to="/login"
                  className="font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  Đăng nhập ngay
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
