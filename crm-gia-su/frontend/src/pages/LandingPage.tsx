import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, ShieldCheck, GraduationCap, Users, CheckCircle2, 
  ArrowRight, Clock, Award, Zap, ChevronDown, 
  ChevronUp, BookOpen, HeartHandshake, Flame, 
  LogOut, Shield, User as UserIcon, Briefcase, DollarSign, Check
} from 'lucide-react';

export default function LandingPage() {
  const { user, logout } = useAuth();

  // Tab chuyển đổi tiện ích: Phụ Huynh vs Gia Sư
  const [activeTab, setActiveTab] = useState<'PARENT' | 'TUTOR'>('PARENT');

  // Accordion FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const getUserPortalLink = () => {
    if (!user) return '/login';
    if (user.role === 'PARENT') return '/client';
    if (user.role === 'TUTOR') return '/tutor';
    return '/admin';
  };

  const getUserPortalTitle = () => {
    if (!user) return 'Vào Hệ Thống';
    if (user.role === 'PARENT') return 'Cổng Phụ Huynh';
    if (user.role === 'TUTOR') return 'Cổng Gia Sư';
    return 'Cổng Quản Trị Admin';
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-700 flex flex-col justify-between selection:bg-indigo-500/20 selection:text-indigo-600">
      
      {/* 1. Header / Navbar */}
      <header className="bg-white/90 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200/80 shadow-2xs px-4 sm:px-8 py-3.5 transition-all">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              S
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-slate-800 group-hover:text-indigo-600 transition-colors">
                Sneat Tutor CRM
              </span>
              <p className="hidden sm:block text-[11px] text-slate-400 font-medium">
                Nền tảng Kết Nối Gia Sư & Tạo Cơ Hội Việc Làm
              </p>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-bold text-slate-600">
            <a href="#benefits" className="hover:text-indigo-600 transition-colors py-1">Lợi Ích Hai Phía</a>
            <a href="#parent-benefits" className="hover:text-indigo-600 transition-colors py-1">Tiện Ích Phụ Huynh</a>
            <a href="#tutor-benefits" className="hover:text-indigo-600 transition-colors py-1">Việc Làm Gia Sư</a>
            <a href="#workflow" className="hover:text-indigo-600 transition-colors py-1">Quy Trình 4 Bước</a>
            <a href="#faq" className="hover:text-indigo-600 transition-colors py-1">Hỏi Đáp FAQ</a>
          </nav>

          {/* Auth Action Buttons */}
          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={getUserPortalLink()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 active:scale-95"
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
                  className="px-4 py-2 border border-slate-200 hover:border-indigo-600 hover:text-indigo-600 text-slate-700 text-xs font-bold rounded-xl bg-white shadow-2xs transition-all"
                >
                  Đăng Nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
                >
                  Đăng Ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-28 px-4 sm:px-8 bg-gradient-to-b from-indigo-50/40 via-white to-[#f8fafc]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-indigo-100/50 via-purple-50/30 to-transparent blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-7 relative z-10">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-indigo-100 shadow-xs text-xs font-semibold text-indigo-700">
            <Sparkles size={14} className="text-amber-500" />
            <span>Hệ Thống Quản Trị & Kết Nối Gia Sư Thế Hệ Mới</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
            Tìm Gia Sư Uy Tín Cho Con — <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent">
              Tạo Việc Làm Vững Bền Cho Gia Sư
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Giải pháp toàn diện giúp Phụ huynh an tâm gửi gắm con với gia sư đã xác thực bằng cấp và dạy thử miễn phí. 
            Đồng thời mở ra hàng trăm cơ hội việc làm dạy kèm chất lượng, bảo vệ 100% tiền cọc cho gia sư.
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link
              to="/register?role=PARENT"
              className="w-full sm:w-auto px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-extrabold rounded-2xl shadow-lg shadow-indigo-600/25 transition-all text-sm flex items-center justify-center gap-2 group"
            >
              <GraduationCap size={18} />
              <span>Tìm Gia Sư Cho Con Ngay</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/register?role=TUTOR"
              className="w-full sm:w-auto px-7 py-3.5 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-extrabold rounded-2xl shadow-lg shadow-slate-900/20 transition-all text-sm flex items-center justify-center gap-2 group"
            >
              <Briefcase size={18} className="text-cyan-400" />
              <span>Đăng Ký Làm Gia Sư (Nhận Lớp)</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform text-cyan-400" />
            </Link>
          </div>

          <div className="pt-2 text-xs text-slate-500 flex items-center justify-center gap-2">
            <span>Đã có tài khoản?</span>
            <Link to="/login" className="font-bold text-indigo-600 hover:underline">
              Đăng nhập tại đây &rarr;
            </Link>
          </div>

          {/* Social Proof Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-10 border-t border-slate-200/60 max-w-4xl mx-auto text-left">
            <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="text-2xl font-black text-indigo-600">100%</div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">Xác Minh KYC</div>
              <p className="text-[11px] text-slate-400 mt-0.5">CCCD & Bằng cấp được duyệt trước khi nhận lớp</p>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="text-2xl font-black text-emerald-600">1 Buổi</div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">Dạy Thử An Tâm</div>
              <p className="text-[11px] text-slate-400 mt-0.5">Đánh giá độ phù hợp trước khi kích hoạt chính thức</p>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="text-2xl font-black text-amber-500">100%</div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">Bảo Vệ Tiền Cọc</div>
              <p className="text-[11px] text-slate-400 mt-0.5">Hoàn cọc minh bạch nếu phụ huynh hủy hoặc giảm buổi</p>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="text-2xl font-black text-purple-600">24/7</div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">Theo Dõi Điểm Danh</div>
              <p className="text-[11px] text-slate-400 mt-0.5">Duyệt giờ dạy & xem nhật ký học tập mỗi buổi</p>
            </div>
          </div>

        </div>
      </section>

      {/* 3. Phân Hệ Hai Chiều: Tiện Ích Phụ Huynh & Việc Làm Gia Sư */}
      <section id="benefits" className="py-16 sm:py-24 px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-12">
        
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Giá Trị Khác Biệt Dành Cho Từng Phân Hệ
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Hệ thống phân quyền chuẩn mực, tối ưu hóa quy trình kết nối và mang lại lợi ích thiết thực nhất.
          </p>

          {/* Toggle Tab */}
          <div className="inline-flex bg-slate-200/70 p-1 rounded-2xl border border-slate-300/60 mt-4">
            <button
              onClick={() => setActiveTab('PARENT')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'PARENT'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap size={16} />
              <span>Tiện Ích Cho Phụ Huynh</span>
            </button>
            <button
              onClick={() => setActiveTab('TUTOR')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'TUTOR'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase size={16} />
              <span>Cơ Hội Việc Làm Cho Gia Sư</span>
            </button>
          </div>
        </div>

        {/* Tab Content: PHỤ HUYNH */}
        {activeTab === 'PARENT' && (
          <div id="parent-benefits" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-200">
            
            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <ShieldCheck size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900">Gia Sư Kiểm Duyệt KYC</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                100% gia sư được thẩm định căn cước công dân, thẻ sinh viên/bằng cử nhân sư phạm và lý lịch tư pháp trước khi giới thiệu.
              </p>
            </div>

            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900">Học Thử 1 Buổi Yên Tâm</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Được kiểm tra năng lực và phương pháp dạy thực tế. Phụ huynh chỉ xác nhận chốt lớp khi thực sự hài lòng với buổi dạy thử.
              </p>
            </div>

            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Clock size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900">Theo Dõi Lớp Học Minh Bạch</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Duyệt điểm danh từng buổi, nhận xét bài tập về nhà và xin phép dời lịch học có phép kèm lịch dạy bù linh hoạt.
              </p>
            </div>

            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Sparkles size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900">Đổi Gia Sư Miễn Phí</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Trung tâm hỗ trợ điều phối đổi gia sư mới hoàn toàn miễn phí nếu trong quá trình học con không tiến bộ hoặc có bất cập.
              </p>
            </div>

          </div>
        )}

        {/* Tab Content: GIA SƯ */}
        {activeTab === 'TUTOR' && (
          <div id="tutor-benefits" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-200">
            
            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold">
                <Briefcase size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900">Nguồn Lớp Đa Dạng, Việc Làm Tốt</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Hàng trăm lớp học mới mỗi tuần theo mọi môn học, cấp học và khu vực. Tự do lựa chọn lớp phù hợp lịch rảnh cá nhân.
              </p>
            </div>

            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <DollarSign size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900">Bảo Vệ Tiền Cọc Tuyệt Đối</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Cơ chế ký quỹ tự động và hoàn tiền 100% nếu dạy thử không đi đến lớp chính thức vì lý do khách quan từ phía phụ huynh.
              </p>
            </div>

            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Award size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900">Tích Lũy Điểm Uy Tín Karma</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Mỗi buổi dạy tốt và đánh giá 5 sao từ phụ huynh giúp gia sư gia tăng thứ hạng uy tín, được ưu tiên ghép các lớp thù lao cao.
              </p>
            </div>

            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <Zap size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900">Ví Thù Lao & Rút Tiền Dễ Dàng</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Theo dõi thu nhập rõ ràng, đối soát phiếu hoàn cọc và thực hiện rút tiền về tài khoản ngân hàng liên kết nhanh chóng.
              </p>
            </div>

          </div>
        )}

      </section>

      {/* 4. Quy Trình 4 Bước Kết Nối Chuẩn Hóa */}
      <section id="workflow" className="py-16 sm:py-24 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Quy Trình 4 Bước Minh Bạch & Chuyên Nghiệp
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Quy trình khép kín bảo vệ quyền lợi đồng thời cho cả Phụ huynh, Gia sư và Trung tâm điều phối.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Bước 1 */}
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-3 relative">
              <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center">
                1
              </span>
              <h3 className="text-sm font-bold text-slate-900">Đăng Lớp & Ghép Lớp</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Phụ huynh tạo yêu cầu tìm gia sư. Hệ thống gợi ý và Admin điều phối gia sư phù hợp nhất theo môn học & khu vực.
              </p>
            </div>

            {/* Bước 2 */}
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-3 relative">
              <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center">
                2
              </span>
              <h3 className="text-sm font-bold text-slate-900">Nộp Cọc & Mở Khóa SĐT</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Gia sư nộp cọc giữ lớp qua VietQR (250k/buổi). Sau khi xác thực, hệ thống tự động mở khóa số điện thoại và địa chỉ nhà phụ huynh.
              </p>
            </div>

            {/* Bước 3 */}
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-3 relative">
              <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center">
                3
              </span>
              <h3 className="text-sm font-bold text-slate-900">Dạy Thử Thực Tế</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Hai bên hẹn lịch dạy thử 1 buổi. Gia sư đánh giá năng lực học sinh, phụ huynh quan sát tác phong và phương pháp giảng dạy.
              </p>
            </div>

            {/* Bước 4 */}
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-3 relative">
              <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center">
                4
              </span>
              <h3 className="text-sm font-bold text-slate-900">Chốt Lớp & Đối Soát Cọc</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Nếu ĐẠT &rarr; Kích hoạt lớp chính thức. Nếu KHÔNG ĐẠT &rarr; Admin đối soát hoàn trả cọc cho gia sư và tìm gia sư mới cho phụ huynh.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 5. Câu Hỏi Thường Gặp (FAQ) */}
      <section id="faq" className="py-16 sm:py-24 max-w-4xl mx-auto px-4 sm:px-8 space-y-8 w-full">
        
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Câu Hỏi Thường Gặp
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Giải đáp những thắc mắc phổ biến của Phụ huynh và Gia sư khi tham gia hệ thống.
          </p>
        </div>

        <div className="space-y-3">
          {[
            {
              q: 'Phụ huynh có mất phí khi đăng ký tìm gia sư không?',
              a: 'Hoàn toàn KHÔNG. Phụ huynh đăng ký tài khoản và tạo yêu cầu tìm gia sư hoàn toàn miễn phí. Phụ huynh còn được học thử 1 buổi để kiểm tra sự phù hợp trước khi quyết định học chính thức.'
            },
            {
              q: 'Tiền cọc của gia sư được bảo vệ như thế nào?',
              a: 'Hệ thống áp dụng cơ chế Escrow ký quỹ minh bạch. Nếu buổi dạy thử không đi đến lớp chính thức do phụ huynh bận hoặc đổi ý, trung tâm sẽ lập phiếu hoàn cọc 100% về số tài khoản của gia sư.'
            },
            {
              q: 'Tôi đăng nhập như thế nào nếu là Phụ huynh hoặc Gia sư?',
              a: 'Bạn chỉ cần truy cập trang Đăng nhập (/login), điền số điện thoại và mật khẩu. Hệ thống sẽ tự động phân quyền và đưa bạn vào đúng Cổng Phụ Huynh hoặc Cổng Gia Sư tương ứng mà không cần phải chọn thủ công.'
            },
            {
              q: 'Admin quản trị đăng nhập ở đâu?',
              a: 'Cán bộ quản trị và nhân viên trung tâm có lối đăng nhập riêng tại đường dẫn /admin, được bảo vệ bằng lớp kiểm soát quyền hạn nghiêm ngặt.'
            }
          ].map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs"
            >
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="w-full p-5 text-left font-bold text-xs sm:text-sm text-slate-800 flex justify-between items-center cursor-pointer hover:bg-slate-50/50"
              >
                <span>{item.q}</span>
                <ChevronDown
                  size={16}
                  className={`text-slate-400 transition-transform ${openFaq === index ? 'rotate-180 text-indigo-600' : ''}`}
                />
              </button>
              {openFaq === index && (
                <div className="px-5 pb-5 text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>

      </section>

      {/* 6. Call To Action Banner */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-950 text-white py-16 px-4 sm:px-8 text-center space-y-6">
        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Bắt Đầu Kết Nối & Giảng Dạy Ngay Hôm Nay
          </h2>
          <p className="text-xs sm:text-sm text-indigo-200/80 max-w-xl mx-auto leading-relaxed">
            Chọn tư cách tham gia của bạn để trải nghiệm hệ thống kết nối gia sư chuyên nghiệp bậc nhất.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3.5 pt-2">
            <Link
              to="/register?role=PARENT"
              className="px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-2xl shadow-lg shadow-indigo-600/30 transition-all text-sm"
            >
              👩 Đăng Ký Phụ Huynh (Tìm Gia Sư)
            </Link>
            <Link
              to="/register?role=TUTOR"
              className="px-7 py-3.5 bg-cyan-600 hover:bg-cyan-700 text-white font-extrabold rounded-2xl shadow-lg shadow-cyan-600/30 transition-all text-sm"
            >
              👨‍🏫 Đăng Ký Gia Sư (Tạo Việc Làm)
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-10 px-4 sm:px-8 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          
          <div className="space-y-1 text-center md:text-left">
            <div className="font-extrabold text-slate-800 text-sm">
              Sneat Tutor CRM • Nền Tảng Gia Sư Thế Hệ Mới
            </div>
            <div>
              Đồ án Tốt nghiệp 2026 — Hệ thống CRM kết nối gia sư & quản trị học tập gia đình.
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 font-bold text-slate-600 text-xs">
            <Link to="/login" className="hover:text-indigo-600 transition-colors">
              Đăng Nhập
            </Link>
            <Link to="/register?role=PARENT" className="hover:text-indigo-600 transition-colors">
              Phụ Huynh
            </Link>
            <Link to="/register?role=TUTOR" className="hover:text-indigo-600 transition-colors">
              Gia Sư
            </Link>
            <Link 
              to="/admin" 
              className="hover:text-indigo-600 transition-colors flex items-center gap-1 text-slate-400 hover:text-slate-700"
            >
              <Shield size={12} />
              <span>Cổng Quản Trị Admin</span>
            </Link>
          </div>

        </div>
      </footer>

    </div>
  );
}
