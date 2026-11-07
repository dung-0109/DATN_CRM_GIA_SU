import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Phone, Lock, User, CheckCircle, ArrowRight, Loader, Eye, EyeOff,
  GraduationCap, Sparkles, ShieldCheck, Award, HeartHandshake, Check,
  BookOpen, Sparkle
} from 'lucide-react';
import { validatePhone, validatePassword, sanitizePhone, MAX_PASSWORD_LENGTH } from '../../utils/validation';
import toast from 'react-hot-toast';

export default function Register() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialRole = searchParams.get('role') === 'TUTOR' ? 'TUTOR' : 'PARENT';

  const [role, setRole] = useState<'PARENT' | 'TUTOR'>(initialRole);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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

  const phoneError = phoneTouched && phone.length > 0 ? validatePhone(phone) : null;
  const passwordError = passwordTouched && password.length > 0 ? validatePassword(password) : null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPhoneTouched(true);
    setPasswordTouched(true);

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

    setLoading(true);

    try {
      const res = await register({ phone, password, fullName, role });
      setSuccess(res.message || 'Đăng ký thành công! Đang chuyển hướng sang đăng nhập...');
      toast.success('Đăng ký tài khoản ' + (role === 'PARENT' ? 'Phụ huynh' : 'Gia sư') + ' thành công!');
      
      // Chuyển hướng sang trang Đăng nhập chung và số điện thoại điền sẵn
      setTimeout(() => {
        navigate(`/login?phone=${phone}`);
      }, 1200);
    } catch (err: any) {
      setError(err);
      toast.error(err || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f9] font-sans text-[#566a7f] flex flex-col justify-center">
      <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="bg-white rounded-2xl shadow-[0_4px_24px_0_rgba(67,89,113,0.12)] border border-gray-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
          
          {/* CỘT TRÁI: Brand Showcase & Quyền lợi theo phân hệ */}
          <div className={`lg:col-span-5 text-white p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden transition-all duration-300 ${
            role === 'PARENT'
              ? 'bg-gradient-to-br from-[#696cff] via-[#5f61e6] to-[#4f52d9]'
              : 'bg-gradient-to-br from-[#03c3ec] via-[#02a9cd] to-[#028ba8]'
          }`}>
            <div className="absolute -top-16 -left-16 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-16 -right-16 w-56 h-56 bg-white/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2.5 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20">
                <Sparkles size={15} className="text-amber-300" />
                <span className="text-xs font-semibold tracking-wide text-white uppercase">
                  {role === 'PARENT' ? 'Đăng ký Cổng Phụ Huynh' : 'Đăng ký Cổng Gia Sư'}
                </span>
              </div>

              <div>
                <h1 className="text-2xl lg:text-3xl font-extrabold text-white leading-tight">
                  {role === 'PARENT' 
                    ? 'Tìm gia sư giỏi, theo sát từng bước tiến của con!' 
                    : 'Gia nhập cộng đồng gia sư chất lượng cao toàn quốc!'}
                </h1>
                <p className="text-white/80 text-xs lg:text-sm mt-3 leading-relaxed">
                  {role === 'PARENT'
                    ? 'Đăng ký miễn phí, tạo hồ sơ con và gửi yêu cầu tìm gia sư. Được duyệt gia sư đề xuất và học thử 1 buổi trước khi chốt chính thức.'
                    : 'Cập nhật bằng cấp, thẩm định năng lực và nhận lớp giảng dạy phù hợp. Tiền cọc được hoàn 100% nếu dạy thử không đạt không do lỗi.'}
                </p>
              </div>

              {/* Lợi ích cụ thể theo phân hệ */}
              <div className="space-y-3.5 pt-2">
                {role === 'PARENT' ? (
                  <>
                    <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                        <GraduationCap size={18} className="text-amber-300" />
                      </div>
                      <div>
                        <h2 className="text-xs font-bold text-white">Dạy Thử 1 Buổi</h2>
                        <p className="text-[11px] text-white/75 mt-0.5">
                          Đánh giá trực tiếp phương pháp dạy trước khi quyết định ký hợp đồng học chính thức.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                        <ShieldCheck size={18} className="text-emerald-300" />
                      </div>
                      <div>
                        <h2 className="text-xs font-bold text-white">Đổi Gia Sư Miễn Phí</h2>
                        <p className="text-[11px] text-white/75 mt-0.5">
                          Trung tâm hỗ trợ điều phối đổi gia sư khác ngay lập tức nếu buổi dạy thử chưa đạt yêu cầu.
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                        <ShieldCheck size={18} className="text-emerald-300" />
                      </div>
                      <div>
                        <h2 className="text-xs font-bold text-white">Chính Sách Hoàn Cọc 100%</h2>
                        <p className="text-[11px] text-white/75 mt-0.5">
                          Nếu buổi dạy thử không đạt mà không do lỗi gia sư, hệ thống sẽ tự động hoàn trả 100% tiền cọc.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                        <Award size={18} className="text-amber-300" />
                      </div>
                      <div>
                        <h2 className="text-xs font-bold text-white">Hồ Sơ Năng Lực & Tín Nhiệm</h2>
                        <p className="text-[11px] text-white/75 mt-0.5">
                          Được cấp điểm uy tín Karma, xác minh bằng cấp và ưu tiên nhận các lớp học phí cao.
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="relative z-10 pt-6 mt-6 border-t border-white/15 text-xs text-white/75 flex items-center justify-between">
              <span>Sneat Tutor CRM v2.0</span>
              <Link to="/" className="text-white hover:underline font-semibold">← Về trang chủ</Link>
            </div>
          </div>

          {/* CỘT PHẢI: Form Đăng Ký Phân Hệ */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <div className="max-w-md mx-auto w-full space-y-5">
              
              <div>
                <div className="inline-flex items-center gap-2 mb-1.5">
                  <div className="w-8 h-8 rounded-lg bg-[#696cff] flex items-center justify-center text-white font-extrabold text-sm shadow-[0_2px_4px_0_rgba(105,108,255,0.4)]">
                    S
                  </div>
                  <span className="text-xl font-bold text-[#566a7f] tracking-tight">Sneat Tutor CRM</span>
                </div>
                <h2 className="text-xl font-bold text-[#566a7f]">Tạo tài khoản theo Phân hệ 👋</h2>
                <p className="text-xs text-[#a1acb8] mt-1">
                  Chọn phân hệ bạn muốn tham gia để thiết lập quyền truy cập chính xác
                </p>
              </div>

              {/* Tab Selector Phân Hệ */}
              <div className="grid grid-cols-2 gap-2 bg-[#f5f5f9] p-1.5 rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => { setRole('PARENT'); setError(null); }}
                  className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    role === 'PARENT'
                      ? 'bg-white text-[#696cff] shadow-sm border border-gray-100 ring-2 ring-[#696cff]/20'
                      : 'text-[#697a8d] hover:text-[#566a7f]'
                  }`}
                >
                  <span className="text-base">👩</span>
                  <span>Tôi là Phụ huynh (Tìm gia sư)</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setRole('TUTOR'); setError(null); }}
                  className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    role === 'TUTOR'
                      ? 'bg-white text-[#03c3ec] shadow-sm border border-gray-100 ring-2 ring-[#03c3ec]/20'
                      : 'text-[#697a8d] hover:text-[#566a7f]'
                  }`}
                >
                  <span className="text-base">👨‍🏫</span>
                  <span>Tôi là Gia sư (Nhận lớp)</span>
                </button>
              </div>

              {/* Alert Messages */}
              {error && (
                <div className="p-3 bg-[#ffe0db] border border-[#ff3e1d]/40 rounded-xl text-xs font-semibold text-[#ff3e1d] text-center">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-3.5 bg-[#e8fadf] border border-[#71dd37]/40 rounded-xl text-xs font-semibold text-[#71dd37] flex items-start gap-2">
                  <CheckCircle className="shrink-0 text-[#71dd37] mt-0.5" size={16} />
                  <span>{success}</span>
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                
                {/* 1. Họ và tên */}
                <div>
                  <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-1.5">
                    Họ và tên {role === 'PARENT' ? 'Phụ huynh' : 'Gia sư'}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#a1acb8]">
                      <User size={16} />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Nhập họ và tên"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#d9dee3] rounded-lg text-[#566a7f] placeholder-[#a1acb8] focus:outline-none focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20 transition-all text-sm"
                    />
                  </div>
                </div>

                {/* 2. Số điện thoại */}
                <div>
                  <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-1.5">
                    Số điện thoại đăng nhập
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#a1acb8]">
                      <Phone size={16} />
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="Nhập số điện thoại"
                      value={phone}
                      onChange={(e) => setPhone(sanitizePhone(e.target.value))}
                      onBlur={() => setPhoneTouched(true)}
                      className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-lg text-[#566a7f] placeholder-[#a1acb8] focus:outline-none transition-all text-sm ${
                        phoneError
                          ? 'border-[#ff3e1d] focus:border-[#ff3e1d] focus:ring-2 focus:ring-[#ff3e1d]/20'
                          : 'border-[#d9dee3] focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20'
                      }`}
                    />
                  </div>
                  {phoneError ? (
                    <p className="mt-1 text-[11px] text-[#ff3e1d] font-medium">{phoneError}</p>
                  ) : (
                    <p className="mt-1 text-[11px] text-[#a1acb8]">Dùng để đăng nhập trực tiếp vào Cổng {role === 'PARENT' ? 'Phụ huynh' : 'Gia sư'}</p>
                  )}
                </div>

                {/* 3. Mật khẩu */}
                <div>
                  <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-1.5">
                    Mật khẩu khởi tạo
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#a1acb8]">
                      <Lock size={16} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      maxLength={MAX_PASSWORD_LENGTH}
                      placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() => setPasswordTouched(true)}
                      className={`w-full pl-10 pr-11 py-2.5 bg-white border rounded-lg text-[#566a7f] placeholder-[#a1acb8] focus:outline-none transition-all text-sm ${
                        passwordError
                          ? 'border-[#ff3e1d] focus:border-[#ff3e1d] focus:ring-2 focus:ring-[#ff3e1d]/20'
                          : 'border-[#d9dee3] focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#a1acb8] hover:text-[#566a7f] transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {passwordError && (
                    <p className="mt-1 text-[11px] text-[#ff3e1d] font-medium">{passwordError}</p>
                  )}
                </div>

                {/* Nút Đăng ký */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 mt-2 font-bold rounded-xl text-white shadow-sm transition-all flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50 ${
                    role === 'PARENT' 
                      ? 'bg-[#696cff] hover:bg-[#5f61e6]' 
                      : 'bg-[#03c3ec] hover:bg-[#02a9cd]'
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

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#a1acb8] pt-1">
                <HeartHandshake size={13} className="text-[#696cff]" />
                <span>Miễn phí 100% • Tự động kích hoạt tài khoản</span>
              </div>

              <div className="text-center pt-2 text-xs text-[#697a8d] border-t border-gray-100">
                Đã có tài khoản {role === 'PARENT' ? 'Phụ huynh' : 'Gia sư'}?{' '}
                <Link
                  to={`/login?portal=${role === 'PARENT' ? 'client' : 'tutor'}`}
                  className="font-bold text-[#696cff] hover:text-[#5f61e6] transition-colors"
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