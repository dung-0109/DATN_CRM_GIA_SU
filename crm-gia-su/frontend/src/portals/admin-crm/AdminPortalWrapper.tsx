import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, Lock, Phone, ArrowRight, Loader, Eye, EyeOff, 
  ShieldAlert, Sparkles, Building2, UserCheck, ArrowLeft, Key
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validatePhone, sanitizePhone, MAX_PASSWORD_LENGTH } from '../../utils/validation';
import AdminCRM from './AdminCRM';
import toast from 'react-hot-toast';

export default function AdminPortalWrapper() {
  const { user, login, selectProfile } = useAuth();

  const isStaff = user && ['ADMIN', 'SALES', 'ACADEMIC', 'ACCOUNTANT'].includes(user.role);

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
      const data = await login(phone, password);
      const userRole = data?.user?.role;

      if (!['ADMIN', 'SALES', 'ACADEMIC', 'ACCOUNTANT'].includes(userRole)) {
        toast.error('Từ chối truy cập: Tài khoản không có quyền Quản trị!');
        setError(
          `Tài khoản này là vai trò ${userRole === 'PARENT' ? 'Phụ huynh' : 'Gia sư'}. Cổng /admin chỉ dành riêng cho Ban Quản trị.`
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

  const handleFillDemoAdmin = () => {
    setPhone('0123456789');
    setPassword('admin123');
    setError(null);
    toast.success('Đã điền tài khoản Admin kiểm thử (0123456789 / admin123)');
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 flex flex-col justify-center items-center py-12 px-4 sm:px-6 relative overflow-hidden selection:bg-indigo-500/30 selection:text-indigo-300">
      
      {/* Background glowing effects */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-indigo-600/15 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-cyan-600/15 rounded-full blur-[128px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        
        {/* Top Header & Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 text-white shadow-xl shadow-indigo-500/25 mx-auto mb-2">
            <Building2 size={28} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 text-xs font-semibold backdrop-blur-md">
            <ShieldCheck size={14} className="text-cyan-400" />
            <span>SNEAT CRM • BACK-OFFICE CONTROL</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Cổng Đăng Nhập Quản Trị
          </h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Khu vực giới hạn dành riêng cho Ban Quản Trị, Nhân viên Học vụ, Sales & Kế toán trung tâm.
          </p>
        </div>

        {/* Card Form */}
        <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-7 shadow-2xl space-y-5">
          
          {error && (
            <div className="p-3.5 bg-rose-950/60 border border-rose-700/50 rounded-2xl text-xs font-semibold text-rose-300 animate-in fade-in flex items-start gap-2">
              <ShieldAlert size={16} className="shrink-0 text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Số điện thoại Admin
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Phone size={16} />
                </span>
                <input
                  type="tel"
                  value={phone}
                  maxLength={11}
                  onChange={(e) => setPhone(sanitizePhone(e.target.value))}
                  onBlur={() => setPhoneTouched(true)}
                  placeholder="0123456789"
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border rounded-xl text-white placeholder-slate-600 focus:outline-none transition-all text-sm font-mono ${
                    livePhoneError
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
                  }`}
                />
              </div>
              {livePhoneError && (
                <p className="mt-1 text-[11px] text-rose-400 font-medium">{livePhoneError}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Mật khẩu Quản trị
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Key size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  maxLength={MAX_PASSWORD_LENGTH}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 active:scale-[0.99] text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50 mt-2"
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

          {/* Quick Demo Fill */}
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Tài khoản mẫu: <code className="text-indigo-400">0123456789</code></span>
            <button
              type="button"
              onClick={handleFillDemoAdmin}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Điền nhanh
            </button>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Chuyển sang Cổng Đăng nhập Phụ huynh & Gia sư</span>
          </Link>
        </div>

      </div>
    </div>
  );
}
