import { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  ShieldCheck,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Loader,
  Download,
  User,
  Globe,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import { formatDateTime } from '../../../utils/date';

const ACTION_BADGE_MAP: Record<string, { label: string; cls: string }> = {
  USER_LOCK: { label: 'Khóa tài khoản', cls: 'bg-rose-100 text-rose-700' },
  USER_UNLOCK: { label: 'Mở khóa TK', cls: 'bg-emerald-100 text-emerald-700' },
  TUTOR_KYC_REVIEW: { label: 'Duyệt KYC', cls: 'bg-indigo-100 text-indigo-700' },
  TRIAL_VERDICT: { label: 'Phân xử dạy thử', cls: 'bg-amber-100 text-amber-800' },
  REFUND_TRANSFERRED: { label: 'Xác nhận hoàn cọc', cls: 'bg-sky-100 text-sky-700' },
  REFUND_DISPUTE_RESOLVED: { label: 'Xử lý KN hoàn cọc', cls: 'bg-teal-100 text-teal-700' },
  WARRANTY_RESOLVED: { label: 'Xử lý bảo hành 30N', cls: 'bg-orange-100 text-orange-700' },
  SESSION_DISPUTE_RESOLVED: { label: 'Xử lý khiếu nại buổi', cls: 'bg-purple-100 text-purple-700' },
};

const ENTITY_LABELS: Record<string, string> = {
  User: 'Tài khoản',
  Tutor: 'Hồ sơ gia sư',
  TutorRequest: 'Yêu cầu ghép lớp',
  RefundSlip: 'Phiếu hoàn cọc',
  Session: 'Buổi học',
  Class: 'Lớp học',
};

const renderFormattedValue = (value: any, compact = false) => {
  if (!value || (typeof value === 'object' && Object.keys(value).length === 0)) {
    return <span className="text-slate-400 italic">—</span>;
  }
  if (typeof value !== 'object') {
    return <span className="font-mono text-[11px] text-slate-700">{String(value)}</span>;
  }
  const entries = Object.entries(value);
  const visible = compact ? entries.slice(0, 3) : entries;
  return (
    <div className="space-y-1">
      {visible.map(([k, v]) => (
        <div key={k} className="text-[11px] leading-snug break-all">
          <span className="font-semibold text-slate-500">{k}:</span>{' '}
          <span className="font-mono text-slate-800">
            {typeof v === 'object' ? JSON.stringify(v) : String(v ?? '—')}
          </span>
        </div>
      ))}
      {compact && entries.length > 3 && (
        <span className="text-[10px] font-semibold text-indigo-600">
          +{entries.length - 3} trường khác...
        </span>
      )}
    </div>
  );
};

export default function AuditLogTab() {
  const [logs, setLogs] = useState<any[]>([]);
  const [entityType, setEntityType] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [fetchLimit, setFetchLimit] = useState<'100' | '200'>('200');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [detailLog, setDetailLog] = useState<any | null>(null);

  const fetchLogs = async (filterType = entityType, limit = fetchLimit) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit });
      if (filterType) params.set('entityType', filterType);
      const res = await api.get(`/api/v1/audit-logs?${params.toString()}`);
      setLogs(Array.isArray(res.data) ? res.data : []);
      setPage(1);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể tải nhật ký hệ thống');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(entityType, fetchLimit);
  }, [entityType, fetchLimit]);

  // Gộp danh sách action có sẵn + action phát sinh thực tế trong DB
  const actionOptions = useMemo(() => {
    const map = new Map<string, string>();
    Object.entries(ACTION_BADGE_MAP).forEach(([k, v]) => map.set(k, v.label));
    logs.forEach((l) => {
      if (l.action && !map.has(l.action)) map.set(l.action, l.action);
    });
    return Array.from(map.entries());
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const fromMs = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null;
    const toMs = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

    return logs.filter((log) => {
      const matchAction = !actionFilter || log.action === actionFilter;
      const createdMs = log.createdAt ? new Date(log.createdAt).getTime() : 0;
      const matchFrom = fromMs === null || createdMs >= fromMs;
      const matchTo = toMs === null || createdMs <= toMs;
      const actionLabel = (ACTION_BADGE_MAP[log.action]?.label || '').toLowerCase();
      const matchSearch =
        !q ||
        String(log.entityId || '').toLowerCase().includes(q) ||
        String(log.entityType || '').toLowerCase().includes(q) ||
        String(log.action || '').toLowerCase().includes(q) ||
        actionLabel.includes(q) ||
        String(log.user?.fullName || '').toLowerCase().includes(q) ||
        String(log.user?.phone || '').toLowerCase().includes(q) ||
        String(log.ipAddress || '').toLowerCase().includes(q) ||
        JSON.stringify(log.newValue || {}).toLowerCase().includes(q) ||
        JSON.stringify(log.oldValue || {}).toLowerCase().includes(q);
      return matchAction && matchFrom && matchTo && matchSearch;
    });
  }, [logs, actionFilter, searchQuery, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pagedLogs = filteredLogs.slice(startIdx, startIdx + pageSize);
  const hasFilter =
    entityType !== '' || actionFilter !== '' || searchQuery.trim() !== '' || dateFrom !== '' || dateTo !== '';

  // Cửa sổ 7 nút phân trang trượt theo trang hiện tại
  const maxBtns = 7;
  let btnStart = Math.max(1, safePage - 3);
  const btnEnd = Math.min(totalPages, btnStart + maxBtns - 1);
  if (btnEnd - btnStart + 1 < maxBtns) btnStart = Math.max(1, btnEnd - maxBtns + 1);
  const pageNumbers = Array.from({ length: btnEnd - btnStart + 1 }, (_, i) => btnStart + i);

  const handleExportCsv = () => {
    if (filteredLogs.length === 0) {
      toast.error('Không có dữ liệu để xuất CSV');
      return;
    }
    const escapeCsv = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['Thoi gian', 'Nguoi thuc hien', 'SDT', 'Hanh dong', 'Doi tuong', 'ID doi tuong', 'IP', 'Gia tri cu', 'Gia tri moi'];
    const rows = filteredLogs.map((log) => [
      formatDateTime(log.createdAt),
      log.user?.fullName || 'Hệ thống',
      log.user?.phone || '',
      ACTION_BADGE_MAP[log.action]?.label || log.action,
      ENTITY_LABELS[log.entityType] || log.entityType,
      log.entityId || '',
      log.ipAddress || '',
      log.oldValue ? JSON.stringify(log.oldValue) : '',
      log.newValue ? JSON.stringify(log.newValue) : '',
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã xuất ${filteredLogs.length} bản ghi Audit Log`);
  };

  return (
    <div className="space-y-4 text-left">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">Nhật ký hệ thống (Audit Log)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Truy vết người thực hiện, thời điểm, địa chỉ IP và thay đổi dữ liệu của các thao tác quản trị nhạy cảm.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={fetchLimit}
            onChange={(e) => setFetchLimit(e.target.value as '100' | '200')}
            title="Số lượng bản ghi tải về từ máy chủ"
            className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold bg-slate-50 text-slate-700"
          >
            <option value="100">100 bản ghi gần nhất</option>
            <option value="200">200 bản ghi gần nhất</option>
          </select>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Download size={13} /> Xuất CSV
          </button>
          <button
            type="button"
            onClick={() => fetchLogs(entityType, fetchLimit)}
            className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới
          </button>
        </div>
      </div>

      {/* Bộ lọc + Bảng */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-col gap-2.5 bg-slate-50/70">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Tìm người thao tác, SĐT, ID, hành động, IP..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
            >
              <option value="">Tất cả đối tượng</option>
              <option value="User">Tài khoản (User)</option>
              <option value="Tutor">Hồ sơ gia sư (Tutor)</option>
              <option value="TutorRequest">Yêu cầu ghép lớp (TutorRequest)</option>
              <option value="RefundSlip">Phiếu hoàn cọc (RefundSlip)</option>
              <option value="Session">Buổi học (Session)</option>
            </select>
            <select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
            >
              <option value="">Tất cả hành động</option>
              {actionOptions.map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span>Từ:</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="px-2 py-1 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
              />
              <span>Đến:</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="px-2 py-1 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
              />
            </div>
            {hasFilter && (
              <button
                type="button"
                onClick={() => {
                  setEntityType('');
                  setActionFilter('');
                  setSearchQuery('');
                  setDateFrom('');
                  setDateTo('');
                  setPage(1);
                }}
                className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={12} /> Xóa lọc
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[920px]">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-4 py-3">Người thực hiện</th>
                <th className="px-4 py-3">Hành động</th>
                <th className="px-4 py-3">Đối tượng / ID</th>
                <th className="px-4 py-3">Giá trị cũ</th>
                <th className="px-4 py-3">Giá trị mới</th>
                <th className="px-4 py-3 text-right">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    <Loader size={20} className="animate-spin text-indigo-600 mx-auto mb-2" />
                    Đang tải nhật ký hệ thống...
                  </td>
                </tr>
              ) : pagedLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    {logs.length === 0
                      ? 'Chưa có nhật ký thao tác nào.'
                      : 'Không tìm thấy bản ghi nào khớp bộ lọc hiện tại.'}
                  </td>
                </tr>
              ) : (
                pagedLogs.map((log) => {
                  const badge = ACTION_BADGE_MAP[log.action] || {
                    label: log.action,
                    cls: 'bg-slate-100 text-slate-700',
                  };
                  return (
                    <tr
                      key={log.id}
                      onClick={() => setDetailLog(log)}
                      className="hover:bg-slate-50/70 align-top cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600 font-mono text-[11px]">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-bold text-slate-800 flex items-center gap-1.5">
                          <User size={12} className="text-indigo-500 shrink-0" />
                          <span>{log.user?.fullName || 'Hệ thống'}</span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                          {log.user?.phone || log.ipAddress || 'Tự động'}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-bold text-slate-700">
                          {ENTITY_LABELS[log.entityType] || log.entityType}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">
                          {String(log.entityId || '').slice(0, 8)}
                        </div>
                      </td>
                      <td className="px-4 py-3 max-w-[210px]">
                        <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                          {renderFormattedValue(log.oldValue, true)}
                        </div>
                      </td>
                      <td className="px-4 py-3 max-w-[210px]">
                        <div className="bg-indigo-50/40 p-2 rounded-lg border border-indigo-100">
                          {renderFormattedValue(log.newValue, true)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setDetailLog(log)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye size={12} /> Xem
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Phân trang cửa sổ trượt */}
        {filteredLogs.length > 0 && (
          <div className="px-5 py-2.5 border-t border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <div className="flex items-center gap-3 flex-wrap">
              <span>
                Hiển thị <strong>{startIdx + 1}–{Math.min(startIdx + pageSize, filteredLogs.length)}</strong> /{' '}
                <strong>{filteredLogs.length}</strong> bản ghi
              </span>
              <label className="inline-flex items-center gap-1.5">
                <span>Mỗi trang:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 cursor-pointer"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </label>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                <ChevronLeft size={13} />
              </button>
              {pageNumbers.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`min-w-[26px] h-[26px] px-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                    p === safePage
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal xem chi tiết diff bản ghi Audit Log */}
      {detailLog && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      (ACTION_BADGE_MAP[detailLog.action] || { cls: 'bg-slate-100 text-slate-700' }).cls
                    }`}
                  >
                    {(ACTION_BADGE_MAP[detailLog.action] || { label: detailLog.action }).label}
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    {ENTITY_LABELS[detailLog.entityType] || detailLog.entityType}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                  <span className="inline-flex items-center gap-1">
                    <User size={11} className="text-indigo-500" />
                    Người thực hiện: <strong className="text-slate-700">{detailLog.user?.fullName || 'Hệ thống'}</strong>
                    {detailLog.user?.phone ? ` (${detailLog.user.phone})` : ''}
                  </span>
                  {detailLog.ipAddress && (
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Globe size={11} className="text-slate-400" /> {detailLog.ipAddress}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 font-mono">
                  ID đối tượng: {detailLog.entityId || '—'} • {formatDateTime(detailLog.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailLog(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1.5">
                  Giá trị cũ
                </div>
                {renderFormattedValue(detailLog.oldValue, false)}
              </div>
              <div className="p-4 rounded-xl bg-indigo-50/40 border border-indigo-200/80 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 border-b border-indigo-200/70 pb-1.5">
                  Giá trị mới
                </div>
                {renderFormattedValue(detailLog.newValue, false)}
              </div>
            </div>

            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailLog(null)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
