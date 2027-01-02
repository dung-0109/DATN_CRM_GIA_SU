import React from 'react';
import { ArrowRight } from 'lucide-react';
import SecureImage from './SecureImage';

export interface TutorSnapshot {
  fullName?: string;
  gender?: string;
  dateOfBirth?: string;
  email?: string;
  identityNumber?: string;
  hometown?: string;
  voiceAccent?: string;
  province?: string;
  teachingAreas?: string[];
  currentAddress?: string;
  experience?: string;
  achievements?: string;
  teachingModes?: string[];
  subjects?: Array<{ subject: string; grade: string }>;
  schedules?: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }>;
  avatarUrl?: string;
  tutorType?: string;
  qualification?: string;
  occupation?: string;
  university?: string;
  studentYear?: string;
  graduationYear?: string;
  major?: string;
  educationLevel?: string;
  workplace?: string;
  idFront?: string;
  degreeDocs?: string[];
  teachingDocs?: string[];
}

export interface TutorChangeRequestItem {
  id: string;
  tutorId: string;
  version: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'APPLIED';
  changedFields: string[];
  oldSnapshot: TutorSnapshot;
  newSnapshot: TutorSnapshot;
  reviewNote?: string | null;
  reviewedById?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
}

const formatIsoDateVn = (v: any) => {
  if (!v) return '—';
  const s = String(v).split('T')[0];
  const [y, m, d] = s.split('-');
  if (!y || !m || !d) return s;
  return `${d}/${m}/${y}`;
};

const formatTeachingModes = (v: any) => {
  if (!Array.isArray(v) || v.length === 0) return '—';
  return v
    .map((m) => (m === 'OFFLINE' ? 'Tại nhà (Offline)' : m === 'ONLINE' ? 'Trực tuyến (Online)' : String(m)))
    .join(', ');
};

const formatSubjectsList = (v: any) => {
  if (!Array.isArray(v) || v.length === 0) return '—';
  return v
    .map((s) => (typeof s === 'string' ? s : `${s?.subject || ''} (${s?.grade || ''})`))
    .filter(Boolean)
    .join(', ');
};

const formatSchedulesList = (v: any) => {
  if (!Array.isArray(v) || v.length === 0) return '—';
  const dayLabel = (d: number) => (d === 8 || d === 0 ? 'CN' : `T${d}`);
  return v
    .map((s) =>
      typeof s === 'string'
        ? s
        : `${dayLabel(Number(s?.dayOfWeek))} (${s?.slotStart || ''}–${s?.slotEnd || ''})`,
    )
    .filter(Boolean)
    .join(', ');
};

const TEXT_FIELDS: Array<{ key: keyof TutorSnapshot; label: string; format?: (v: any) => string }> = [
  { key: 'fullName', label: 'Họ và tên' },
  { key: 'gender', label: 'Giới tính' },
  { key: 'dateOfBirth', label: 'Ngày sinh', format: formatIsoDateVn },
  { key: 'email', label: 'Email' },
  { key: 'identityNumber', label: 'Số CCCD' },
  { key: 'hometown', label: 'Quê quán' },
  { key: 'voiceAccent', label: 'Giọng nói' },
  { key: 'province', label: 'Khu vực dạy (Tỉnh / TP)' },
  {
    key: 'teachingAreas',
    label: 'Quận / Huyện ưu tiên dạy',
    format: (v) => (Array.isArray(v) && v.length > 0 ? v.join(', ') : '—'),
  },
  { key: 'currentAddress', label: 'Địa chỉ hiện tại' },
  { key: 'experience', label: 'Kinh nghiệm gia sư & dạy học' },
  { key: 'achievements', label: 'Thành tích học tập & dạy học' },
  { key: 'teachingModes', label: 'Hình thức dạy', format: formatTeachingModes },
  { key: 'subjects', label: 'Môn dạy đăng ký', format: formatSubjectsList },
  { key: 'schedules', label: 'Lịch rảnh dạy học', format: formatSchedulesList },
  {
    key: 'tutorType',
    label: 'Phân loại gia sư',
    format: (v) => (v === 'TEACHER' ? 'Giáo viên' : v === 'STUDENT' ? 'Sinh viên' : String(v || '—')),
  },
  { key: 'qualification', label: 'Học vị / Trình độ' },
  { key: 'occupation', label: 'Nghề nghiệp' },
  { key: 'university', label: 'Trường học / Tốt nghiệp' },
  { key: 'studentYear', label: 'Sinh viên năm' },
  { key: 'graduationYear', label: 'Năm tốt nghiệp' },
  { key: 'major', label: 'Chuyên ngành' },
  { key: 'educationLevel', label: 'Bậc học / Bằng cấp cao nhất' },
  { key: 'workplace', label: 'Nơi công tác / Làm việc' },
];

const formatVal = (val: any, fmt?: (v: any) => string) => {
  if (fmt) return fmt(val);
  if (val === null || val === undefined || String(val).trim() === '') return '—';
  return String(val);
};

const ImageList = ({
  urls,
  label,
  onPreview,
}: {
  urls: string[];
  label: string;
  onPreview?: (url: string, title: string) => void;
}) => {
  if (urls.length === 0) {
    return <span className="text-[11px] italic text-slate-400">Trống</span>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {urls.map((u, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => onPreview?.(u, `${label} #${idx + 1}`)}
          className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-white flex items-center justify-center cursor-pointer hover:border-indigo-400 transition-colors"
          title="Bấm để phóng to"
        >
          {u.startsWith('data:') ? (
            <img src={u} alt={`${label} ${idx + 1}`} className="w-full h-full object-cover" />
          ) : (
            <SecureImage src={u} alt={`${label} ${idx + 1}`} className="w-full h-full object-cover" />
          )}
        </button>
      ))}
    </div>
  );
};

export default function TutorChangeDiff({
  oldSnapshot = {},
  newSnapshot = {},
  changedFields = [],
  onPreviewImage,
}: {
  oldSnapshot?: TutorSnapshot;
  newSnapshot?: TutorSnapshot;
  changedFields?: string[];
  onPreviewImage?: (url: string, title: string) => void;
}) {
  const showField = (key: string) => changedFields.length === 0 || changedFields.includes(key);

  const textDiffs = TEXT_FIELDS.filter((f) => {
    if (!showField(f.key)) return false;
    const a = JSON.stringify(oldSnapshot?.[f.key] ?? '');
    const b = JSON.stringify(newSnapshot?.[f.key] ?? '');
    return a !== b;
  });

  const oldAvatar = String(oldSnapshot?.avatarUrl || '');
  const newAvatar = String(newSnapshot?.avatarUrl || '');
  const avatarChanged = showField('avatarUrl') && oldAvatar !== newAvatar;

  const oldIdFront = String(oldSnapshot?.idFront || '');
  const newIdFront = String(newSnapshot?.idFront || '');
  const idFrontChanged = showField('idFront') && oldIdFront !== newIdFront;

  const oldDeg = Array.isArray(oldSnapshot?.degreeDocs) ? oldSnapshot.degreeDocs.filter(Boolean) : [];
  const newDeg = Array.isArray(newSnapshot?.degreeDocs) ? newSnapshot.degreeDocs.filter(Boolean) : [];
  const degChanged = showField('degreeDocs') && JSON.stringify(oldDeg) !== JSON.stringify(newDeg);

  const oldTeach = Array.isArray(oldSnapshot?.teachingDocs) ? oldSnapshot.teachingDocs.filter(Boolean) : [];
  const newTeach = Array.isArray(newSnapshot?.teachingDocs) ? newSnapshot.teachingDocs.filter(Boolean) : [];
  const teachChanged = showField('teachingDocs') && JSON.stringify(oldTeach) !== JSON.stringify(newTeach);

  const hasAny = textDiffs.length > 0 || avatarChanged || idFrontChanged || degChanged || teachChanged;
  if (!hasAny) {
    return (
      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-400 italic text-center">
        Không có khác biệt dữ liệu (hoặc là bản chốt gốc v1).
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {textDiffs.length > 0 && (
        <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
          <div className="grid grid-cols-12 bg-slate-50 border-b border-slate-200 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <div className="col-span-4">Trường thông tin</div>
            <div className="col-span-4">Trước (bản cũ)</div>
            <div className="col-span-4">Sau (đề xuất mới)</div>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {textDiffs.map((f) => (
              <div key={f.key} className="grid grid-cols-12 gap-2 px-3 py-2.5 items-start">
                <div className="col-span-4 font-semibold text-slate-700">{f.label}</div>
                <div className="col-span-4 text-rose-700/90 bg-rose-50/70 px-2 py-1 rounded-md line-through break-words">
                  {formatVal(oldSnapshot?.[f.key], f.format)}
                </div>
                <div className="col-span-4 text-emerald-800 bg-emerald-50/80 px-2 py-1 rounded-md font-semibold break-words flex items-start gap-1">
                  <ArrowRight size={12} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span>{formatVal(newSnapshot?.[f.key], f.format)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {avatarChanged && (
        <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
          <div className="text-xs font-bold text-slate-700">Ảnh đại diện</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1 p-2 rounded-lg bg-rose-50/50 border border-rose-100">
              <div className="text-[10px] font-bold text-rose-600 uppercase">Trước</div>
              <ImageList urls={oldAvatar ? [oldAvatar] : []} label="Ảnh đại diện cũ" onPreview={onPreviewImage} />
            </div>
            <div className="space-y-1 p-2 rounded-lg bg-emerald-50/50 border border-emerald-100">
              <div className="text-[10px] font-bold text-emerald-700 uppercase">Sau (Mới)</div>
              <ImageList urls={newAvatar ? [newAvatar] : []} label="Ảnh đại diện mới" onPreview={onPreviewImage} />
            </div>
          </div>
        </div>
      )}

      {idFrontChanged && (
        <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
          <div className="text-xs font-bold text-slate-700">CCCD mặt trước</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1 p-2 rounded-lg bg-rose-50/50 border border-rose-100">
              <div className="text-[10px] font-bold text-rose-600 uppercase">Trước</div>
              <ImageList urls={oldIdFront ? [oldIdFront] : []} label="CCCD cũ" onPreview={onPreviewImage} />
            </div>
            <div className="space-y-1 p-2 rounded-lg bg-emerald-50/50 border border-emerald-100">
              <div className="text-[10px] font-bold text-emerald-700 uppercase">Sau (Mới)</div>
              <ImageList urls={newIdFront ? [newIdFront] : []} label="CCCD mới" onPreview={onPreviewImage} />
            </div>
          </div>
        </div>
      )}

      {degChanged && (
        <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
          <div className="text-xs font-bold text-slate-700">
            Hồ sơ (Bằng cấp, Chứng chỉ, Thẻ sinh viên, Căn cước...) ({oldDeg.length} ảnh → {newDeg.length} ảnh)
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1 p-2 rounded-lg bg-rose-50/50 border border-rose-100">
              <div className="text-[10px] font-bold text-rose-600 uppercase">Trước</div>
              <ImageList urls={oldDeg} label="Hồ sơ cũ" onPreview={onPreviewImage} />
            </div>
            <div className="space-y-1 p-2 rounded-lg bg-emerald-50/50 border border-emerald-100">
              <div className="text-[10px] font-bold text-emerald-700 uppercase">Sau (Mới)</div>
              <ImageList urls={newDeg} label="Hồ sơ mới" onPreview={onPreviewImage} />
            </div>
          </div>
        </div>
      )}

      {teachChanged && (
        <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
          <div className="text-xs font-bold text-slate-700">
            Dạy học / bằng khen ({oldTeach.length} ảnh → {newTeach.length} ảnh)
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1 p-2 rounded-lg bg-rose-50/50 border border-rose-100">
              <div className="text-[10px] font-bold text-rose-600 uppercase">Trước</div>
              <ImageList urls={oldTeach} label="Bằng khen cũ" onPreview={onPreviewImage} />
            </div>
            <div className="space-y-1 p-2 rounded-lg bg-emerald-50/50 border border-emerald-100">
              <div className="text-[10px] font-bold text-emerald-700 uppercase">Sau (Mới)</div>
              <ImageList urls={newTeach} label="Bằng khen mới" onPreview={onPreviewImage} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
