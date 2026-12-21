import { useEffect, useState } from 'react';
import { Award, AlertTriangle, Ban, ChevronDown, ChevronUp, TrendingUp, TrendingDown } from 'lucide-react';
import api from '../../services/api';
import { formatDateTime } from '../../utils/date';

export default function TutorKarmaCard() {
  const [data, setData] = useState<any | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    api
      .get('/api/v1/karma/my?limit=10')
      .then((res) => setData(res.data))
      .catch(() => setData(null));
  }, []);

  if (!data) return null;

  const score = Number(data.karmaScore ?? 100);
  const status = data.status || { level: 'NORMAL', label: 'Bình thường', restricted: false };
  const logs: any[] = Array.isArray(data.logs) ? data.logs : [];

  const badgeCls =
    status.level === 'TRUSTED'
      ? 'bg-amber-100 text-amber-800 border-amber-200'
      : status.level === 'RESTRICTED'
        ? 'bg-rose-100 text-rose-700 border-rose-200'
        : status.level === 'WARNING'
          ? 'bg-orange-100 text-orange-700 border-orange-200'
          : 'bg-emerald-100 text-emerald-700 border-emerald-200';

  const Icon =
    status.level === 'TRUSTED'
      ? Award
      : status.level === 'RESTRICTED'
        ? Ban
        : status.level === 'WARNING'
          ? AlertTriangle
          : Award;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${badgeCls}`}>
            <Icon size={18} />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2 flex-wrap">
              <span>
                Điểm tín nhiệm Karma: <span className="font-mono text-indigo-600">{score}/150</span>
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeCls}`}>
                {status.label}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              ≥110: ưu tiên top ghép lớp • &lt;40: tạm khóa nhận lớp mới
            </div>
          </div>
        </div>

        {logs.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
          >
            <span>{expanded ? 'Thu gọn' : `Xem lịch sử (${logs.length})`}</span>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        )}
      </div>

      {expanded && logs.length > 0 && (
        <div className="px-5 pb-4 pt-3 border-t border-slate-100 space-y-2 max-h-56 overflow-y-auto bg-slate-50/40">
          {logs.map((log) => {
            const positive = Number(log.delta) >= 0;
            return (
              <div
                key={log.id}
                className="flex items-center justify-between gap-3 text-xs bg-white px-3 py-2 rounded-xl border border-slate-100"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {positive ? (
                    <TrendingUp size={14} className="text-emerald-600 shrink-0" />
                  ) : (
                    <TrendingDown size={14} className="text-rose-600 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-700 truncate">{log.reason}</div>
                    <div className="text-[10px] text-slate-400">{formatDateTime(log.createdAt)}</div>
                  </div>
                </div>
                <span
                  className={`font-mono font-black shrink-0 ${
                    positive ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {positive ? `+${log.delta}` : log.delta}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
