import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles, ShieldCheck, GraduationCap, CheckCircle2,
  ArrowRight, Clock, Award, Zap, ChevronDown,
  LogOut, User as UserIcon, Briefcase, DollarSign,
  Star, MapPin, BookOpen, Quote, Shield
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
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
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
    name: 'Nguyễn Minh Tuấn',
    role: 'ĐH Bách Khoa Hà Nội',
    subject: 'Toán & Vật Lý THPT',
    rating: '4.9',
    classesCount: 18,
    area: 'Cầu Giấy, Đống Đa',
    badge: 'Xác thực KYC',
    photo: '/images/tutor-1.jpg',
  },
  {
    name: 'Phạm Thu Hà',
    role: 'ĐH Sư Phạm Hà Nội',
    subject: 'Tiếng Anh & IELTS',
    rating: '5.0',
    classesCount: 24,
    area: 'Thanh Xuân, Hà Đông',
    badge: 'Top Uy Tín',
    photo: '/images/tutor-2.jpg',
  },
  {
    name: 'Trần Quốc Huy',
    role: 'ĐH Ngoại Thương',
    subject: 'Toán & Tiếng Anh THCS',
    rating: '4.8',
    classesCount: 11,
    area: 'Ba Đình, Tây Hồ',
    badge: 'Xác thực KYC',
    photo: '/images/tutor-3.jpg',
  },
];

const OPEN_CLASSES = [
  {
    subject: 'Toán Lớp 9 • Ôn thi vào 10',
    area: 'Quận Cầu Giấy, Hà Nội',
    fee: '250.000đ / buổi',
    schedule: '2 buổi/tuần • Tối T3, T5',
  },
  {
    subject: 'Tiếng Anh Lớp 5 • Phát âm',
    area: 'Quận Thanh Xuân, Hà Nội',
    fee: '220.000đ / buổi',
    schedule: '2 buổi/tuần • Tối T2, T6',
  },
  {
    subject: 'Vật Lý Lớp 11 • Cơ bản',
    area: 'Học Online qua Zoom/Meet',
    fee: '200.000đ / buổi',
    schedule: '2 buổi/tuần • Tối T4, CN',
  },
];

const TESTIMONIALS = [
  {
    quote: 'Gia sư được kiểm tra bằng cấp rõ ràng. Sau buổi dạy thử, con mình hợp tác ngay và điểm Toán tăng lên 8.5.',
    author: 'Chị Minh Anh',
    role: 'Phụ huynh bé Gia Bảo (Lớp 8)',
    avatar: '/images/benefit-visual.jpg',
  },
  {
    quote: 'Cơ chế bảo vệ tiền cọc rất minh bạch. Phụ huynh hủy lớp sau buổi thử là mình được hoàn cọc 100% về ví.',
    author: 'Lê Minh Tuấn',
    role: 'Gia sư Toán - Lý • ĐH Bách Khoa',
    avatar: '/images/tutor-1.jpg',
  },
  {
    quote: 'Mỗi buổi học đều có nhật ký và điểm danh rõ ràng, mình đi làm bận vẫn theo dõi được tiến độ của con.',
    author: 'Chị Thu Trang',
    role: 'Phụ huynh bé Minh Châu (Lớp 5)',
    avatar: '/images/tutor-2.jpg',
  },
];

export default function LandingPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'PARENT' | 'TUTOR'>('PARENT');
  const [showcaseTab, setShowcaseTab] = useState<'TUTORS' | 'CLASSES'>('TUTORS');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY || 0);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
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

  const heroParallax = Math.min(scrollY * 0.25, 140);
  const ctaParallax = Math.max(-80, Math.min(80, (scrollY - 2000) * 0.12));
  const globalBgParallax = -(scrollY * 0.12);
  const orbParallax1 = scrollY * 0.18;
  const orbParallax2 = -(scrollY * 0.14);

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-700 flex flex-col justify-between selection:bg-indigo-500/20 selection:text-indigo-600 overflow-x-hidden relative">
      {/* Global Full-Page Animated Parallax Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-dot-grid opacity-45 will-change-transform"
          style={{ transform: `translate3d(0, ${globalBgParallax % 48}px, 0)` }}
        />
        <div
          className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-indigo-300/25 blur-3xl animate-blob will-change-transform"
          style={{ transform: `translate3d(0, ${orbParallax1}px, 0)` }}
        />
        <div
          className="absolute top-[38%] -right-28 w-[480px] h-[480px] rounded-full bg-cyan-300/25 blur-3xl animate-blob-delayed will-change-transform"
          style={{ transform: `translate3d(0, ${orbParallax2}px, 0)` }}
        />
        <div
          className="absolute bottom-[-10%] left-[25%] w-[420px] h-[420px] rounded-full bg-purple-300/20 blur-3xl animate-blob will-change-transform"
          style={{ transform: `translate3d(0, ${orbParallax2 * 0.7}px, 0)` }}
        />
      </div>
      {/* 1. Header */}
      <header className="bg-white/85 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200/80 shadow-sm px-4 sm:px-8 py-3.5">
        <div className="max-w-[1400px] mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              S
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-slate-800 group-hover:text-indigo-600 transition-colors">
                Sneat Tutor CRM
              </span>
              <p className="hidden sm:block text-[11px] text-slate-400 font-medium">
                Kết Nối Gia Sư & Quản Trị Học Tập
              </p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-xs font-bold text-slate-600">
            <a href="#showcase" className="hover:text-indigo-600 transition-colors">Gia Sư & Lớp Mới</a>
            <a href="#benefits" className="hover:text-indigo-600 transition-colors">Lợi Ích</a>
            <a href="#workflow" className="hover:text-indigo-600 transition-colors">Quy Trình</a>
            <a href="#testimonials" className="hover:text-indigo-600 transition-colors">Đánh Giá</a>
            <a href="#faq" className="hover:text-indigo-600 transition-colors">Hỏi Đáp</a>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={getUserPortalLink()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                >
                  <UserIcon size={14} />
                  <span>{getUserPortalTitle()}</span>
                  <ArrowRight size={14} />
                </Link>
                <button
                  onClick={logout}
                  title="Đăng xuất"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 border border-slate-200 hover:border-indigo-600 hover:text-indigo-600 text-slate-700 text-xs font-bold rounded-xl bg-white shadow-sm transition-all"
                >
                  Đăng Nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                >
                  Đăng Ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section: Parallax Background + Ảnh Minh Họa Sắc Nét */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-10 sm:pb-14 px-4 sm:px-8">
        <div
          className="absolute inset-0 pointer-events-none will-change-transform"
          style={{ transform: `translate3d(0, ${heroParallax}px, 0)` }}
        >
          <img
            src="/images/hero-tutor.jpg"
            alt=""
            className="w-full h-[120%] -top-[10%] relative object-cover opacity-20 animate-ken-burns"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-indigo-50/70 to-[#f8fafc] pointer-events-none" />
        <div className="absolute inset-0 bg-dot-grid opacity-50 pointer-events-none" />

        <div className="absolute -top-20 -left-20 w-80 h-80 bg-indigo-300/25 rounded-full blur-3xl animate-blob pointer-events-none" />
        <div className="absolute top-24 -right-16 w-96 h-96 bg-cyan-300/25 rounded-full blur-3xl animate-blob-delayed pointer-events-none" />

        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-indigo-100 shadow-sm text-xs font-semibold text-indigo-700">
              <Sparkles size={14} className="text-amber-500" />
              <span>Kết Nối Gia Sư 1-1 Thế Hệ Mới</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.15]">
              Tìm Gia Sư Chuẩn —{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent">
                An Tâm Từng Buổi Học
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              100% gia sư xác thực KYC, học thử 1 buổi trước khi chốt lớp và bảo vệ tiền cọc minh bạch cho gia sư.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <Link
                to="/register?role=PARENT"
                className="w-full sm:w-auto px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-2xl shadow-lg shadow-indigo-600/25 transition-all text-sm flex items-center justify-center gap-2 group"
              >
                <GraduationCap size={18} />
                <span>Tìm Gia Sư Cho Con</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/register?role=TUTOR"
                className="w-full sm:w-auto px-7 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-2xl shadow-lg shadow-slate-900/20 transition-all text-sm flex items-center justify-center gap-2 group"
              >
                <Briefcase size={18} className="text-cyan-400" />
                <span>Đăng Ký Làm Gia Sư</span>
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-2.5 pt-2 max-w-lg mx-auto lg:mx-0">
              {[
                { val: '100%', label: 'Xác minh KYC', color: 'text-indigo-600' },
                { val: '1 Buổi', label: 'Dạy thử', color: 'text-emerald-600' },
                { val: '100%', label: 'Bảo vệ cọc', color: 'text-amber-500' },
                { val: '24/7', label: 'Nhật ký học', color: 'text-purple-600' },
              ].map((stat) => (
                <div key={stat.label} className="p-3 bg-white/90 rounded-2xl border border-slate-200/80 shadow-sm text-center">
                  <div className={`text-lg font-black ${stat.color}`}>{stat.val}</div>
                  <div className="text-[11px] font-bold text-slate-600">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Visual Photo Frame + Floating Badges */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-lg">
              <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white animate-float bg-white">
                <img
                  src="/images/hero-tutor.jpg"
                  alt="Gia sư hướng dẫn học sinh 1-1"
                  className="w-full h-[320px] sm:h-[380px] object-cover"
                />
              </div>

              {/* Floating Top-Left Badge */}
              <div className="glass-card rounded-2xl px-3.5 py-2.5 shadow-lg border border-white/80 flex items-center gap-2.5 absolute -top-4 -left-3 sm:-left-6 animate-float-delayed">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                  <ShieldCheck size={16} />
                </div>
                <div className="text-xs">
                  <div className="font-bold text-slate-900">100% Hồ Sơ KYC</div>
                  <div className="text-[10px] text-slate-500">CCCD & Bằng cấp thật</div>
                </div>
              </div>

              {/* Floating Bottom-Right Badge */}
              <div className="glass-card rounded-2xl px-4 py-2.5 shadow-lg border border-white/80 flex items-center gap-2.5 absolute -bottom-4 right-3 sm:-right-4 animate-float">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 size={16} />
                </div>
                <div className="text-xs">
                  <div className="font-bold text-slate-900">Hoàn cọc 100%</div>
                  <div className="text-[10px] text-slate-500">Nếu dạy thử chưa phù hợp</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Infinite Marquee */}
      <div className="border-y border-slate-200/80 bg-white py-3.5 overflow-hidden">
        <div className="animate-marquee items-center gap-10">
          {[...UNIVERSITIES, ...UNIVERSITIES].map((uni, i) => (
            <div key={i} className="flex items-center gap-2.5 text-xs font-bold text-slate-500 whitespace-nowrap px-4">
              <GraduationCap size={15} className="text-indigo-500 shrink-0" />
              <span>{uni}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Gia Sư Tiêu Biểu (Có Ảnh Chân Dung Thật) & Lớp Mới */}
      <section id="showcase" className="py-10 sm:py-12 px-4 sm:px-8 max-w-[1400px] mx-auto w-full space-y-6">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                Đội Ngũ & Cơ Hội
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                Gia Sư Tiêu Biểu & Lớp Mới
              </h2>
            </div>

            <div className="inline-flex bg-slate-200/70 p-1 rounded-2xl border border-slate-300/60 w-fit">
              <button
                onClick={() => setShowcaseTab('TUTORS')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  showcaseTab === 'TUTORS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'
                }`}
              >
                Gia Sư Tiêu Biểu
              </button>
              <button
                onClick={() => setShowcaseTab('CLASSES')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  showcaseTab === 'CLASSES' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Lớp Đang Tuyển
              </button>
            </div>
          </div>
        </Reveal>

        {showcaseTab === 'TUTORS' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_TUTORS.map((tutor, idx) => (
              <Reveal key={tutor.name} delay={idx * 90}>
                <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={tutor.photo}
                      alt={tutor.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-indigo-700 text-[11px] font-bold shadow-sm">
                      <ShieldCheck size={12} />
                      {tutor.badge}
                    </span>
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/75 backdrop-blur-sm text-amber-400 text-xs font-bold">
                      <Star size={12} className="fill-amber-400" />
                      {tutor.rating}
                    </span>
                  </div>

                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{tutor.name}</h3>
                      <p className="text-xs text-slate-500">{tutor.role}</p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                      <span className="flex items-center gap-1.5 font-semibold text-indigo-600">
                        <BookOpen size={14} />
                        {tutor.subject}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <MapPin size={13} />
                        {tutor.area}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">Đã dạy {tutor.classesCount} lớp</span>
                      <Link
                        to="/register?role=PARENT"
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                      >
                        <span>Mời dạy thử</span>
                        <ArrowRight size={13} />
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
                <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                      Đang nhận hồ sơ
                    </span>
                    <span className="text-xs font-extrabold text-indigo-600">{cls.fee}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">{cls.subject}</h3>
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-slate-400" />
                      <span>{cls.area}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-slate-400" />
                      <span>{cls.schedule}</span>
                    </div>
                  </div>
                  <Link
                    to="/register?role=TUTOR"
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold text-center transition-colors block"
                  >
                    Ứng tuyển nhận lớp
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* 4. Lợi Ích Hai Phía: Visual Split Layout (Ảnh bên trái + 4 điểm gọn bên phải) */}
      <section id="benefits" className="py-10 sm:py-12 px-4 sm:px-8 max-w-[1400px] mx-auto w-full">
        <Reveal>
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden shadow-md">
                <img
                  src="/images/benefit-visual.jpg"
                  alt="Phụ huynh và học sinh theo dõi tiến độ học tập"
                  className="w-full h-[300px] sm:h-[360px] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Quyền Lợi Thiết Thực
                </h2>
                <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 w-fit">
                  <button
                    onClick={() => setActiveTab('PARENT')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'PARENT' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Phụ Huynh
                  </button>
                  <button
                    onClick={() => setActiveTab('TUTOR')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'TUTOR' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Gia Sư
                  </button>
                </div>
              </div>

              {activeTab === 'PARENT' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { icon: ShieldCheck, bg: 'bg-indigo-50 text-indigo-600', title: 'Kiểm Duyệt KYC 100%', desc: 'Thẩm định CCCD & bằng cấp rõ ràng.' },
                    { icon: CheckCircle2, bg: 'bg-emerald-50 text-emerald-600', title: 'Học Thử 1 Buổi', desc: 'Chỉ chốt lớp khi thực sự hài lòng.' },
                    { icon: Clock, bg: 'bg-amber-50 text-amber-600', title: 'Nhật Ký Từng Buổi', desc: 'Điểm danh & nhận xét bài tập minh bạch.' },
                    { icon: Sparkles, bg: 'bg-purple-50 text-purple-600', title: 'Đổi Gia Sư Miễn Phí', desc: 'Hỗ trợ đổi người mới nếu chưa phù hợp.' },
                  ].map((item) => (
                    <div key={item.title} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
                        <item.icon size={20} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { icon: Briefcase, bg: 'bg-cyan-50 text-cyan-600', title: 'Nguồn Lớp Đa Dạng', desc: 'Hàng trăm lớp mới theo khu vực & lịch rảnh.' },
                    { icon: DollarSign, bg: 'bg-emerald-50 text-emerald-600', title: 'Bảo Vệ Cọc 100%', desc: 'Hoàn cọc ngay nếu dạy thử không thành công.' },
                    { icon: Award, bg: 'bg-amber-50 text-amber-600', title: 'Tích Điểm Uy Tín', desc: 'Đánh giá 5 sao giúp ưu tiên nhận lớp tốt.' },
                    { icon: Zap, bg: 'bg-indigo-50 text-indigo-600', title: 'Ví Thù Lao Rõ Ràng', desc: 'Đối soát & rút tiền về ngân hàng nhanh.' },
                  ].map((item) => (
                    <div key={item.title} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
                        <item.icon size={20} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 5. Quy Trình 4 Bước */}
      <section id="workflow" className="relative z-10 py-10 sm:py-12 bg-white/70 backdrop-blur-sm border-y border-slate-200/70">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 space-y-8">
          <Reveal>
            <div className="text-center space-y-2 max-w-xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Quy Trình 4 Bước Minh Bạch
              </h2>
            </div>
          </Reveal>

          <div className="relative">
            <div className="hidden lg:block absolute top-10 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-indigo-200 via-cyan-200 to-emerald-200 pointer-events-none" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
              {[
                { step: '1', title: 'Đăng & Ghép Lớp', desc: 'Phụ huynh gửi yêu cầu, hệ thống gợi ý gia sư phù hợp.', color: 'bg-indigo-600' },
                { step: '2', title: 'Nộp Cọc & Mở SĐT', desc: 'Gia sư cọc giữ lớp để mở khóa thông tin liên hệ.', color: 'bg-blue-600' },
                { step: '3', title: 'Dạy Thử 1 Buổi', desc: 'Kiểm tra năng lực học sinh & phương pháp giảng dạy.', color: 'bg-cyan-600' },
                { step: '4', title: 'Chốt Lớp Chính Thức', desc: 'Hài lòng thì học chính thức, không đạt hoàn cọc 100%.', color: 'bg-emerald-600' },
              ].map((item, idx) => (
                <Reveal key={item.step} delay={idx * 80}>
                  <div className="p-5 bg-slate-50/90 rounded-3xl border border-slate-200/80 space-y-2.5 h-full hover:bg-white hover:shadow-md transition-all">
                    <span className={`w-8 h-8 rounded-xl ${item.color} text-white font-extrabold text-xs flex items-center justify-center`}>
                      {item.step}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Đánh Giá Thực Tế */}
      <section id="testimonials" className="relative z-10 py-10 sm:py-12 px-4 sm:px-8 max-w-[1400px] mx-auto w-full space-y-6">
        <Reveal>
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Phụ Huynh & Gia Sư Nói Gì?
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item, idx) => (
            <Reveal key={item.author} delay={idx * 90}>
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4 h-full flex flex-col justify-between">
                <div className="space-y-2.5">
                  <Quote size={20} className="text-indigo-200" />
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic">
                    "{item.quote}"
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
                  <img
                    src={item.avatar}
                    alt={item.author}
                    className="w-10 h-10 rounded-full object-cover object-top border border-slate-200"
                  />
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

      {/* 7. FAQ */}
      <section id="faq" className="relative z-10 py-10 max-w-3xl mx-auto px-4 sm:px-8 space-y-6 w-full">
        <h2 className="text-2xl font-extrabold text-slate-900 text-center">Câu Hỏi Thường Gặp</h2>
        <div className="space-y-2.5">
          {[
            {
              q: 'Phụ huynh có mất phí khi đăng ký tìm gia sư không?',
              a: 'Hoàn toàn KHÔNG. Phụ huynh tạo yêu cầu và học thử 1 buổi hoàn toàn miễn phí trước khi quyết định học chính thức.',
            },
            {
              q: 'Tiền cọc của gia sư được bảo vệ như thế nào?',
              a: 'Nếu buổi dạy thử không đi đến lớp chính thức do phụ huynh bận hoặc đổi ý, trung tâm hoàn cọc 100% về tài khoản của gia sư.',
            },
            {
              q: 'Tôi đăng nhập như thế nào?',
              a: 'Truy cập trang Đăng nhập (/login), điền số điện thoại và mật khẩu. Hệ thống tự động đưa bạn vào đúng trang Phụ huynh hoặc Gia sư.',
            },
          ].map((item, index) => (
            <div key={index} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="w-full p-4 text-left font-bold text-xs sm:text-sm text-slate-800 flex justify-between items-center cursor-pointer hover:bg-slate-50/50"
              >
                <span>{item.q}</span>
                <ChevronDown
                  size={16}
                  className={`text-slate-400 transition-transform ${openFaq === index ? 'rotate-180 text-indigo-600' : ''}`}
                />
              </button>
              {openFaq === index && (
                <div className="px-4 pb-4 text-xs text-slate-500 border-t border-slate-100 pt-2.5">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 8. CTA Banner với Parallax */}
      <section className="relative overflow-hidden text-white py-20 px-4 sm:px-8 text-center mt-8">
        <div
          className="absolute inset-0 pointer-events-none will-change-transform"
          style={{ transform: `translate3d(0, ${ctaParallax}px, 0)` }}
        >
          <img
            src="/images/cta-study.jpg"
            alt=""
            className="w-full h-[135%] -top-[18%] relative object-cover opacity-55"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/90 via-indigo-900/85 to-slate-950/90 pointer-events-none" />

        <Reveal className="relative z-10 max-w-3xl mx-auto space-y-5">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Bắt Đầu Kết Nối Ngay Hôm Nay
          </h2>
          <div className="flex flex-col sm:flex-row justify-center gap-3.5 pt-2">
            <Link
              to="/register?role=PARENT"
              className="px-7 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-2xl shadow-lg transition-all text-sm flex items-center justify-center gap-2"
            >
              <GraduationCap size={18} />
              <span>Đăng Ký Phụ Huynh</span>
            </Link>
            <Link
              to="/register?role=TUTOR"
              className="px-7 py-3.5 bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold rounded-2xl shadow-lg transition-all text-sm flex items-center justify-center gap-2"
            >
              <Briefcase size={18} />
              <span>Đăng Ký Gia Sư</span>
            </Link>
          </div>
        </Reveal>
      </section>

      {/* 9. Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-8 px-4 sm:px-8 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="font-extrabold text-slate-800 text-sm">
            Sneat Tutor CRM • Nền Tảng Kết Nối Gia Sư
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 font-bold text-slate-600 text-xs">
            <Link to="/login" className="hover:text-indigo-600">Đăng Nhập</Link>
            <Link to="/register?role=PARENT" className="hover:text-indigo-600">Phụ Huynh</Link>
            <Link to="/register?role=TUTOR" className="hover:text-indigo-600">Gia Sư</Link>
            <Link to="/admin" className="hover:text-indigo-600 flex items-center gap-1 text-slate-400">
              <Shield size={12} />
              <span>Quản Trị</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
