import { useEffect, useState } from 'react';
import { Receipt } from 'lucide-react';
import api from '../../services/api';

export default function ParentMonthlyStatementCard() {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [summary, setSummary] = useState<any | null>(null);

  useEffect(() => {
    const [yearStr, monthStr] = selectedMonth.split('-');
    api
      .get(`/api/v1/finance/parent/monthly-summary?month=${Number(monthStr)}&year=${Number(yearStr)}`)
      .then((res) => setSummary(res.data))
      .catch(() => setSummary(null));
  }, [selectedMonth]);

  const rows: any[] = summary?.classes || [];
  const totals = summary?.totals || { confirmedCount: 0, attendedPendingCount: 0, estimatedTuition: 0 };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-5 space-y-3 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Receipt size={18} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800">
              Bảng đối soát buổi học & Học phí tháng
            </h4>
            <p className="text-[11px] text-slate-400">
              Học phí do Phụ huynh thanh toán trực tiếp cho Gia sư — chỉ tính các buổi đã xác nhận.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700"
          />
          <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-right">
            <div className="text-[10px] font-bold uppercase text-emerald-700">
              {totals.confirmedCount} buổi đã xác nhận
            </div>
            <div className="text-sm font-black font-mono text-emerald-700">
              {Number(totals.estimatedTuition || 0).toLocaleString('vi-VN')} đ
            </div>
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="text-xs text-slate-400 py-3">Chưa có lớp học nào trong tháng đã chọn.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-bold">
              <tr>
                <th className="px-4 py-2">Lớp / Học sinh</th>
                <th className="px-4 py-2 text-center">Đã xác nhận</th>
                <th className="px-4 py-2 text-center">Chờ duyệt</th>
                <th className="px-4 py-2 text-right">Đơn giá</th>
                <th className="px-4 py-2 text-right">Tổng tháng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.classId}>
                  <td className="px-4 py-2.5">
                    <div className="font-bold text-slate-800">{r.subject} ({r.grade})</div>
                    <div className="text-[11px] text-slate-400">HS: {r.studentName} • GS: {r.tutorName}</div>
                  </td>
                  <td className="px-4 py-2.5 text-center font-bold text-emerald-600">{r.summary.confirmedCount}</td>
                  <td className="px-4 py-2.5 text-center font-semibold text-amber-600">{r.summary.attendedPendingCount}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{Number(r.ratePerSession).toLocaleString('vi-VN')} đ</td>
                  <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-700">
                    {Number(r.summary.estimatedTuition).toLocaleString('vi-VN')} đ
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
