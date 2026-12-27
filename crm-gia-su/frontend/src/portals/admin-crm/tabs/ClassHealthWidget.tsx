import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Eye, RefreshCw } from 'lucide-react';
import api from '../../../services/api';

interface ClassHealthWidgetProps {
  onOpenClass?: (classId: string) => void;
}

export default function ClassHealthWidget({ onOpenClass }: ClassHealthWidgetProps) {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/v1/crm/stats/class-health');
      setData(res.data);
    } catch {
      setData(null);
      setError('Không thể tải dữ liệu cảnh báo sức khỏe lớp học. Vui lòng thử làm mới.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const summary = data?.summary || { total: 0, red: 0, yellow: 0, green: 0 };
  const classes: any[] = Array.isArray(data?.classes) ? data.classes : [];
  const priorityClasses = classes.filter((c) => c.health !== 'GREEN').slice(0, 5);

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 space-y-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Activity size={18} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800">
              Cảnh báo sớm Sức khỏe lớp học (Class Health Early-Warning)
            </h4>
            <p className="text-[11px] text-slate-400">
              Phát hiện sớm lớp có nguy cơ hủy, tranh chấp, điểm đánh giá giảm hoặc gián đoạn học
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadHealth}
          className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Làm mới
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
          <div className="text-xl font-black text-rose-700">{summary.red}</div>
          <div className="text-[11px] font-bold text-rose-600 inline-flex items-center justify-center gap-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full bg-rose-500" /> Nguy cơ cao
          </div>
        </div>
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
          <div className="text-xl font-black text-amber-700">{summary.yellow}</div>
          <div className="text-[11px] font-bold text-amber-600 inline-flex items-center justify-center gap-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> Cần chăm sóc
          </div>
        </div>
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
          <div className="text-xl font-black text-emerald-700">{summary.green}</div>
          <div className="text-[11px] font-bold text-emerald-600 inline-flex items-center justify-center gap-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Ổn định
          </div>
        </div>
      </div>

      {error ? (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle size={16} />
            {error}
          </span>
          <button
            type="button"
            onClick={loadHealth}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold cursor-pointer shrink-0"
          >
            Thử lại
          </button>
        </div>
      ) : priorityClasses.length === 0 ? (
        <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 text-xs text-emerald-700 font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} />
          Tất cả {summary.total} lớp học đang giảng dạy đều hoạt động ổn định.
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Lớp cần ưu tiên chăm sóc hôm nay
          </div>
          {priorityClasses.map((cls) => (
            <div
              key={cls.classId}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                cls.health === 'RED'
                  ? 'bg-rose-50/60 border-rose-200'
                  : 'bg-amber-50/60 border-amber-200'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <AlertTriangle
                    size={14}
                    className={cls.health === 'RED' ? 'text-rose-600 shrink-0' : 'text-amber-600 shrink-0'}
                  />
                  <span className="text-xs font-bold text-slate-800">
                    {cls.subject} ({cls.grade}) — HS: {cls.studentName}
                  </span>
                  <span className="text-[11px] text-slate-500">• GS: {cls.tutorName}</span>
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  {cls.reasons.join(' • ')}
                </div>
              </div>
              {onOpenClass && (
                <button
                  type="button"
                  onClick={() => onOpenClass(cls.classId)}
                  className="px-2.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-bold text-indigo-600 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Eye size={12} /> Chi tiết
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
