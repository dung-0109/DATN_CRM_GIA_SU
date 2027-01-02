import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Star,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FileText,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';

const RUBRIC_ITEMS = [
  {
    name: '1. Môn học & Khối lớp',
    weight: '30%',
    rules: 'Khớp đúng môn + khối lớp: 30% • Đúng môn, khác khối: 18% • Chưa đăng ký môn: 0% (cảnh báo)',
  },
  {
    name: '2. Lịch rảnh & Xung đột lịch',
    weight: '25%',
    rules: 'Trùng lớp đang dạy: 0% • Khớp 100% ca rảnh: 25% • Khớp 1 phần: 20% • Chưa khai báo lịch rảnh: 15% • Lệch ca rảnh: 12%',
  },
  {
    name: '3. Khu vực & Hình thức dạy',
    weight: '15%',
    rules: 'Online hoặc khớp quận/huyện: 15% • Cùng tỉnh/TP: 12% • Chưa khai khu vực: 10% • Khác khu vực: 6%',
  },
  {
    name: '4. Yêu cầu cá nhân & Bằng cấp',
    weight: '15%',
    rules: 'Đúng giới tính: +5% • Đúng loại GS (GV/SV): +5% • Trình độ (Sư phạm/GV/ThS: +5% • ĐH/SV: +4% • Khác: +2%)',
  },
  {
    name: '5. Uy tín, Karma & Dạy thử',
    weight: '15%',
    rules: 'Rating sao: tối đa 6% • Điểm Karma (mốc 120): tối đa 5% • Tỷ lệ đậu dạy thử: tối đa 4% (chưa dạy thử: 2%)',
  },
];

const getLevelMeta = (percent: number) => {
  if (percent >= 85) return { label: 'Rất phù hợp', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', bar: 'bg-emerald-500' };
  if (percent >= 70) return { label: 'Phù hợp', cls: 'bg-sky-50 text-sky-700 border-sky-200', bar: 'bg-sky-500' };
  if (percent >= 50) return { label: 'Cân nhắc', cls: 'bg-amber-50 text-amber-700 border-amber-200', bar: 'bg-amber-500' };
  return { label: 'Chưa phù hợp', cls: 'bg-rose-50 text-rose-700 border-rose-200', bar: 'bg-rose-500' };
};

export default function AdminRequestCandidates({
  requestId,
  onBack,
  onChanged,
}: {
  requestId: string;
  onBack: () => void;
  onChanged?: () => void;
}) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState<any | null>(null);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [showRubric, setShowRubric] = useState(true);

  const [search, setSearch] = useState('');
  const [scoreFilter, setScoreFilter] = useState<'ALL' | '70' | '50' | 'EXACT_SUBJECT' | 'NO_CONFLICT'>('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [confirmPropose, setConfirmPropose] = useState<{ tutorId: string; tutorName: string; percent: number } | null>(null);
  const [proposing, setProposing] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reqRes, candRes] = await Promise.all([
        api.get(`/api/v1/matching/requests/${requestId}`),
        api.get(`/api/v1/matching/requests/${requestId}/suggest`),
      ]);
      setRequest(reqRes.data);
      const list = Array.isArray(candRes.data) ? candRes.data : [];
      setCandidates(list);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Không thể tải danh sách ứng viên');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [requestId]);

  const appliedCandidates = useMemo(
    () => candidates.filter((c) => c.hasApplied !== false),
    [candidates],
  );

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appliedCandidates.filter((c) => {
      const pct = Number(c.matchScore ?? 0);
      const subjItem = (c.scoreBreakdown || []).find((b: any) => b.key === 'subject');
      const matchSearch =
        !q ||
        (c.tutorName || '').toLowerCase().includes(q) ||
        (c.qualification || '').toLowerCase().includes(q) ||
        (Array.isArray(c.subjects) && c.subjects.join(' ').toLowerCase().includes(q));
      const matchFilter =
        scoreFilter === 'ALL'
          ? true
          : scoreFilter === '70'
            ? pct >= 70
            : scoreFilter === '50'
              ? pct >= 50
              : scoreFilter === 'EXACT_SUBJECT'
                ? Number(subjItem?.score || 0) >= 30
                : !c.hasScheduleConflict;
      return matchSearch && matchFilter;
    });
  }, [appliedCandidates, search, scoreFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCandidates.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedCandidates = filteredCandidates.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleConfirmPropose = async () => {
    if (!confirmPropose || !request) return;
    setProposing(true);
    try {
      await api.post(`/api/v1/matching/requests/${request.id}/propose`, {
        tutorId: confirmPropose.tutorId,
      });
      toast.success(`Đã đề xuất gia sư ${confirmPropose.tutorName} cho phụ huynh duyệt!`);
      setConfirmPropose(null);
      onChanged?.();
      navigate(`/admin/requests/${request.id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Đề xuất gia sư thất bại');
    } finally {
      setProposing(false);
    }
  };

  return (
    <div className="space-y-4 text-left">
      {/* Sticky Top Header */}
      <div className="sticky -top-4 sm:-top-6 z-20 -mt-1 pt-2 pb-2 bg-[#f8fafc]/95 backdrop-blur-sm">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <ArrowLeft size={14} /> Quay lại
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                Chọn Ứng Viên — {request ? `${request.subject} (${request.grade})` : 'Đang tải...'}
              </h1>
              {request && (
                <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2 mt-0.5">
                  <span>Học sinh: <strong className="text-slate-700">{request.student?.fullName || '—'}</strong></span>
                  <span>• {request.learningMode === 'ONLINE' ? 'Online' : [request.district, request.province].filter(Boolean).join(', ') || 'Tại nhà'}</span>
                  <span>• <strong className="text-indigo-600">{appliedCandidates.length}</strong> gia sư đã ứng tuyển</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowRubric((v) => !v)}
              className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                showRubric
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <HelpCircle size={14} /> Tiêu chí tính %
              {showRubric ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/admin/requests/${requestId}`)}
              className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileText size={14} /> Chi tiết yêu cầu
            </button>
            <button
              type="button"
              onClick={fetchData}
              className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer"
              title="Làm mới"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </div>

      {/* Rubric Table: Giải thích rõ 5 tiêu chí tính theo % */}
      {showRubric && (
        <section className="bg-white rounded-2xl border border-indigo-200/80 shadow-2xs overflow-hidden">
          <div className="px-5 py-3 bg-indigo-50/70 border-b border-indigo-100 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-indigo-900">
              Bảng tiêu chí chấm điểm mức độ phù hợp (Tổng trọng số: 100%)
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">≥ 85%: Rất phù hợp</span>
              <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">70–84%: Phù hợp</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">50–69%: Cân nhắc</span>
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">&lt; 50%: Chưa phù hợp</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 w-60">Tiêu chí</th>
                  <th className="px-4 py-2.5 w-24 text-center">Tỷ trọng</th>
                  <th className="px-4 py-2.5">Quy tắc tính %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {RUBRIC_ITEMS.map((item) => (
                  <tr key={item.name} className="hover:bg-slate-50/50">
                    <td className="px-4 py-2.5 font-bold text-slate-800">{item.name}</td>
                    <td className="px-4 py-2.5 text-center">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-mono font-extrabold text-[11px]">
                        {item.weight}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{item.rules}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500">
            <strong>Thứ tự ưu tiên xếp hạng:</strong> Không trùng lịch → Điểm Karma ≥ 40 → Tổng <strong>% phù hợp</strong> từ cao xuống thấp.
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs bg-white p-3.5 rounded-2xl border border-slate-200/90">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm tên gia sư, trình độ, môn dạy..."
              className="w-full pl-8 pr-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={scoreFilter}
            onChange={(e) => {
              setScoreFilter(e.target.value as any);
              setPage(1);
            }}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
          >
            <option value="ALL">Tất cả ứng viên ({appliedCandidates.length})</option>
            <option value="70">Phù hợp cao (≥ 70%)</option>
            <option value="50">Từ cân nhắc trở lên (≥ 50%)</option>
            <option value="EXACT_SUBJECT">Khớp đúng môn & khối lớp (30%)</option>
            <option value="NO_CONFLICT">Không trùng lịch dạy</option>
          </select>
        </div>
      </div>

      {/* Candidate List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-sm text-slate-400">
          Đang chấm điểm và sắp xếp ứng viên...
        </div>
      ) : filteredCandidates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-14 text-center space-y-2">
          <AlertTriangle size={30} className="mx-auto text-slate-300" />
          <div className="text-sm font-bold text-slate-600">Không có ứng viên nào khớp bộ lọc</div>
          <p className="text-xs text-slate-400">Hãy thử xóa từ khóa tìm kiếm hoặc chọn bộ lọc khác.</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {pagedCandidates.map((cand, idx) => {
            const rank = (safePage - 1) * pageSize + idx + 1;
            const totalPct = Math.round(Number(cand.matchScore ?? 0));
            const lvl = getLevelMeta(totalPct);
            const breakdown: any[] = Array.isArray(cand.scoreBreakdown) ? cand.scoreBreakdown : [];
            const warnings: string[] = Array.isArray(cand.warnings) ? cand.warnings : [];

            return (
              <div
                key={cand.tutorId}
                className={`bg-white rounded-2xl border shadow-2xs p-5 space-y-4 transition-colors ${
                  cand.hasScheduleConflict
                    ? 'border-rose-200'
                    : totalPct >= 70
                      ? 'border-emerald-200'
                      : 'border-slate-200/90'
                }`}
              >
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-white text-[10px] font-mono font-bold">
                        #{rank}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/tutors/${cand.tutorId}`)}
                        className="text-base font-extrabold text-slate-900 hover:text-indigo-600 cursor-pointer text-left"
                      >
                        {cand.tutorName}
                      </button>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border font-mono ${lvl.cls}`}>
                        {totalPct}% • {lvl.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                        <CheckCircle2 size={11} /> Đã ứng tuyển
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2.5">
                      <span>{cand.qualification || 'Đã duyệt KYC'}</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                        • <Star size={12} fill="#d97706" /> {Number(cand.ratingAvg || 5).toFixed(1)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-indigo-600 font-semibold">
                        • <Sparkles size={12} /> Karma {cand.karmaScore ?? 100}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {request?.proposedTutorId === cand.tutorId && (
                      <span className="px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                        Đang được đề xuất
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/tutors/${cand.tutorId}`)}
                      className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Eye size={14} /> Xem hồ sơ
                    </button>
                    {(() => {
                      const isClosedReq = request?.status === 'MATCHED' || request?.status === 'CANCELLED';
                      const isLockedByAssigned = Boolean(
                        request?.proposedTutorId &&
                          (request?.clientApprovedAt || request?.depositPaid || request?.depositReceiptUrl),
                      );
                      const isSameProposed = request?.proposedTutorId === cand.tutorId;
                      const isLowKarma = Number(cand.karmaScore ?? 100) < 40;
                      const disabled =
                        Boolean(cand.hasScheduleConflict) ||
                        isClosedReq ||
                        isLockedByAssigned ||
                        isSameProposed ||
                        isLowKarma;
                      const title = isClosedReq
                        ? 'Yêu cầu đã chốt lớp hoặc đã hủy'
                        : isLockedByAssigned
                          ? 'Phụ huynh đã duyệt / gia sư đã nộp cọc. Vui lòng dùng Ghép lại (Rematch) nếu muốn đổi gia sư.'
                          : isSameProposed
                            ? 'Gia sư này hiện đang được đề xuất tới phụ huynh'
                            : isLowKarma
                              ? 'Gia sư có điểm Karma dưới 40, tạm khóa nhận lớp mới'
                              : cand.hasScheduleConflict
                                ? cand.scheduleConflictReason || 'Gia sư bị trùng lịch dạy'
                                : 'Đề xuất gia sư này cho phụ huynh duyệt';
                      return (
                        <button
                          type="button"
                          disabled={disabled}
                          title={title}
                          onClick={() =>
                            setConfirmPropose({
                              tutorId: cand.tutorId,
                              tutorName: cand.tutorName,
                              percent: totalPct,
                            })
                          }
                          className={`px-4 py-2 text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow-xs ${
                            disabled
                              ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                          }`}
                        >
                          <Send size={13} /> Đề xuất cho PH duyệt
                        </button>
                      );
                    })()}
                  </div>
                </div>

                {/* 5 criteria breakdown in % */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  {breakdown.map((b: any) => {
                    const max = Number(b.maxScore || 1);
                    const score = Number(b.score || 0);
                    const pctOfTotal = score;
                    const weight = Number(b.weightPercent || max);
                    const fillPct = Math.min(100, Math.round((score / max) * 100));
                    const barColor =
                      fillPct >= 80 ? 'bg-emerald-500' : fillPct >= 50 ? 'bg-amber-500' : 'bg-rose-400';

                    return (
                      <div
                        key={b.key}
                        className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/80 space-y-1.5 flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-2 text-[11px]">
                          <span className="font-bold text-slate-700 leading-tight">{b.label}</span>
                          <span className="font-mono font-extrabold text-slate-900 shrink-0">
                            {pctOfTotal}%<span className="text-slate-400 font-semibold">/{weight}%</span>
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                          <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${fillPct}%` }} />
                        </div>
                        <div className="text-[11px] text-slate-500 leading-snug">{b.note}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Warnings */}
                {warnings.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {warnings.map((w, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold"
                      >
                        <AlertTriangle size={11} /> {w}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white rounded-2xl border border-slate-200/90 px-4 py-3 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Trang <strong className="text-slate-800">{safePage}</strong> / {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  <ChevronLeft size={14} /> Trước
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  Sau <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmPropose)}
        onCancel={() => setConfirmPropose(null)}
        onConfirm={handleConfirmPropose}
        title="Đề xuất gia sư cho phụ huynh duyệt?"
        confirmText={proposing ? 'Đang gửi...' : 'Xác nhận đề xuất'}
        message={
          confirmPropose
            ? `Bạn chọn gia sư ${confirmPropose.tutorName} (mức phù hợp ${confirmPropose.percent}%) để gửi sang phụ huynh xem và phê duyệt nhận lớp dạy thử?`
            : ''
        }
      />
    </div>
  );
}
