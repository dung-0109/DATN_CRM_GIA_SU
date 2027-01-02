import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AnimatedStudyBackground from '../components/AnimatedStudyBackground';
import ThemeToggle from '../components/ThemeToggle';
import {
  Sparkles,
  ShieldCheck,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  Clock,
  Award,
  Zap,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Briefcase,
  DollarSign,
  Star,
  MapPin,
  BookOpen,
  Quote,
  Menu,
  X,
  Activity,
  Target,
  FileSpreadsheet,
  Calendar,
  TrendingUp,
} from 'lucide-react';

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const UNIVERSITIES = [
  'ĐH Sư Phạm Hà Nội',
  'ĐH Bách Khoa Hà Nội',
  'ĐH Ngoại Thương',
  'ĐH Quốc Gia Hà Nội',
  'ĐH Kinh Tế Quốc Dân',
  'ĐH Y Hà Nội',
  'Học Viện Ngoại Giao',
];

const FEATURED_TUTORS = [
  {
    name: 'Lê Minh Tuấn',
    role: 'ĐH Bách Khoa Hà Nội',
    subject: 'Toán & Vật Lý THPT',
    rating: '4.9',
    classesCount: 18,
    karma: 115,
    area: 'Cầu Giấy, Đống Đa',
    badge: 'Top Uy Tín',
    photo: '/images/tutor-1.jpg',
  },
  {
    name: 'Phạm Thu Hà',
    role: 'ĐH Sư Phạm Hà Nội',
    subject: 'Tiếng Anh & IELTS',
    rating: '5.0',
    classesCount: 24,
    karma: 128,
    area: 'Thanh Xuân, Hà Đông',
    badge: 'Xác thực KYC',
    photo: '/images/tutor-2.jpg',
  },
  {
    name: 'Trần Quốc Huy',
    role: 'ĐH Ngoại Thương',
    subject: 'Toán & Tiếng Anh THCS',
    rating: '4.8',
    classesCount: 11,
    karma: 108,
    area: 'Ba Đình, Tây Hồ',
    badge: 'Xác thực KYC',
    photo: '/images/tutor-3.jpg',
  },
];

const OPEN_CLASSES = [
  {
    subject: 'Toán Lớp 9 • Ôn thi vào 10',
    mode: 'Tại nhà',
    area: 'Quận Cầu Giấy, Hà Nội',
    fee: '250.000đ',
    deposit: '800.000đ',
    schedule: '2 buổi/tuần • Tối T3, T5',
  },
  {
    subject: 'Tiếng Anh Lớp 5 • Phát âm',
    mode: 'Tại nhà',
    area: 'Quận Thanh Xuân, Hà Nội',
    fee: '220.000đ',
    deposit: '704.000đ',
    schedule: '2 buổi/tuần • Tối T2, T6',
  },
  {
    subject: 'Vật Lý Lớp 11 • Cơ bản',
    mode: 'Online',
    area: 'Học qua Zoom / Google Meet',
    fee: '200.000đ',
    deposit: '640.000đ',
    schedule: '2 buổi/tuần • Tối T4, CN',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Gia sư được xác minh hồ sơ rõ ràng. Sau buổi học thử, con mình hợp tác ngay và điểm Toán tăng lên 8.5 chỉ sau 1 học kỳ.',
    author: 'Chị Minh Anh',
    role: 'Phụ huynh • Bé Gia Bảo (Lớp 8)',
    initials: 'MA',
    avatarCls: 'from-indigo-500 to-violet-500',
  },
  {
    quote:
      'Quy trình nhận lớp và bảo vệ quyền lợi gia sư rất rõ ràng. Khi không chốt được lớp do yếu tố khách quan là được hoàn cọc 100% về tài khoản.',
    author: 'Lê Minh Tuấn',
    role: 'Gia sư Toán - Lý • ĐH Bách Khoa',
    initials: 'MT',
    avatarCls: 'from-sky-500 to-cyan-500',
  },
  {
    quote:
      'Mỗi buổi học đều có nhật ký và điểm danh rõ ràng, mình đi làm bận vẫn theo dõi sát tiến độ học và đối soát cuối tháng dễ dàng.',
    author: 'Chị Thu Trang',
    role: 'Phụ huynh • Bé Minh Châu (Lớp 5)',
    initials: 'TT',
    avatarCls: 'from-emerald-500 to-teal-500',
  },
];

const FAQS = [
  {
    q: 'Phụ huynh có mất phí khi đăng ký tìm gia sư không?',
    a: 'Hoàn toàn KHÔNG. Phụ huynh tạo yêu cầu và cho con học thử 1 buổi hoàn toàn miễn phí trước khi quyết định học chính thức.',
  },
  {
    q: 'Học phí hàng tháng đóng cho trung tâm hay trực tiếp cho gia sư?',
    a: 'Phụ huynh thanh toán học phí trực tiếp cho gia sư vào cuối tháng theo số buổi học thực tế. Hệ thống tự động tổng hợp bảng đối soát buổi học từng tháng minh bạch cho hai bên.',
  },
  {
    q: '[Dành cho Gia sư] Tiền cọc nhận lớp được bảo vệ như thế nào?',
    a: 'Khoản cọc nhận lớp chỉ áp dụng duy nhất cho tháng đầu tiên. Nếu buổi dạy thử không đi đến lớp chính thức do nguyên nhân khách quan (không phải lỗi gia sư), trung tâm lập phiếu hoàn cọc 100% về tài khoản ngân hàng đã đăng ký của gia sư.',
  },
  {
    q: 'Nếu học sinh hoặc gia sư bận đột xuất thì xử lý thế nào?',
    a: 'Hai bên gửi đơn báo nghỉ ngay trên hệ thống và có thể chọn nghỉ có dạy bù (kèm đề xuất lịch bù mới) hoặc nghỉ không dạy bù để đối soát đúng số buổi thực tế cuối tháng.',
  },
  {
    q: 'Tôi đăng nhập vào hệ thống như thế nào?',
    a: 'Bấm nút Đăng nhập ở góc trên màn hình, điền số điện thoại và mật khẩu. Hệ thống tự động đưa bạn vào đúng không gian làm việc của Phụ huynh hoặc Gia sư.',
  },
];

const NAV_ITEMS = [
  { href: '#highlights', label: 'Điểm Nổi Bật' },
  { href: '#showcase', label: 'Gia Sư & Lớp' },
  { href: '#benefits', label: 'Quyền Lợi' },
  { href: '#workflow', label: 'Quy Trình' },
  { href: '#testimonials', label: 'Đánh Giá' },
  { href: '#faq', label: 'Hỏi Đáp' },
];

export default function LandingPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'PARENT' | 'TUTOR'>('PARENT');
  const [showcaseTab, setShowcaseTab] = useState<'TUTORS' | 'CLASSES'>('TUTORS');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [featuredReviews, setFeaturedReviews] = useState<any[]>([]);

  useEffect(() => {
    api
      .get('/api/v1/crm/public/reviews?limit=6')
      .then((res) => {
        if (Array.isArray(res.data)) setFeaturedReviews(res.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'smooth';
    return () => {
      html.style.scrollBehavior = prev;
    };
  }, []);

  const getUserPortalLink = () => {
    if (!user) return '/login';
    if (user.role === 'PARENT') return '/client';
    if (user.role === 'TUTOR') return '/tutor';
    return '/admin';
  };

  const getUserPortalTitle = () => {
    if (!user) return 'Vào Hệ Thống';
    if (user.role === 'PARENT') return 'Trang Phụ huynh';
    if (user.role === 'TUTOR') return 'Trang Gia sư';
    return 'Trang Quản trị';
  };

  const parentCtaLink = user ? getUserPortalLink() : '/register?role=PARENT';
  const tutorCtaLink = user ? getUserPortalLink() : '/register?role=TUTOR';

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-700 flex flex-col justify-between selection:bg-indigo-500/20 selection:text-indigo-700 overflow-x-hidden relative">
      {/* Nền học tập động đồng bộ toàn trang */}
      <AnimatedStudyBackground intensity="soft" position="fixed" showIcons={true} />

      {/* 1. Floating Pill Header */}
      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3">
        <div className="max-w-[1360px] mx-auto bg-white/85 backdrop-blur-xl border border-slate-200/80 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.06)] px-4 sm:px-6 py-2.5 flex justify-between items-center gap-4">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center text-white font-black text-lg shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              E
            </div>
            <div className="leading-none">
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
                EduMatch
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wider text-indigo-500 mt-0.5">
                Nền tảng gia sư 1-1
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-indigo-700 hover:bg-white transition-all whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={getUserPortalLink()}
                  className="px-3.5 sm:px-4 py-2 bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-500 hover:to-sky-400 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5 whitespace-nowrap"
                >
                  <UserIcon size={14} />
                  <span>{getUserPortalTitle()}</span>
                  <ArrowRight size={13} className="hidden sm:inline" />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Đăng xuất"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-slate-700 hover:text-indigo-600 hover:bg-slate-100 text-xs font-bold rounded-xl transition-all"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-500 hover:to-sky-400 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-500/20 transition-all"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Mở menu điều hướng"
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 max-w-[1360px] mx-auto bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-200/80 shadow-xl p-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
              >
                {item.label}
              </a>
            ))}
            {!user && (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-center border border-slate-200 rounded-xl text-xs font-bold text-slate-700 bg-white"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-center rounded-xl text-xs font-bold text-white bg-indigo-600"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* 2. Hero Section — Editorial Split + Interactive Smart Matching Preview */}
      <section className="relative overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-20 px-4 sm:px-8 -mt-16 z-10">
        <div className="max-w-[1360px] mx-auto pt-16 sm:pt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-indigo-100 shadow-sm text-xs font-bold text-indigo-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Hệ thống Kết nối & Quản trị Gia sư 1-1</span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[54px] font-black text-slate-900 tracking-tight leading-[1.12]">
              Tìm gia sư chuẩn,{' '}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 bg-clip-text text-transparent">
                  an tâm từng buổi học
                </span>
                <svg
                  className="w-full h-3 absolute -bottom-1.5 left-0 text-indigo-300/70"
                  viewBox="0 0 280 12"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 9C65 2 215 2 278 9"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              100% gia sư xác minh hồ sơ KYC trước khi nhận lớp. Con được học thử 1 buổi miễn phí, phụ huynh thanh toán học phí trực tiếp cho gia sư và theo dõi tiến độ từng buổi ngay trên điện thoại.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <Link
                to={parentCtaLink}
                className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-500 hover:to-sky-400 text-white font-extrabold rounded-2xl shadow-xl shadow-indigo-500/25 transition-all text-sm flex items-center justify-center gap-2 group"
              >
                <GraduationCap size={18} />
                <span>{user ? getUserPortalTitle() : 'Tìm gia sư cho con'}</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>

              {!user && (
                <Link
                  to={tutorCtaLink}
                  className="w-full sm:w-auto px-7 py-3.5 bg-white hover:bg-slate-50 text-slate-900 border border-slate-200/90 font-extrabold rounded-2xl shadow-sm transition-all text-sm flex items-center justify-center gap-2"
                >
                  <Briefcase size={17} className="text-indigo-600" />
                  <span>Đăng ký làm gia sư</span>
                </Link>
              )}
            </div>

            {/* Clean inline trust bar */}
            <div className="pt-4 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-lg mx-auto lg:mx-0 text-left">
              {[
                { val: '100%', label: 'Hồ sơ xác thực KYC' },
                { val: '1 buổi', label: 'Học thử miễn phí' },
                { val: '100%', label: 'Minh bạch học phí' },
                { val: '24/7', label: 'Nhật ký & đối soát' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-lg sm:text-xl font-black text-slate-900 font-mono leading-none">
                    {stat.val}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Layered Collage: Photo + Mini CRM Smart Matching Card */}
          <div className="lg:col-span-6 relative pb-10 sm:pb-8">
            <div className="relative mx-auto max-w-lg lg:max-w-none lg:pl-6">
              <div className="rounded-[2rem] overflow-hidden shadow-[0_30px_70px_-20px_rgba(15,23,42,0.28)] border-[6px] border-white bg-white">
                <img
                  src="/images/hero-tutor.jpg"
                  alt="Gia sư hướng dẫn học sinh 1-1"
                  className="w-full h-[300px] sm:h-[410px] object-cover"
                />
              </div>

              {/* Top-Right KYC Badge */}
              <div className="bg-white/95 backdrop-blur-md rounded-2xl px-4 py-2.5 shadow-xl border border-slate-100 flex items-center gap-2.5 absolute -top-4 right-2 sm:-right-2 animate-float-delayed">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck size={18} />
                </div>
                <div className="text-left">
                  <div className="text-xs font-extrabold text-slate-900">Đã xác minh KYC</div>
                  <div className="text-[10px] text-slate-500">CCCD, thẻ SV &amp; bằng cấp</div>
                </div>
              </div>

              {/* Bottom-Left Smart Matching Preview Card */}
              <div className="bg-slate-900/95 backdrop-blur-xl text-white rounded-2xl p-4 shadow-2xl border border-white/10 w-[265px] sm:w-[295px] absolute -bottom-2 left-1 sm:-left-2 animate-float text-left space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    <Sparkles size={12} /> Gợi ý Smart Matching
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black font-mono">
                    96% phù hợp
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-400 flex items-center justify-center font-black text-xs shrink-0">
                    MT
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">GS. Lê Minh Tuấn</div>
                    <div className="text-[10px] text-slate-300 truncate">Toán Lớp 9 • Cầu Giấy • 4.9★</div>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
                  <div className="w-[96%] h-full bg-gradient-to-r from-indigo-400 to-emerald-400 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* University Trust Marquee */}
      <div className="relative z-10 border-y border-slate-200/80 bg-white/90 backdrop-blur-sm py-4 overflow-hidden">
        <div className="animate-marquee items-center gap-10">
          {[...UNIVERSITIES, ...UNIVERSITIES].map((uni, i) => (
            <div
              key={i}
              className="flex items-center gap-2 text-xs font-bold text-slate-400 whitespace-nowrap px-4 tracking-wide"
            >
              <GraduationCap size={15} className="text-indigo-400 shrink-0" />
              <span>{uni}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Bento Grid — Điểm Khác Biệt Nổi Bật */}
      <section id="highlights" className="relative z-10 py-14 sm:py-16 px-4 sm:px-8 max-w-[1360px] mx-auto w-full space-y-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                <Sparkles size={13} /> Công nghệ vận hành khác biệt
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Không chỉ là nơi đăng tin tìm gia sư
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md">
              Toàn bộ hành trình từ ghép lớp, dạy thử, điểm danh, xin nghỉ bù đến đối soát cuối tháng đều được số hóa minh bạch.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Card 1: Smart Matching (7 cols) */}
          <Reveal className="lg:col-span-7">
            <div className="h-full bg-white rounded-[1.75rem] border border-slate-200/80 p-6 sm:p-8 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Target size={22} />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Ghép gia sư đa tiêu chí (Smart Matching)
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-lg leading-relaxed">
                  Tự động chấm điểm và xếp hạng ứng viên theo độ khớp môn học, khu vực di chuyển, lịch rảnh trùng khớp và uy tín thực tế.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-slate-50/90 border border-slate-100 rounded-2xl p-4">
                {[
                  { label: 'Môn & khối', pct: 30, bar: 'bg-indigo-600' },
                  { label: 'Lịch rảnh', pct: 25, bar: 'bg-violet-500' },
                  { label: 'Khu vực', pct: 15, bar: 'bg-sky-500' },
                  { label: 'Tiêu chí GS', pct: 15, bar: 'bg-amber-500' },
                  { label: 'Uy tín Karma', pct: 15, bar: 'bg-emerald-500' },
                ].map((m) => (
                  <div key={m.label} className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-600">{m.label}</span>
                      <span className="text-slate-900 font-mono">{m.pct}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${Math.min(100, m.pct * 3)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Card 2: Karma Score Dark Showcase (5 cols) */}
          <Reveal delay={80} className="lg:col-span-5">
            <div className="h-full bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-[1.75rem] p-6 sm:p-8 shadow-xl flex flex-col justify-between gap-6 relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-indigo-500/25 blur-3xl pointer-events-none" />
              <div className="relative z-10 space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-300/30 text-amber-300 flex items-center justify-center">
                  <Award size={22} />
                </div>
                <h3 className="text-xl font-extrabold">Điểm tín nhiệm Karma</h3>
                <p className="text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
                  Ghi nhận lịch sử đúng giờ, đánh giá 5 sao và mức độ ổn định để tự động ưu tiên gia sư uy tín nhận lớp tốt.
                </p>
              </div>
              <div className="relative z-10 bg-white/10 border border-white/15 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Hạng Uy Tín</div>
                  <div className="text-2xl font-black font-mono mt-0.5">
                    115<span className="text-sm font-bold text-indigo-200/80">/150 điểm</span>
                  </div>
                  <div className="text-[11px] text-indigo-100/80 mt-0.5 inline-flex items-center gap-1">
                    <TrendingUp size={12} className="text-emerald-300" /> +5 điểm mỗi lớp dạy thử đạt
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-emerald-400/20 border border-emerald-300/30 text-emerald-200 text-xs font-bold shrink-0">
                  Ưu tiên nhận lớp
                </span>
              </div>
            </div>
          </Reveal>

          {/* Card 3: Session & Deposit Reconciliation (7 cols) */}
          <Reveal delay={120} className="lg:col-span-7">
            <div className="h-full bg-gradient-to-br from-emerald-50/80 via-white to-sky-50/70 rounded-[1.75rem] border border-emerald-200/70 p-6 sm:p-8 shadow-sm hover:shadow-xl transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-md">
                <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <FileSpreadsheet size={22} />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Đối soát buổi học &amp; học phí minh bạch
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Phụ huynh thanh toán học phí trực tiếp cho gia sư vào cuối tháng. Hệ thống tự động lưu nhật ký, điểm danh từng buổi và tổng hợp bảng đối soát chính xác cho cả hai bên.
                </p>
              </div>
              <div className="w-full sm:w-56 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-2.5 shrink-0 text-xs">
                <div className="flex items-center justify-between text-slate-400 font-semibold">
                  <span className="inline-flex items-center gap-1"><Calendar size={12} /> Đối soát tháng</span>
                  <span className="text-emerald-600 font-bold">Đã khớp</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Buổi xác nhận</span>
                  <strong className="font-mono text-slate-800">12 buổi</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Nghỉ dạy bù</span>
                  <strong className="font-mono text-amber-600">1 buổi</strong>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between font-bold">
                  <span className="text-slate-700">Học phí dự kiến</span>
                  <span className="text-emerald-600 font-mono">2.400.000đ</span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Card 4: Class Health Warning (5 cols) */}
          <Reveal delay={160} className="lg:col-span-5">
            <div className="h-full bg-white rounded-[1.75rem] border border-slate-200/80 p-6 sm:p-8 shadow-sm hover:shadow-xl hover:border-rose-200 transition-all flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Activity size={22} />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Cảnh báo sớm sức khỏe lớp
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Tự động nhận diện lớp gián đoạn lịch, điểm đánh giá giảm hoặc khiếu nại để đội ngũ chăm sóc kịp thời hỗ trợ.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                <div className="py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1" /> Ổn định
                </div>
                <div className="py-2.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-100">
                  <span className="inline-block w-2 h-2 rounded-full bg-amber-500 mr-1" /> Chú ý
                </div>
                <div className="py-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-100">
                  <span className="inline-block w-2 h-2 rounded-full bg-rose-500 mr-1" /> Rủi ro
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Showcase: Gia sư tiêu biểu & Lớp đang tuyển */}
      <section id="showcase" className="relative z-10 py-14 px-4 sm:px-8 max-w-[1360px] mx-auto w-full space-y-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                Đội ngũ & Cơ hội nhận lớp
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Gia sư tiêu biểu & lớp mới
              </h2>
            </div>

            <div className="inline-flex bg-slate-200/70 p-1 rounded-2xl border border-slate-200 w-fit">
              <button
                type="button"
                onClick={() => setShowcaseTab('TUTORS')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  showcaseTab === 'TUTORS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'
                }`}
              >
                Gia sư tiêu biểu
              </button>
              <button
                type="button"
                onClick={() => setShowcaseTab('CLASSES')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  showcaseTab === 'CLASSES' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Lớp đang tuyển
              </button>
            </div>
          </div>
        </Reveal>

        {showcaseTab === 'TUTORS' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_TUTORS.map((tutor, idx) => (
              <Reveal key={tutor.name} delay={idx * 90}>
                <div className="bg-white rounded-[1.75rem] border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={tutor.photo}
                      alt={tutor.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-indigo-700 text-[11px] font-bold shadow-sm">
                      <ShieldCheck size={12} /> {tutor.badge}
                    </span>
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/75 backdrop-blur-sm text-amber-400 text-xs font-bold">
                      <Star size={12} className="fill-amber-400" /> {tutor.rating}
                    </span>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <h3 className="font-extrabold text-lg leading-tight">{tutor.name}</h3>
                      <p className="text-xs text-slate-200">{tutor.role}</p>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold">
                        <BookOpen size={13} /> {tutor.subject}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                        <MapPin size={13} className="text-slate-400" /> {tutor.area}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">
                        <strong className="text-slate-800">{tutor.classesCount}</strong> lớp • Karma{' '}
                        <strong className="text-indigo-600">{tutor.karma}</strong>
                      </span>
                      <Link
                        to={parentCtaLink}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
                      >
                        Mời dạy thử <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {OPEN_CLASSES.map((cls, idx) => (
              <Reveal key={cls.subject} delay={idx * 90}>
                <div className="bg-white rounded-[1.75rem] border border-slate-200/80 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between gap-5 h-full">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          cls.mode === 'Online'
                            ? 'bg-sky-50 text-sky-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {cls.mode}
                      </span>
                      <span className="text-sm font-black text-emerald-600 font-mono">
                        {cls.fee}/buổi
                      </span>
                    </div>
                    <h3 className="font-extrabold text-slate-900 text-base leading-snug">
                      {cls.subject}
                    </h3>
                    <div className="space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-slate-400 shrink-0" />
                        <span>{cls.area}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-slate-400 shrink-0" />
                        <span>{cls.schedule}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ShieldCheck size={14} className="text-amber-500 shrink-0" />
                        <span>Cọc nhận lớp (tháng đầu): <strong className="font-mono">{cls.deposit}</strong></span>
                      </div>
                    </div>
                  </div>
                  <Link
                    to={tutorCtaLink}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold text-center transition-colors block"
                  >
                    Ứng tuyển nhận lớp
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* 5. Dual-Role Benefits */}
      <section id="benefits" className="relative z-10 py-12 px-4 sm:px-8 max-w-[1360px] mx-auto w-full">
        <Reveal>
          <div className="bg-white rounded-[2rem] border border-slate-200/80 shadow-sm p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 relative">
              <div className="rounded-3xl overflow-hidden shadow-lg">
                <img
                  src="/images/benefit-visual.jpg"
                  alt="Phụ huynh và học sinh theo dõi tiến độ học tập"
                  className="w-full h-[290px] sm:h-[380px] object-cover"
                />
              </div>
              <div className="bg-white/95 backdrop-blur-md border border-slate-100 rounded-2xl shadow-lg px-4 py-2.5 flex items-center gap-2.5 absolute bottom-4 left-4 right-4 sm:right-auto">
                <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
                <div className="text-xs">
                  <div className="font-bold text-slate-900">Phụ huynh chủ động 100%</div>
                  <div className="text-[11px] text-slate-500">Duyệt hồ sơ & xem nhật ký sau mỗi buổi</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                    Quyền lợi hai phía
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
                    Thiết kế cân bằng cho cả 2 vai trò
                  </h2>
                </div>
                <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 w-fit shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('PARENT')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'PARENT' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Phụ huynh
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('TUTOR')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'TUTOR' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Gia sư
                  </button>
                </div>
              </div>

              {activeTab === 'PARENT' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { icon: ShieldCheck, accent: 'border-t-indigo-500', bg: 'bg-indigo-50 text-indigo-600', title: 'Kiểm duyệt KYC 100%', desc: 'Thẩm định CCCD, thẻ sinh viên / bằng cấp rõ ràng trước khi đề xuất.' },
                    { icon: CheckCircle2, accent: 'border-t-emerald-500', bg: 'bg-emerald-50 text-emerald-600', title: 'Học thử 1 buổi miễn phí', desc: 'Chỉ chốt lớp chính thức khi gia đình thực sự hài lòng.' },
                    { icon: Clock, accent: 'border-t-amber-500', bg: 'bg-amber-50 text-amber-600', title: 'Nhật ký từng buổi học', desc: 'Điểm danh, nhận xét bài tập và đối soát cuối tháng rõ ràng.' },
                    { icon: Sparkles, accent: 'border-t-violet-500', bg: 'bg-violet-50 text-violet-600', title: 'Hỗ trợ đổi gia sư', desc: 'Bảo hành và điều phối người mới nếu chưa phù hợp.' },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className={`p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 border-t-4 ${item.accent} space-y-2`}
                    >
                      <div className={`w-9 h-9 rounded-xl ${item.bg} flex items-center justify-center`}>
                        <item.icon size={18} />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { icon: Briefcase, accent: 'border-t-sky-500', bg: 'bg-sky-50 text-sky-600', title: 'Nguồn lớp đa dạng', desc: 'Dễ dàng lọc lớp theo môn, hình thức Online/Offline và học phí.' },
                    { icon: DollarSign, accent: 'border-t-emerald-500', bg: 'bg-emerald-50 text-emerald-600', title: 'Bảo vệ cọc 100%', desc: 'Hoàn cọc minh bạch nếu dạy thử không đạt do khách quan.' },
                    { icon: Award, accent: 'border-t-amber-500', bg: 'bg-amber-50 text-amber-600', title: 'Tích điểm uy tín Karma', desc: 'Điểm Karma & 5 sao giúp ưu tiên xuất hiện khi ghép lớp.' },
                    { icon: Zap, accent: 'border-t-indigo-500', bg: 'bg-indigo-50 text-indigo-600', title: 'Đối soát buổi học & cọc', desc: 'Tổng hợp buổi dạy tháng & quản lý ký quỹ, hoàn cọc rõ ràng.' },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className={`p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 border-t-4 ${item.accent} space-y-2`}
                    >
                      <div className={`w-9 h-9 rounded-xl ${item.bg} flex items-center justify-center`}>
                        <item.icon size={18} />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 6. Timeline Workflow */}
      <section id="workflow" className="relative z-10 py-14 sm:py-16 bg-white/85 backdrop-blur-sm border-y border-slate-200/80">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 space-y-10">
          <Reveal>
            <div className="text-center space-y-2 max-w-xl mx-auto">
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                Đơn giản & rõ ràng
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Quy trình 4 bước minh bạch
              </h2>
            </div>
          </Reveal>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-indigo-200 via-sky-200 to-emerald-200 pointer-events-none" />
            {[
              { step: '01', title: 'Đăng & Ghép lớp', desc: 'Phụ huynh gửi yêu cầu miễn phí, hệ thống gợi ý và đề xuất gia sư phù hợp nhất.', color: 'from-indigo-600 to-indigo-500' },
              { step: '02', title: 'Xác nhận & Kết nối', desc: 'Phụ huynh duyệt hồ sơ, gia sư xác nhận nhận lớp để mở khóa liên hệ và hẹn lịch thử.', color: 'from-blue-600 to-sky-500' },
              { step: '03', title: 'Học thử 1 buổi', desc: 'Kiểm tra năng lực học sinh & đánh giá mức độ phù hợp phương pháp giảng dạy.', color: 'from-sky-500 to-cyan-500' },
              { step: '04', title: 'Học chính thức', desc: 'Chốt thời khóa biểu cố định, đối soát buổi học từng tháng và hỗ trợ đổi gia sư nếu cần.', color: 'from-emerald-500 to-teal-500' },
            ].map((item, idx) => (
              <Reveal key={item.step} delay={idx * 80}>
                <div className="relative z-10 p-6 bg-slate-50/90 hover:bg-white rounded-3xl border border-slate-200/80 hover:shadow-lg transition-all h-full space-y-3">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${item.color} text-white font-black font-mono text-sm flex items-center justify-center shadow-md`}
                  >
                    {item.step}
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Testimonials */}
      <section id="testimonials" className="relative z-10 py-14 px-4 sm:px-8 max-w-[1360px] mx-auto w-full space-y-8">
        <Reveal>
          <div className="text-center space-y-1.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Trải nghiệm thực tế
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Phụ huynh & gia sư nói gì?
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(featuredReviews.length > 0
            ? featuredReviews.map((rev, idx) => {
                const palettes = [
                  'from-indigo-500 to-violet-500',
                  'from-emerald-500 to-teal-500',
                  'from-amber-500 to-orange-500',
                ];
                const author = rev.parent?.fullName || 'Phụ huynh';
                const parts = author.trim().split(/\s+/);
                const initials =
                  ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase() || 'PH';
                const subject = rev.class?.tutorRequest?.subject;
                const grade = rev.class?.tutorRequest?.grade;
                const tutorName = rev.tutor?.fullName;
                const role = [
                  subject ? `Lớp ${subject}${grade ? ` (${grade})` : ''}` : 'Phụ huynh học sinh',
                  tutorName ? `GS. ${tutorName}` : '',
                ]
                  .filter(Boolean)
                  .join(' • ');
                return {
                  key: rev.id,
                  rating: Math.max(1, Math.min(5, Math.round(Number(rev.rating || 5)))),
                  quote: rev.comment || 'Gia sư giảng dạy tận tâm, nhiệt tình và đúng giờ.',
                  author,
                  role,
                  initials,
                  avatarCls: palettes[idx % palettes.length],
                };
              })
            : TESTIMONIALS.map((t) => ({
                key: t.author,
                rating: 5,
                quote: t.quote,
                author: t.author,
                role: t.role,
                initials: t.initials,
                avatarCls: t.avatarCls,
              }))
          ).map((item, idx) => (
            <Reveal key={item.key} delay={idx * 90}>
              <div className="bg-white rounded-[1.75rem] border border-slate-200/80 p-6 shadow-sm hover:shadow-lg transition-all space-y-4 h-full flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          size={14}
                          className={i <= item.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
                        />
                      ))}
                    </div>
                    <Quote size={20} className="text-indigo-100" />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    “{item.quote}”
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${item.avatarCls} text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-sm`}
                  >
                    {item.initials}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-xs">{item.author}</div>
                    <div className="text-[11px] text-slate-400">{item.role}</div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 8. FAQ — Split 2-column layout */}
      <section id="faq" className="relative z-10 py-14 px-4 sm:px-8 max-w-[1360px] mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-4">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Giải đáp thắc mắc
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Câu hỏi thường gặp
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Mọi thông tin về học phí trực tiếp, quy trình học thử, xác minh gia sư và báo nghỉ / học bù đều được công khai rõ ràng.
            </p>
            <div className="p-5 rounded-2xl bg-indigo-50/80 border border-indigo-100 space-y-2.5">
              <div className="text-xs font-bold text-indigo-900">Sẵn sàng trải nghiệm?</div>
              <p className="text-[11px] text-indigo-700/80">
                Đăng ký tài khoản miễn phí trong chưa đầy 1 phút để đăng yêu cầu hoặc tìm lớp dạy.
              </p>
              <Link
                to={parentCtaLink}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 hover:text-indigo-900"
              >
                {user ? getUserPortalTitle() : 'Bắt đầu ngay'} <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-3">
            {FAQS.map((item, index) => (
              <div
                key={index}
                className={`bg-white rounded-2xl border overflow-hidden transition-all ${
                  openFaq === index ? 'border-indigo-200 shadow-md' : 'border-slate-200/80 shadow-sm'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full p-5 text-left font-bold text-xs sm:text-sm text-slate-800 flex justify-between items-center gap-3 cursor-pointer hover:bg-slate-50/60"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={16}
                    className={`text-slate-400 shrink-0 transition-transform ${
                      openFaq === index ? 'rotate-180 text-indigo-600' : ''
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-slate-500 border-t border-slate-100 pt-3 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Floating CTA Banner */}
      <section className="relative z-10 px-4 sm:px-8 pb-14 pt-4 max-w-[1360px] mx-auto w-full">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.25rem] text-white py-14 sm:py-18 px-6 sm:px-12 text-center shadow-2xl">
            <img
              src="/images/cta-study.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/92 via-indigo-900/88 to-sky-950/90" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold text-sky-200">
                <Sparkles size={13} /> Kết nối nhanh • Minh bạch • An tâm
              </span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                Bắt đầu hành trình học tập hiệu quả ngay hôm nay
              </h2>
              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                <Link
                  to={parentCtaLink}
                  className="px-7 py-3.5 bg-white hover:bg-slate-100 text-indigo-700 font-extrabold rounded-2xl shadow-lg transition-all text-sm flex items-center justify-center gap-2"
                >
                  <GraduationCap size={18} />
                  <span>{user ? getUserPortalTitle() : 'Đăng ký Phụ huynh'}</span>
                </Link>
                {!user && (
                  <Link
                    to={tutorCtaLink}
                    className="px-7 py-3.5 bg-indigo-500/30 hover:bg-indigo-500/45 border border-white/30 text-white font-extrabold rounded-2xl backdrop-blur-sm transition-all text-sm flex items-center justify-center gap-2"
                  >
                    <Briefcase size={18} />
                    <span>Đăng ký Gia sư</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 10. Structured Clean Footer (không lộ link /admin) */}
      <footer className="relative z-10 bg-white/95 backdrop-blur-sm border-t border-slate-200/80 py-10 px-4 sm:px-8 text-xs text-slate-500">
        <div className="max-w-[1360px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-400 flex items-center justify-center text-white font-black text-sm">
                E
              </div>
              <span className="font-extrabold text-slate-900 text-base">EduMatch</span>
            </div>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Nền tảng kết nối gia sư 1-1 minh bạch với quy trình xác thực KYC, dạy thử, điểm tín nhiệm Karma và đối soát buổi học rõ ràng.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-800">Khám phá</div>
            <ul className="space-y-1.5">
              <li><a href="#highlights" className="hover:text-indigo-600 transition-colors">Điểm nổi bật</a></li>
              <li><a href="#showcase" className="hover:text-indigo-600 transition-colors">Gia sư & lớp mới</a></li>
              <li><a href="#workflow" className="hover:text-indigo-600 transition-colors">Quy trình 4 bước</a></li>
              <li><a href="#faq" className="hover:text-indigo-600 transition-colors">Câu hỏi thường gặp</a></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-800">Tham gia ngay</div>
            <ul className="space-y-1.5">
              <li><Link to="/login" className="hover:text-indigo-600 transition-colors">Đăng nhập tài khoản</Link></li>
              <li><Link to="/register?role=PARENT" className="hover:text-indigo-600 transition-colors">Đăng ký Phụ huynh</Link></li>
              <li><Link to="/register?role=TUTOR" className="hover:text-indigo-600 transition-colors">Đăng ký Gia sư</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-[1360px] mx-auto mt-8 pt-5 border-t border-slate-100 text-center sm:text-left text-[11px] text-slate-400">
          © 2026 EduMatch • Hệ thống CRM Kết nối & Quản lý Gia sư 1-1
        </div>
      </footer>
    </div>
  );
}
