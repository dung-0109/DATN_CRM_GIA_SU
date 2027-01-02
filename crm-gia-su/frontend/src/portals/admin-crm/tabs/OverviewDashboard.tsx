import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  FileCheck,
  GraduationCap,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import ClassHealthWidget from './ClassHealthWidget';

interface DonutSegment {
  label: string;
  value: number;
  color: string;
  bgClass: string;
}

function InteractiveDonutChart({
  segments,
  centerTitle,
  centerSubtitle,
  formatValue = (v: number) => String(v),
  size = 168,
  strokeWidth = 22,
}: {
  segments: DonutSegment[];
  centerTitle: string;
  centerSubtitle: string;
  formatValue?: (v: number) => string;
  size?: number;
  strokeWidth?: number;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const total = segments.reduce((acc, s) => acc + Math.max(0, s.value), 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const arcs = segments.map((seg) => {
    const safeVal = Math.max(0, seg.value);
    const ratio = total > 0 ? safeVal / total : 0;
    const dashLength = ratio * circumference;
    const dashOffset = -cumulativeOffset;
    cumulativeOffset += dashLength;
    return { ...seg, safeVal, ratio, dashLength, dashOffset };
  });

  const active = hoveredIdx !== null ? arcs[hoveredIdx] : null;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
          />
          {total > 0 &&
            arcs.map((arc, idx) => {
              if (arc.safeVal <= 0) return null;
              const isHovered = hoveredIdx === idx;
              return (
                <circle
                  key={arc.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={`${Math.max(0, arc.dashLength - 2)} ${circumference}`}
                  strokeDashoffset={arc.dashOffset}
                  strokeLinecap="butt"
                  className="transition-all duration-200 cursor-pointer"
                  opacity={hoveredIdx === null || isHovered ? 1 : 0.45}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              );
            })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate max-w-[100px]">
            {active ? active.label : centerSubtitle}
          </span>
          <span className="text-sm sm:text-base font-black text-slate-900 font-mono leading-tight mt-0.5 truncate max-w-[112px]">
            {active ? formatValue(active.safeVal) : centerTitle}
          </span>
          {active && (
            <span className="text-[10px] font-bold text-indigo-600 mt-0.5">
              {Math.round(active.ratio * 100)}%
            </span>
          )}
        </div>
      </div>

      <div className="w-full space-y-1.5 text-xs">
        {arcs.map((arc, idx) => (
          <div
            key={arc.label}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg transition-colors cursor-default ${
              hoveredIdx === idx ? 'bg-slate-100' : 'hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: arc.color }}
              />
              <span className="text-slate-600 font-medium truncate">{arc.label}</span>
            </span>
            <span className="flex items-center gap-2 shrink-0 font-mono">
              <strong className="text-slate-800">{formatValue(arc.safeVal)}</strong>
              <span className="text-[10px] text-slate-400 w-8 text-right">
                {total > 0 ? `${Math.round(arc.ratio * 100)}%` : '0%'}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const formatShortMoney = (v: number) => {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(v % 1_000_000 === 0 ? 0 : 1)}tr`;
  if (v >= 1_000) return `${Math.round(v / 1_000)}k`;
  return String(v);
};

interface OverviewDashboardProps {
  adminName: string;
  escrowStats: any;
  stats: any;
  tutors: any[];
  parents: any[];
  tutorRequests: any[];
  classes: any[];
  pendingTutors: any[];
  reviewsList: any[];
  disputesList: any[];
  warrantyRequests: any[];
  refundSlips: any[];
  kycWaitingCount: number;
  newRequestsCount: number;
  onNavigateTab: (tab: any) => void;
  onOpenRefundSlips?: () => void;
  onOpenWarrantyRequests?: () => void;
  onOpenSessionDisputes?: () => void;
  onOpenRequestDetail?: (requestId: string) => void;
  onOpenClassDetail: (classId: string) => void;
  onOpenTutorDetail: (tutor: any) => void;
  onOpenSuggestModal: (request: any) => void;
}

export default function OverviewDashboard({
  adminName,
  escrowStats,
  stats,
  tutors,
  parents,
  tutorRequests,
  classes,
  pendingTutors,
  reviewsList,
  disputesList,
  warrantyRequests,
  refundSlips,
  kycWaitingCount,
  newRequestsCount,
  onNavigateTab,
  onOpenRefundSlips,
  onOpenWarrantyRequests,
  onOpenSessionDisputes,
  onOpenRequestDetail,
  onOpenClassDetail,
  onOpenTutorDetail,
  onOpenSuggestModal,
}: OverviewDashboardProps) {
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);

  const metrics = useMemo(() => {
    const totalCollected = Number(escrowStats?.totalDepositCollected ?? escrowStats?.totalHeldDeposit ?? 0);
    const totalRefunded = Number(escrowStats?.totalDepositRefunded ?? escrowStats?.totalRefundedDeposit ?? 0);
    const totalCenterRev = Number(
      escrowStats?.totalCenterRevenue ??
        escrowStats?.netEscrowRevenue ??
        escrowStats?.totalForfeitedDeposit ??
        stats?.totalRevenue ??
        0,
    );
    const totalHolding =
      escrowStats?.totalHoldingDeposit !== undefined && escrowStats?.totalHoldingDeposit !== null
        ? Math.max(0, Number(escrowStats.totalHoldingDeposit))
        : Math.max(0, totalCollected - totalRefunded - totalCenterRev);

    const approvedTutors = tutors.filter((t) => t.approvalStatus === 'APPROVED').length;
    const teachingClasses = classes.filter((c) => c.status === 'TEACHING').length;
    const trialClasses = classes.filter((c) => c.status === 'TRIAL').length;
    const depositClasses = classes.filter((c) => c.status === 'DEPOSIT').length;
    const closedClasses = classes.filter((c) => c.status === 'CLOSED').length;

    const reqNew = tutorRequests.filter((r) => r.status === 'NEW').length;
    const reqPublished = tutorRequests.filter((r) => r.status === 'PUBLISHED').length;
    const reqConsulting = tutorRequests.filter((r) => r.status === 'CONSULTING').length;
    const reqMatched = tutorRequests.filter((r) => r.status === 'MATCHED').length;
    const reqCancelled = tutorRequests.filter((r) => r.status === 'CANCELLED').length;

    const pendingDisputes = disputesList.filter((d) => d.status !== 'RESOLVED' && d.status !== 'CLOSED').length;
    const pendingWarranty = warrantyRequests.filter((w) => (w.warrantyStatus || w.status) === 'PENDING').length;
    const pendingRefunds = refundSlips.filter((s) => s.status === 'PENDING_TRANSFER' || s.status === 'DISPUTED').length;
    const urgentTotal = kycWaitingCount + pendingDisputes + pendingWarranty + pendingRefunds;

    const conversionRate =
      tutorRequests.length > 0 ? Math.round((reqMatched / tutorRequests.length) * 100) : 0;

    // Điểm đánh giá trung bình
    let ratingSum = 0;
    const starCounts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviewsList.forEach((r) => {
      const val = Math.max(1, Math.min(5, Math.round(Number(r.rating || 5))));
      starCounts[val] += 1;
      ratingSum += Number(r.rating || 5);
    });
    const avgRating = reviewsList.length > 0 ? ratingSum / reviewsList.length : 0;

    // Thống kê môn học phổ biến (gộp từ yêu cầu tìm gia sư)
    const subjectMap = new Map<string, number>();
    tutorRequests.forEach((r) => {
      const subj = (r.subject || 'Khác').trim();
      subjectMap.set(subj, (subjectMap.get(subj) || 0) + 1);
    });
    const topSubjects = Array.from(subjectMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    // Xu hướng 6 tháng gần nhất (tính từ createdAt thực tế)
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      return {
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: `T${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}`,
        requests: 0,
        classes: 0,
      };
    });
    const monthLookup = new Map(months.map((m) => [m.key, m]));
    tutorRequests.forEach((r) => {
      if (!r.createdAt) return;
      const d = new Date(r.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = monthLookup.get(key);
      if (bucket) bucket.requests += 1;
    });
    classes.forEach((c) => {
      if (!c.createdAt) return;
      const d = new Date(c.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = monthLookup.get(key);
      if (bucket) bucket.classes += 1;
    });

    const maxMonthVal = Math.max(
      1,
      ...months.map((m) => Math.max(m.requests, m.classes)),
    );

    return {
      totalCollected,
      totalRefunded,
      totalCenterRev,
      totalHolding,
      approvedTutors,
      teachingClasses,
      trialClasses,
      depositClasses,
      closedClasses,
      reqNew,
      reqPublished,
      reqConsulting,
      reqMatched,
      reqCancelled,
      pendingDisputes,
      pendingWarranty,
      pendingRefunds,
      urgentTotal,
      conversionRate,
      avgRating,
      starCounts,
      topSubjects,
      months,
      maxMonthVal,
    };
  }, [
    escrowStats,
    stats,
    tutors,
    tutorRequests,
    classes,
    reviewsList,
    disputesList,
    warrantyRequests,
    refundSlips,
    kycWaitingCount,
  ]);

  const escrowSegments: DonutSegment[] = [
    { label: 'Doanh thu phí & phạt', value: metrics.totalCenterRev, color: '#4f46e5', bgClass: 'bg-indigo-600' },
    { label: 'Đã hoàn trả GS', value: metrics.totalRefunded, color: '#10b981', bgClass: 'bg-emerald-500' },
    { label: 'Đang tạm giữ', value: metrics.totalHolding, color: '#f59e0b', bgClass: 'bg-amber-500' },
  ];

  const classSegments: DonutSegment[] = [
    { label: 'Đang giảng dạy', value: metrics.teachingClasses, color: '#10b981', bgClass: 'bg-emerald-500' },
    { label: 'Đang dạy thử', value: metrics.trialClasses, color: '#4f46e5', bgClass: 'bg-indigo-600' },
    { label: 'Chờ nộp cọc', value: metrics.depositClasses, color: '#f59e0b', bgClass: 'bg-amber-500' },
    { label: 'Đã kết thúc', value: metrics.closedClasses, color: '#94a3b8', bgClass: 'bg-slate-400' },
  ];

  const subjectColors = [
    'bg-indigo-600',
    'bg-sky-500',
    'bg-emerald-500',
    'bg-violet-500',
    'bg-amber-500',
    'bg-rose-500',
  ];

  const topSubjectMax = Math.max(1, metrics.topSubjects[0]?.count || 1);
  const reqTotal = Math.max(1, tutorRequests.length);

  return (
    <div className="space-y-5 text-left">
      {/* Header điều hành gọn gàng */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-600">
            <TrendingUp size={13} /> BẢNG ĐIỀU HÀNH TỔNG QUAN
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
            Xin chào, {adminName || 'Quản trị viên'}
          </h2>
          <p className="text-xs text-slate-500">
            Số liệu thời gian thực về doanh thu ký quỹ, vận hành lớp học, đội ngũ gia sư và chất lượng giảng dạy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('pending-tutors')}
            className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-bold text-xs rounded-xl cursor-pointer transition-colors inline-flex items-center gap-1.5"
          >
            <FileCheck size={14} /> Duyệt KYC ({kycWaitingCount})
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('matching')}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-xs"
          >
            <RefreshCw size={14} /> Điều phối lớp ({newRequestsCount} mới)
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('reports')}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer transition-colors inline-flex items-center gap-1.5"
          >
            <DollarSign size={14} /> Báo cáo
          </button>
        </div>
      </div>

      {/* Hàng 1: 6 thẻ KPI tổng quát */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('reports')}
          className="text-left bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-emerald-300 shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Doanh thu TT</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <DollarSign size={15} />
            </span>
          </div>
          <div>
            <div className="text-lg font-black text-slate-900 font-mono truncate">
              {formatShortMoney(metrics.totalCenterRev)} đ
            </div>
            <div className="text-[11px] text-emerald-600 font-semibold truncate">
              {metrics.totalCenterRev.toLocaleString('vi-VN')} đ
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('reports')}
          className="text-left bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-amber-300 shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Tổng tiền cọc ký quỹ</span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Wallet size={15} />
            </span>
          </div>
          <div>
            <div className="text-lg font-black text-slate-900 font-mono truncate">
              {formatShortMoney(metrics.totalCollected)} đ
            </div>
            <div className="text-[11px] text-amber-600 font-semibold truncate">
              Hoàn: {formatShortMoney(metrics.totalRefunded)} đ
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('classes')}
          className="text-left bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-indigo-300 shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Lớp đang dạy</span>
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <BookOpen size={15} />
            </span>
          </div>
          <div>
            <div className="text-lg font-black text-slate-900 font-mono">{metrics.teachingClasses}</div>
            <div className="text-[11px] text-indigo-600 font-semibold truncate">
              {metrics.trialClasses} dạy thử • {metrics.depositClasses} chờ cọc
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('users')}
          className="text-left bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-violet-300 shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Gia sư</span>
            <span className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <GraduationCap size={15} />
            </span>
          </div>
          <div>
            <div className="text-lg font-black text-slate-900 font-mono">{tutors.length}</div>
            <div className="text-[11px] text-violet-600 font-semibold truncate">
              {metrics.approvedTutors} đã duyệt KYC
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('users')}
          className="text-left bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-sky-300 shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Phụ huynh</span>
            <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Users size={15} />
            </span>
          </div>
          <div>
            <div className="text-lg font-black text-slate-900 font-mono">{parents.length}</div>
            <div className="text-[11px] text-sky-600 font-semibold truncate">
              {tutorRequests.length} yêu cầu • {metrics.conversionRate}% chốt
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            if (kycWaitingCount > 0) onNavigateTab('pending-tutors');
            else if (metrics.pendingRefunds > 0) {
              if (onOpenRefundSlips) onOpenRefundSlips();
              else onNavigateTab('reports');
            } else if (metrics.pendingWarranty > 0) {
              if (onOpenWarrantyRequests) onOpenWarrantyRequests();
              else onNavigateTab('classes');
            } else if (metrics.pendingDisputes > 0) {
              if (onOpenSessionDisputes) onOpenSessionDisputes();
              else onNavigateTab('disputes');
            } else onNavigateTab('disputes');
          }}
          className={`text-left p-4 rounded-2xl border shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-2 ${
            metrics.urgentTotal > 0
              ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
              : 'bg-emerald-50/60 border-emerald-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Cần xử lý</span>
            <span
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                metrics.urgentTotal > 0 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'
              }`}
            >
              {metrics.urgentTotal > 0 ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}
            </span>
          </div>
          <div>
            <div
              className={`text-lg font-black font-mono ${
                metrics.urgentTotal > 0 ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {metrics.urgentTotal}
            </div>
            <div className="text-[11px] text-slate-600 font-semibold truncate">
              {metrics.urgentTotal > 0
                ? `${kycWaitingCount} KYC • ${metrics.pendingDisputes + metrics.pendingWarranty} KN/BH`
                : 'Đã xử lý sạch'}
            </div>
          </div>
        </button>
      </div>

      {/* Hàng 2: Biểu đồ cột xu hướng 6 tháng (7 cols) + Donut dòng tiền Escrow (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-800">Xu hướng Yêu cầu & Lớp học (6 tháng gần nhất)</h4>
              <p className="text-[11px] text-slate-400">So sánh số yêu cầu tìm gia sư phát sinh và số lớp được tạo theo tháng</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" /> Yêu cầu
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Lớp học
              </span>
            </div>
          </div>

          <div className="relative pt-4 pb-2">
            {/* Gridlines */}
            <div className="h-52 flex flex-col justify-between pointer-events-none absolute inset-x-0 top-4 bottom-8">
              {[4, 3, 2, 1, 0].map((tick) => (
                <div key={tick} className="flex items-center gap-2">
                  <span className="w-7 text-right text-[10px] font-mono text-slate-400 shrink-0">
                    {Math.round((metrics.maxMonthVal * tick) / 4)}
                  </span>
                  <div className="flex-1 border-t border-dashed border-slate-200/80" />
                </div>
              ))}
            </div>

            {/* Columns */}
            <div className="relative z-10 h-52 pl-9 flex items-end justify-around gap-2 sm:gap-4">
              {metrics.months.map((m, idx) => {
                const reqPct = Math.round((m.requests / metrics.maxMonthVal) * 100);
                const clsPct = Math.round((m.classes / metrics.maxMonthVal) * 100);
                const isHovered = hoveredMonthIdx === idx;
                return (
                  <div
                    key={m.key}
                    onMouseEnter={() => setHoveredMonthIdx(idx)}
                    onMouseLeave={() => setHoveredMonthIdx(null)}
                    className="relative flex-1 h-full flex flex-col items-center justify-end group cursor-default"
                  >
                    {isHovered && (
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full bg-slate-900 text-white text-[10px] rounded-lg px-2.5 py-1.5 shadow-lg whitespace-nowrap z-20 pointer-events-none">
                        <div className="font-bold text-slate-200 mb-0.5">{m.label}</div>
                        <div className="flex items-center gap-2">
                          <span className="text-indigo-300">Yêu cầu: <strong>{m.requests}</strong></span>
                          <span className="text-emerald-300">Lớp: <strong>{m.classes}</strong></span>
                        </div>
                      </div>
                    )}

                    <div
                      className={`w-full max-w-[44px] h-full flex items-end justify-center gap-1 px-1 rounded-t-lg transition-colors ${
                        isHovered ? 'bg-slate-100/80' : ''
                      }`}
                    >
                      <div
                        className="w-1/2 rounded-t-md bg-indigo-500 group-hover:bg-indigo-600 transition-all duration-300"
                        style={{ height: `${m.requests > 0 ? Math.max(6, reqPct) : 2}%`, opacity: m.requests > 0 ? 1 : 0.25 }}
                        title={`${m.label}: ${m.requests} yêu cầu`}
                      />
                      <div
                        className="w-1/2 rounded-t-md bg-emerald-500 group-hover:bg-emerald-600 transition-all duration-300"
                        style={{ height: `${m.classes > 0 ? Math.max(6, clsPct) : 2}%`, opacity: m.classes > 0 ? 1 : 0.25 }}
                        title={`${m.label}: ${m.classes} lớp học`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* X-axis labels */}
            <div className="pl-9 pt-2 flex justify-around gap-2 sm:gap-4">
              {metrics.months.map((m, idx) => (
                <div
                  key={m.key}
                  className={`flex-1 text-center text-[11px] font-semibold ${
                    hoveredMonthIdx === idx ? 'text-indigo-600' : 'text-slate-500'
                  }`}
                >
                  {m.label}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>Tổng yêu cầu: <strong className="text-slate-800">{tutorRequests.length}</strong> • Tổng lớp: <strong className="text-slate-800">{classes.length}</strong></span>
            <button
              type="button"
              onClick={() => onNavigateTab('matching')}
              className="text-indigo-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Mở điều phối <ArrowRight size={12} />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-800">Cơ cấu Dòng tiền Ký quỹ</h4>
              <p className="text-[11px] text-slate-400">Chuẩn cọc: 40% học phí tháng đầu (4 tuần)</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('reports')}
              className="text-[11px] font-bold text-indigo-600 hover:underline shrink-0 cursor-pointer"
            >
              Chi tiết &rarr;
            </button>
          </div>

          <InteractiveDonutChart
            segments={escrowSegments}
            centerSubtitle="Tổng cọc"
            centerTitle={`${formatShortMoney(metrics.totalCollected)} đ`}
            formatValue={(v) => `${formatShortMoney(v)} đ`}
          />
        </div>
      </div>

      {/* Hàng 3: 3 biểu đồ phân tích vận hành */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Donut 1: Trạng thái lớp học */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-800">Phân bố Trạng thái lớp</h4>
              <p className="text-[11px] text-slate-400">Tỷ trọng theo từng giai đoạn hợp đồng</p>
            </div>
            <BookOpen size={16} className="text-indigo-500 shrink-0" />
          </div>
          <InteractiveDonutChart
            segments={classSegments}
            centerSubtitle="Tổng lớp"
            centerTitle={String(classes.length)}
            size={152}
            strokeWidth={20}
          />
        </div>

        {/* Bar ngang: Top môn học phổ biến */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-800">Top môn học có nhu cầu cao</h4>
                <p className="text-[11px] text-slate-400">Thống kê từ {tutorRequests.length} yêu cầu tìm gia sư</p>
              </div>
              <GraduationCap size={16} className="text-violet-500 shrink-0" />
            </div>

            {metrics.topSubjects.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">Chưa có dữ liệu môn học.</div>
            ) : (
              <div className="space-y-3">
                {metrics.topSubjects.map((subj, idx) => {
                  const widthPct = Math.max(8, Math.round((subj.count / topSubjectMax) * 100));
                  const sharePct = Math.round((subj.count / reqTotal) * 100);
                  return (
                    <div key={subj.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 truncate">{subj.name}</span>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          <strong className="text-slate-800">{subj.count}</strong> ({sharePct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${subjectColors[idx % subjectColors.length]} transition-all duration-500`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>{metrics.topSubjects.length} môn đang có lớp</span>
            <button
              type="button"
              onClick={() => onNavigateTab('matching')}
              className="text-indigo-600 font-bold hover:underline cursor-pointer"
            >
              Xem yêu cầu &rarr;
            </button>
          </div>
        </div>

        {/* Phễu chuyển đổi & Chất lượng đánh giá */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-800">Phễu ghép lớp & Đánh giá</h4>
                <p className="text-[11px] text-slate-400">Hiệu suất chốt lớp và mức độ hài lòng</p>
              </div>
              <Sparkles size={16} className="text-amber-500 shrink-0" />
            </div>

            {/* Phễu chuyển đổi */}
            <div className="space-y-2.5">
              {[
                { label: 'Mới tiếp nhận', count: metrics.reqNew, color: 'bg-sky-500' },
                { label: 'Đang tuyển trên bảng tin', count: metrics.reqPublished, color: 'bg-indigo-500' },
                { label: 'Đang ghép / Dạy thử', count: metrics.reqConsulting, color: 'bg-amber-500' },
                { label: 'Chốt thành công', count: metrics.reqMatched, color: 'bg-emerald-500' },
                { label: 'Đã hủy', count: metrics.reqCancelled, color: 'bg-slate-400' },
              ].map((step) => (
                <div key={step.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-600">{step.label}</span>
                    <span className="font-mono font-bold text-slate-800">{step.count}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${step.color} transition-all duration-500`}
                      style={{ width: `${step.count > 0 ? Math.max(6, Math.round((step.count / reqTotal) * 100)) : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Tóm tắt đánh giá sao */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 inline-flex items-center gap-1">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  Đánh giá trung bình
                </span>
                <span className="text-sm font-black text-amber-600 font-mono">
                  {reviewsList.length > 0 ? `${metrics.avgRating.toFixed(1)} / 5.0` : 'Chưa có'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {[5, 4, 3, 2, 1].map((star) => {
                  const cnt = metrics.starCounts[star] || 0;
                  const pct = reviewsList.length > 0 ? Math.round((cnt / reviewsList.length) * 100) : 0;
                  return (
                    <div key={star} className="flex-1 text-center" title={`${star} sao: ${cnt} lượt (${pct}%)`}>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={star >= 4 ? 'h-full bg-amber-400' : star === 3 ? 'h-full bg-sky-400' : 'h-full bg-rose-400'}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-mono">{star}★ ({cnt})</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 inline-flex items-center gap-1">
              <Award size={12} className="text-emerald-600" /> Tỷ lệ chốt: <strong className="text-emerald-700">{metrics.conversionRate}%</strong>
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('disputes')}
              className="text-indigo-600 font-bold hover:underline cursor-pointer"
            >
              Xem đánh giá &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Hàng 4: Cảnh báo sớm sức khỏe lớp học */}
      <ClassHealthWidget onOpenClass={onOpenClassDetail} />

      {/* Hàng 5: Việc cần xử lý ngay */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck size={16} className="text-amber-500" />
              Hồ sơ KYC chờ duyệt ({kycWaitingCount})
            </h4>
            <button
              type="button"
              onClick={() => onNavigateTab('pending-tutors')}
              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              Xem tất cả &rarr;
            </button>
          </div>
          {pendingTutors.length === 0 ? (
            <p className="text-xs text-slate-400 py-5 text-center">Không có hồ sơ KYC tồn đọng.</p>
          ) : (
            <div className="space-y-2">
              {pendingTutors.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 truncate">{t.fullName}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {t.qualification} • {t.user?.phone}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenTutorDetail(t)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-lg cursor-pointer shrink-0"
                  >
                    Kiểm tra
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <ClipboardList size={16} className="text-indigo-600" />
              Yêu cầu tìm gia sư mới ({metrics.reqNew})
            </h4>
            <button
              type="button"
              onClick={() => onNavigateTab('matching')}
              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              Điều phối ngay &rarr;
            </button>
          </div>
          {tutorRequests.filter((r) => r.status === 'NEW').length === 0 ? (
            <p className="text-xs text-slate-400 py-5 text-center inline-flex items-center justify-center gap-1.5 w-full">
              <Clock size={14} /> Tất cả yêu cầu mới đã được tiếp nhận điều phối.
            </p>
          ) : (
            <div className="space-y-2">
              {tutorRequests
                .filter((r) => r.status === 'NEW')
                .slice(0, 4)
                .map((req) => (
                  <div
                    key={req.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate">
                        {req.subject} ({req.grade}) • Bé {req.student?.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {req.sessionsPerWeek}b/tuần • {Number(req.budgetPerSession || 0).toLocaleString('vi-VN')}đ/b
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenRequestDetail) onOpenRequestDetail(req.id);
                        else {
                          onNavigateTab('matching');
                          onOpenSuggestModal(req);
                        }
                      }}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-lg cursor-pointer shrink-0"
                    >
                      Xem &amp; Duyệt
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
