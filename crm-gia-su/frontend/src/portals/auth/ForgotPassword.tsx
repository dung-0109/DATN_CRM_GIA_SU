import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AnimatedStudyBackground from '../../components/AnimatedStudyBackground';
import ThemeToggle from '../../components/ThemeToggle';
import { Mail, CheckCircle, ArrowLeft, ArrowRight, Loader, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { validatePhone } from '../../utils/validation';

function extractErrMessage(err: any, fallback: string): string {
  const msg = err?.response?.data?.message;
  if (Array.isArray(msg) && msg.length > 0) return String(msg[0]);
  if (typeof msg === 'string' && msg.trim()) return msg;
  return fallback;
}

export default function ForgotPassword() {
  const [step, setStep] = useState<1 | 2>(1);
  const [identifier, setIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const validateIdentifierInput = (raw: string): string | null => {
    const trimmed = raw.trim();
    if (!trimmed) return 'Vui lòng nhập Email hoặc Số điện thoại đã đăng ký';
    if (trimmed.includes('@')) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? null : 'Địa chỉ Email không hợp lệ';
    }
    const normalized = trimmed.replace(/\D/g, '');
    const phone = normalized.startsWith('84') && normalized.length === 11 ? `0${normalized.slice(2)}` : normalized;
    return validatePhone(phone);
  };

  const normalizeIdentifier = (raw: string): string => {
    const trimmed = raw.trim();
    if (trimmed.includes('@')) return trimmed.toLowerCase();
    const digits = trimmed.replace(/\D/g, '');
    return digits.startsWith('84') && digits.length === 11 ? `0${digits.slice(2)}` : digits;
  };

  const requestResetOtp = async () => {
    const idErr = validateIdentifierInput(identifier);
    if (idErr) {
      setError(idErr);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const normalized = normalizeIdentifier(identifier);
      const res = await api.post('/api/v1/auth/forgot-password', { identifier: normalized });
      setOtpNotice(
        res.data?.message ||
          'Nếu tài khoản tồn tại và đã liên kết Email, mã OTP 6 chữ số đã được gửi về hộp thư (hiệu lực 5 phút).',
      );
      setResendCooldown(Number(res.data?.resendAfterSeconds || 60));
      setStep(2);
    } catch (err: any) {
      setError(extractErrMessage(err, 'Gửi mã OTP thất bại'));
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestResetOtp();
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Mã OTP phải gồm đúng 6 chữ số');
      return;
    }
    if (newPassword.trim().length < 6 || newPassword.length > 30) {
      setError('Mật khẩu mới phải từ 6 đến 30 ký tự và không chỉ chứa khoảng trắng');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/api/v1/auth/reset-password', {
        identifier: normalizeIdentifier(identifier),
        otp: otpCode.trim(),
        newPassword,
      });
      setSuccess(res.data?.message || 'Đặt lại mật khẩu thành công!');
      window.setTimeout(() => navigate('/login', { replace: true }), 1500);
    } catch (err: any) {
      setError(extractErrMessage(err, 'Đặt lại mật khẩu thất bại'));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f9] font-sans text-[#566a7f] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      <AnimatedStudyBackground intensity="vivid" />
      <div className="fixed top-4 right-4 z-30">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md relative z-10">
        <div className="bg-white rounded-xl shadow-[0_2px_14px_0_rgba(67,89,113,0.1)] border border-gray-100 p-8 space-y-6">
          {/* Brand Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 mb-2">
              <div className="w-10 h-10 rounded-xl bg-[#696cff] flex items-center justify-center text-white font-extrabold text-lg shadow-[0_2px_4px_0_rgba(105,108,255,0.4)]">
                E
              </div>
              <span className="text-2xl font-bold text-[#566a7f] tracking-tight">EduMatch</span>
            </div>
            <h2 className="text-xl font-bold text-[#566a7f]">Quên mật khẩu?</h2>
            <p className="text-xs text-[#a1acb8]">
              Nhập Email hoặc Số điện thoại đã đăng ký để nhận mã OTP 6 số qua Email
            </p>
          </div>

          {/* Steps Indicator */}
          <div className="flex items-center justify-center gap-3">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                step === 1
                  ? 'bg-[#696cff] text-white shadow-sm'
                  : 'bg-[#e8fadf] text-[#71dd37]'
              }`}
            >
              {step === 1 ? '1' : <CheckCircle size={14} />}
            </div>
            <div className={`h-1 w-12 rounded-full ${step === 2 ? 'bg-[#71dd37]' : 'bg-gray-200'}`} />
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                step === 2
                  ? 'bg-[#696cff] text-white shadow-sm'
                  : 'bg-gray-100 text-[#a1acb8]'
              }`}
            >
              2
            </div>
          </div>

          {error && (
            <div className="p-3.5 bg-[#ffe0db] border border-[#ff3e1d]/40 rounded-lg text-xs font-semibold text-[#ff3e1d] text-center">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3.5 bg-[#e8fadf] border border-[#71dd37]/40 rounded-lg text-xs font-semibold text-[#71dd37] flex items-start gap-2">
              <CheckCircle className="shrink-0 text-[#71dd37] mt-0.5" size={16} />
              <span>{success}</span>
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-2">
                  Email hoặc Số điện thoại đăng ký
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#a1acb8]">
                    <Mail size={16} />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="VD: email@gmail.com hoặc 0912345678"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#d9dee3] rounded-lg text-[#566a7f] placeholder-[#a1acb8] focus:outline-none focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20 transition-all text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#696cff] hover:bg-[#5f61e6] active:bg-[#595cd9] disabled:opacity-50 text-white font-bold rounded-lg shadow-[0_2px_4px_0_rgba(105,108,255,0.4)] transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                {loading ? <Loader size={18} className="animate-spin" /> : <><span>Gửi mã OTP qua Email</span> <ArrowRight size={16} /></>}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              {otpNotice && (
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg text-[11px] text-indigo-800 leading-relaxed">
                  {otpNotice}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-2">
                  Mã OTP xác nhận (6 chữ số)
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Nhập mã OTP (6 số)"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-4 py-2.5 bg-white border border-[#d9dee3] rounded-lg text-[#566a7f] placeholder-[#a1acb8] focus:outline-none focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20 transition-all text-sm font-mono tracking-widest text-center text-base"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setStep(1);
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-slate-800 cursor-pointer disabled:opacity-50"
                >
                  <ArrowLeft size={13} /> Đổi Email / SĐT
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || loading}
                  onClick={requestResetOtp}
                  className="inline-flex items-center gap-1 font-bold text-[#696cff] hover:text-[#5f61e6] disabled:text-slate-400 cursor-pointer disabled:cursor-default"
                >
                  <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                  {resendCooldown > 0 ? `Gửi lại sau ${resendCooldown}s` : 'Gửi lại mã OTP'}
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-2">
                  Mật khẩu mới (6–30 ký tự)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  maxLength={30}
                  placeholder="Nhập mật khẩu mới"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#d9dee3] rounded-lg text-[#566a7f] placeholder-[#a1acb8] focus:outline-none focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20 transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#566a7f] uppercase tracking-wider mb-2">
                  Xác nhận lại mật khẩu
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  maxLength={30}
                  placeholder="Nhập lại mật khẩu mới"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#d9dee3] rounded-lg text-[#566a7f] placeholder-[#a1acb8] focus:outline-none focus:border-[#696cff] focus:ring-2 focus:ring-[#696cff]/20 transition-all text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading || Boolean(success)}
                className="w-full py-2.5 bg-[#696cff] hover:bg-[#5f61e6] active:bg-[#595cd9] disabled:opacity-50 text-white font-bold rounded-lg shadow-[0_2px_4px_0_rgba(105,108,255,0.4)] transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                {loading ? <Loader size={18} className="animate-spin" /> : <span>Đổi mật khẩu mới</span>}
              </button>
            </form>
          )}

          <div className="text-center pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#696cff] hover:text-[#5f61e6] transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Quay lại trang đăng nhập</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
