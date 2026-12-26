import {
  BookOpen,
  GraduationCap,
  Lightbulb,
  PenTool,
  Calculator,
  Atom,
  Sparkles,
  Award,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface AnimatedStudyBackgroundProps {
  /**
   * - `vivid`: cho các trang toàn màn hình (Đăng nhập, Đăng ký, Quên MK, Chọn hồ sơ)
   * - `soft`: cho Landing Page
   * - `subtle`: cho khu vực làm việc có bảng/form (Phụ huynh, Gia sư, Admin)
   */
  intensity?: 'vivid' | 'soft' | 'subtle';
  /** Đường dẫn ảnh nền (mặc định: /study-bg.jpg) */
  imageSrc?: string;
  /** `fixed` cho trang cuộn toàn màn hình; `absolute` cho khung nội bộ (sidebar shell) */
  position?: 'fixed' | 'absolute';
  /** Ẩn các icon học tập bay nhẹ khi cần tối giản tuyệt đối */
  showIcons?: boolean;
}

const LIGHT_CONFIG = {
  vivid: {
    baseBg: '#eef2ff',
    imageOpacity: 0.78,
    imageFilter: 'none',
    overlayBg: 'linear-gradient(135deg, rgba(255,255,255,0.32), rgba(238,242,255,0.28), rgba(224,242,254,0.38))',
    gridOpacity: 0.65,
    blobOpacity: 0.65,
    iconOpacity: 0.85,
  },
  soft: {
    baseBg: '#f8fafc',
    imageOpacity: 0.52,
    imageFilter: 'none',
    overlayBg: 'linear-gradient(135deg, rgba(255,255,255,0.58), rgba(238,242,255,0.42), rgba(248,250,252,0.68))',
    gridOpacity: 0.55,
    blobOpacity: 0.55,
    iconOpacity: 0.65,
  },
  subtle: {
    baseBg: '#f8fafc',
    imageOpacity: 0.3,
    imageFilter: 'none',
    overlayBg: 'linear-gradient(135deg, rgba(248,250,252,0.82), rgba(255,255,255,0.74), rgba(238,242,255,0.65))',
    gridOpacity: 0.4,
    blobOpacity: 0.3,
    iconOpacity: 0.38,
  },
};

const DARK_CONFIG = {
  vivid: {
    baseBg: '#090e1c',
    imageOpacity: 0.28,
    imageFilter: 'brightness(0.45) contrast(1.25) saturate(1.1) hue-rotate(8deg)',
    overlayBg: 'linear-gradient(135deg, rgba(9,14,28,0.78), rgba(19,27,56,0.72), rgba(9,20,38,0.82))',
    gridOpacity: 0.75,
    blobOpacity: 0.55,
    iconOpacity: 0.75,
  },
  soft: {
    baseBg: '#0b1120',
    imageOpacity: 0.2,
    imageFilter: 'brightness(0.4) contrast(1.25) saturate(1.1)',
    overlayBg: 'linear-gradient(135deg, rgba(11,17,32,0.85), rgba(15,23,42,0.8), rgba(23,21,59,0.82))',
    gridOpacity: 0.6,
    blobOpacity: 0.45,
    iconOpacity: 0.55,
  },
  subtle: {
    baseBg: '#0b1120',
    imageOpacity: 0.14,
    imageFilter: 'brightness(0.38) contrast(1.2)',
    overlayBg: 'linear-gradient(135deg, rgba(11,17,32,0.92), rgba(15,23,42,0.88), rgba(15,23,42,0.92))',
    gridOpacity: 0.5,
    blobOpacity: 0.32,
    iconOpacity: 0.35,
  },
};

export default function AnimatedStudyBackground({
  intensity = 'subtle',
  imageSrc = '/study-bg.jpg',
  position = 'fixed',
  showIcons = true,
}: AnimatedStudyBackgroundProps) {
  const { isDark } = useTheme();
  const c = (isDark ? DARK_CONFIG : LIGHT_CONFIG)[intensity];
  const posClass = position === 'fixed' ? 'fixed' : 'absolute';

  // Khu vực làm việc (Admin / Gia sư / Phụ huynh): nền tĩnh dịu mắt, không hiệu ứng động hay lưới cố định gây ảo giác khi cuộn bảng
  if (intensity === 'subtle') {
    return (
      <div
        aria-hidden="true"
        className={`${posClass} inset-0 z-0 overflow-hidden pointer-events-none select-none transition-colors duration-200`}
        style={{
          background: isDark
            ? 'linear-gradient(180deg, #0b1120 0%, #0f172a 100%)'
            : 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
        }}
      />
    );
  }

  const iconCardCls = isDark
    ? 'bg-slate-900/75 border-indigo-400/20 shadow-lg shadow-slate-950/50'
    : 'bg-white/80 border-white shadow-sm';

  return (
    <div
      aria-hidden="true"
      className={`${posClass} inset-0 z-0 overflow-hidden pointer-events-none select-none transition-colors duration-300`}
      style={{ backgroundColor: c.baseBg }}
    >
      {/* Ảnh nền học thuật chuyển động chậm Ken Burns */}
      <img
        src={imageSrc}
        alt=""
        className="w-full h-full object-cover animate-ken-burns transition-all duration-300"
        style={{
          opacity: c.imageOpacity,
          filter: c.imageFilter,
          willChange: 'transform',
        }}
      />

      {/* Lớp phủ sáng/tối dịu đảm bảo độ tương phản cao */}
      <div
        className="absolute inset-0 transition-all duration-300"
        style={{ background: c.overlayBg }}
      />

      {/* Lưới giấy ô vở mờ */}
      <div
        className="absolute inset-0 bg-grid-paper transition-opacity duration-300"
        style={{ opacity: c.gridOpacity }}
      />

      {/* 2 quầng sáng pastel trôi nhẹ */}
      <div
        className={`absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full blur-3xl animate-blob ${
          isDark ? 'bg-indigo-600/35' : 'bg-indigo-300/30'
        }`}
        style={{ opacity: c.blobOpacity }}
      />
      <div
        className={`absolute -bottom-28 -right-24 w-[460px] h-[460px] rounded-full blur-3xl animate-blob-delayed ${
          isDark ? 'bg-sky-500/25' : 'bg-sky-300/30'
        }`}
        style={{ opacity: c.blobOpacity }}
      />

      {/* Các icon chủ đề học tập lơ lửng nhẹ ở viền màn hình */}
      {showIcons && (
        <div className="hidden sm:block" style={{ opacity: c.iconOpacity }}>
          <div className={`absolute top-[10%] left-[4%] w-11 h-11 rounded-2xl border text-indigo-400 flex items-center justify-center backdrop-blur-sm animate-study-bob ${iconCardCls}`}>
            <BookOpen size={20} strokeWidth={1.75} />
          </div>
          <div className={`absolute top-[16%] right-[5%] w-12 h-12 rounded-2xl border text-sky-400 flex items-center justify-center backdrop-blur-sm animate-study-bob-reverse ${iconCardCls}`}>
            <GraduationCap size={22} strokeWidth={1.75} />
          </div>
          <div className={`absolute top-[48%] left-[2.5%] w-10 h-10 rounded-xl border text-amber-400 flex items-center justify-center backdrop-blur-sm animate-study-bob-slow ${iconCardCls}`}>
            <Lightbulb size={18} strokeWidth={1.75} />
          </div>
          <div className={`absolute top-[52%] right-[3%] w-10 h-10 rounded-xl border text-violet-400 flex items-center justify-center backdrop-blur-sm animate-study-bob ${iconCardCls}`}>
            <Atom size={18} strokeWidth={1.75} />
          </div>
          <div className={`absolute bottom-[14%] left-[7%] w-10 h-10 rounded-2xl border text-emerald-400 flex items-center justify-center backdrop-blur-sm animate-study-bob-reverse ${iconCardCls}`}>
            <Calculator size={18} strokeWidth={1.75} />
          </div>
          <div className={`absolute bottom-[10%] right-[7%] w-11 h-11 rounded-2xl border text-indigo-400 flex items-center justify-center backdrop-blur-sm animate-study-bob-slow ${iconCardCls}`}>
            <PenTool size={18} strokeWidth={1.75} />
          </div>
          <div className={`hidden lg:flex absolute top-[32%] left-[12%] w-8 h-8 rounded-xl border text-amber-400 items-center justify-center backdrop-blur-sm animate-study-bob-reverse ${iconCardCls}`}>
            <Sparkles size={15} strokeWidth={1.75} />
          </div>
          <div className={`hidden lg:flex absolute bottom-[28%] right-[11%] w-9 h-9 rounded-xl border text-emerald-400 items-center justify-center backdrop-blur-sm animate-study-bob ${iconCardCls}`}>
            <Award size={16} strokeWidth={1.75} />
          </div>
        </div>
      )}
    </div>
  );
}
