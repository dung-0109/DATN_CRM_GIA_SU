import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams, useParams } from 'react-router-dom';
import api from '../../services/api';
import {
  BookOpen,
  User,
  Clock,
  Send,
  ArrowLeft,
  Loader,
  MapPin,
  Check,
  X,
  Home,
  Laptop,
  Info,
  CalendarCheck,
  Handshake,
  Sparkles,
  ShieldCheck,
  PhoneCall,
} from 'lucide-react';
import PageTemplate from '../../components/PageTemplate';
import LocationSelector from '../../components/LocationSelector';
import { normalizeProvinceName, normalizeDistrictName } from '../../data/vietnamLocations';
import toast from 'react-hot-toast';

interface Student {
  id: string;
  fullName: string;
  gender: string;
  grade?: string;
  school?: string;
  subjectsNeeded?: string;
  targetGoal?: string;
  learningStyle?: string;
  personalityTraits?: string;
  notes?: string;
}

const DAYS = [
  { key: 'T2', short: 'T2', label: 'Thứ 2' },
  { key: 'T3', short: 'T3', label: 'Thứ 3' },
  { key: 'T4', short: 'T4', label: 'Thứ 4' },
  { key: 'T5', short: 'T5', label: 'Thứ 5' },
  { key: 'T6', short: 'T6', label: 'Thứ 6' },
  { key: 'T7', short: 'T7', label: 'Thứ 7' },
  { key: 'CN', short: 'CN', label: 'Chủ Nhật' },
];

const SHIFTS = [
  { key: 'SANG', label: 'Sáng', time: '07:00 - 11:30', icon: '🌅' },
  { key: 'TRUA', label: 'Trưa', time: '11:30 - 14:00', icon: '☀️' },
  { key: 'CHIEU', label: 'Chiều', time: '14:00 - 17:00', icon: '🌤️' },
  { key: 'CHIEU_TOI', label: 'Chiều tối', time: '17:00 - 19:00', icon: '🌆' },
  { key: 'TOI', label: 'Tối', time: '19:00 - 22:00', icon: '🌙' },
];

const SUBJECT_PRESETS = ['Toán', 'Tiếng Việt / Ngữ Văn', 'Tiếng Anh', 'Vật Lý', 'Hóa Học', 'Sinh Học', 'Tin Học', 'Rèn chữ / Tiền tiểu học'];
const BUDGET_PRESETS = [150000, 200000, 250000, 300000, 350000];

const getSlotDayOrder = (slot: string): number => {
  const s = slot.toLowerCase();
  if (/thứ\s*2|\bt2\b/.test(s)) return 2;
  if (/thứ\s*3|\bt3\b/.test(s)) return 3;
  if (/thứ\s*4|\bt4\b/.test(s)) return 4;
  if (/thứ\s*5|\bt5\b/.test(s)) return 5;
  if (/thứ\s*6|\bt6\b/.test(s)) return 6;
  if (/thứ\s*7|\bt7\b/.test(s)) return 7;
  if (/chủ\s*nhật|\bcn\b/.test(s)) return 8;
  return 99;
};

const getSlotTimeOrder = (slot: string): number => {
  const m = slot.match(/(\d{1,2}):(\d{2})/);
  if (m) return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  const s = slot.toLowerCase();
  if (s.includes('sáng')) return 7 * 60;
  if (s.includes('trưa')) return 11 * 60 + 30;
  if (s.includes('chiều tối')) return 17 * 60;
  if (s.includes('chiều')) return 14 * 60;
  if (s.includes('tối')) return 19 * 60;
  return 9999;
};

const sortSlotsByWeekday = (slots: string[]): string[] =>
  [...slots].sort((a, b) => {
    const dayDiff = getSlotDayOrder(a) - getSlotDayOrder(b);
    if (dayDiff !== 0) return dayDiff;
    const timeDiff = getSlotTimeOrder(a) - getSlotTimeOrder(b);
    if (timeDiff !== 0) return timeDiff;
    return a.localeCompare(b, 'vi');
  });

export default function RequestTutor() {
  const [searchParams] = useSearchParams();
  const { requestId: editRequestId } = useParams<{ requestId?: string }>();
  const isEditMode = Boolean(editRequestId);
  const navigate = useNavigate();

  const [students, setStudents] = useState<Student[]>([]);
  const [studentId, setStudentId] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [grade, setGrade] = useState('');

  const subject = selectedSubjects.join(', ');

  const toggleSubjectPreset = (subj: string) => {
    setSelectedSubjects((prev) => {
      if (prev.some((s) => s.toLowerCase() === subj.toLowerCase())) {
        return prev.filter((s) => s.toLowerCase() !== subj.toLowerCase());
      }
      const next = [...prev, subj];
      if (next.join(', ').length > 100) {
        toast.error('Tổng độ dài tên các môn học không vượt quá 100 ký tự');
        return prev;
      }
      return next;
    });
  };

  const addCustomSubject = () => {
    const tokens = customSubjectInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;
    setSelectedSubjects((prev) => {
      const next = [...prev];
      for (const token of tokens) {
        if (!next.some((s) => s.toLowerCase() === token.toLowerCase())) {
          const candidate = [...next, token];
          if (candidate.join(', ').length > 100) {
            toast.error('Tổng độ dài tên các môn học không vượt quá 100 ký tự');
            break;
          }
          next.push(token);
        }
      }
      return next;
    });
    setCustomSubjectInput('');
  };

  // Lịch học & Thời lượng ca học
  const [flexibleSchedule, setFlexibleSchedule] = useState(false);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [customScheduleNote, setCustomScheduleNote] = useState('');
  const [sessionsPerWeek, setSessionsPerWeek] = useState(2);
  const [sessionDurationMinutes, setSessionDurationMinutes] = useState(90);

  // Bộ chọn khung giờ cụ thể (VD: 11:00 - 13:00, 17:00 - 19:00...)
  const [customDays, setCustomDays] = useState<string[]>([]);
  const [customStartTime, setCustomStartTime] = useState('17:00');

  // Mức phí & Tiêu chí gia sư
  const [budgetPerSession, setBudgetPerSession] = useState(200000);
  const [tutorTypePref, setTutorTypePref] = useState('ANY');
  const [tutorGenderPref, setTutorGenderPref] = useState('ANY');
  const [learningMode, setLearningMode] = useState('OFFLINE');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [requirements, setRequirements] = useState('');

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const applyStudentDefaults = (chosen: Student) => {
    setStudentId(chosen.id);
    if (chosen.grade) setGrade(chosen.grade);
    const parts: string[] = [];
    if (chosen.targetGoal) parts.push(`Mục tiêu: ${chosen.targetGoal}`);
    if (chosen.learningStyle) parts.push(`Bộ sách đang học: ${chosen.learningStyle}`);
    if (chosen.personalityTraits) parts.push(`Tính cách của con: ${chosen.personalityTraits}`);
    if (chosen.notes) parts.push(`Lưu ý riêng: ${chosen.notes}`);
    if (parts.length > 0) setRequirements(parts.join('\n'));
  };

  useEffect(() => {
    const initData = async () => {
      setFetchLoading(true);
      try {
        const [studentsRes, parentRes, myReqsRes] = await Promise.allSettled([
          api.get('/api/v1/students'),
          api.get('/api/v1/crm/parent/profile'),
          editRequestId ? api.get('/api/v1/tutor-requests/my') : Promise.resolve({ data: [] }),
        ]);

        let studentList: Student[] = [];
        if (studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value.data)) {
          studentList = studentsRes.value.data;
          setStudents(studentList);
        }

        if (parentRes.status === 'fulfilled' && parentRes.value.data) {
          const p = parentRes.value.data;
          const cleanProv = p.province && p.province !== 'Chưa cập nhật' ? normalizeProvinceName(p.province) : '';
          const cleanDist = p.district && p.district !== 'Chưa cập nhật' ? normalizeDistrictName(p.district, cleanProv) : '';
          if (cleanProv) setProvince(cleanProv);
          if (cleanDist) setDistrict(cleanDist);
          if (p.address && p.address !== 'Chưa cập nhật') {
            setAddress(p.address);
          }
        }

        if (editRequestId) {
          const list =
            myReqsRes.status === 'fulfilled' && Array.isArray(myReqsRes.value.data)
              ? myReqsRes.value.data
              : [];
          const existing = list.find((r: any) => r.id === editRequestId);
          if (!existing) {
            toast.error('Không tìm thấy bản nháp cần chỉnh sửa');
            navigate('/client/requests', { replace: true });
            return;
          }
          if (existing.status !== 'DRAFT') {
            toast.error('Chỉ có thể chỉnh sửa yêu cầu đang ở trạng thái Lưu nháp');
            navigate(`/client/requests/${existing.id}`, { replace: true });
            return;
          }
          setStudentId(existing.studentId || existing.student?.id || '');
          setSelectedSubjects(
            String(existing.subject || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          );
          setGrade(existing.grade || '');
          setSessionsPerWeek(Number(existing.sessionsPerWeek || 2));
          setBudgetPerSession(Number(existing.budgetPerSession || 200000));
          setTutorGenderPref(existing.tutorGenderPref || 'ANY');
          setTutorTypePref(existing.tutorTypePref || 'ANY');
          setLearningMode(existing.learningMode || 'OFFLINE');
          if (existing.province) setProvince(normalizeProvinceName(existing.province));
          if (existing.district) setDistrict(normalizeDistrictName(existing.district, existing.province));
          if (existing.address && existing.address !== 'Online') setAddress(existing.address);
          setRequirements(existing.requirements || '');

          const notes = String(existing.scheduleNotes || '');
          const durMatch = notes.match(/Thời lượng:\s*(\d+)\s*phút/i);
          if (durMatch) setSessionDurationMinutes(Number(durMatch[1]));
          if (/Thỏa thuận linh hoạt/i.test(notes)) {
            setFlexibleSchedule(true);
            setSelectedSlots([]);
          } else {
            const slotsMatch = notes.match(/Ca rảnh:\s*([^|]+)/i);
            if (slotsMatch) {
              setFlexibleSchedule(false);
              setSelectedSlots(
                sortSlotsByWeekday(
                  slotsMatch[1]
                    .split(';')
                    .map((s) => s.trim())
                    .filter(Boolean),
                ),
              );
            }
          }
          const customNoteMatch = notes.match(/Giờ cụ thể:\s*(.+)$/i);
          if (customNoteMatch) setCustomScheduleNote(customNoteMatch[1].trim());
          return;
        }

        const paramStudentId = searchParams.get('studentId');
        if (paramStudentId && studentList.length > 0) {
          const matched = studentList.find((s) => s.id === paramStudentId);
          if (matched) applyStudentDefaults(matched);
        } else if (studentList.length === 1) {
          applyStudentDefaults(studentList[0]);
        }
      } catch (err) {
        console.error('Lỗi khi tải dữ liệu khởi tạo', err);
      } finally {
        setFetchLoading(false);
      }
    };

    initData();
  }, [searchParams, editRequestId, navigate]);

  const handleStudentChange = (id: string) => {
    const chosen = students.find((s) => s.id === id);
    if (chosen) {
      applyStudentDefaults(chosen);
    } else {
      setStudentId(id);
    }
  };

  const toggleSlot = (slotText: string) => {
    setSelectedSlots((prev) =>
      sortSlotsByWeekday(
        prev.includes(slotText) ? prev.filter((s) => s !== slotText) : [...prev, slotText],
      ),
    );
  };

  const selectAllEvenings = () => {
    const eveningSlots = DAYS.map((d) => `Tối ${d.label}`);
    setSelectedSlots((prev) => sortSlotsByWeekday(Array.from(new Set([...prev, ...eveningSlots]))));
  };

  const selectAllAfterSchool = () => {
    const slots = DAYS.map((d) => `Chiều tối ${d.label}`);
    setSelectedSlots((prev) => sortSlotsByWeekday(Array.from(new Set([...prev, ...slots]))));
  };

  const selectWeekends = () => {
    const weekendSlots: string[] = [];
    ['Thứ 7', 'Chủ Nhật'].forEach((dayLabel) => {
      SHIFTS.forEach((s) => weekendSlots.push(`${s.label} ${dayLabel}`));
    });
    setSelectedSlots((prev) => sortSlotsByWeekday(Array.from(new Set([...prev, ...weekendSlots]))));
  };

  const computeEndTime = (startHM: string, durationMins: number): string | null => {
    const [h, m] = (startHM || '17:00').split(':').map(Number);
    const startTotal = (isNaN(h) ? 17 : h) * 60 + (isNaN(m) ? 0 : m);
    const total = startTotal + durationMins;
    if (total > 23 * 60 + 59) return null;
    const endH = Math.floor(total / 60);
    const endM = total % 60;
    return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
  };

  const toggleCustomDay = (dayLabel: string) => {
    setCustomDays((prev) =>
      prev.includes(dayLabel) ? prev.filter((d) => d !== dayLabel) : [...prev, dayLabel]
    );
  };

  const addCustomTimeSlots = () => {
    if (customDays.length === 0 || !customStartTime) return;
    const endTime = computeEndTime(customStartTime, sessionDurationMinutes);
    if (!endTime) {
      setError(`Khung giờ bắt đầu ${customStartTime} với thời lượng ${sessionDurationMinutes} phút vượt quá 23:59 trong ngày. Vui lòng chọn giờ bắt đầu sớm hơn.`);
      return;
    }
    setError(null);
    const newSlots = customDays.map((d) => `${d} (${customStartTime} - ${endTime})`);
    setSelectedSlots((prev) => sortSlotsByWeekday(Array.from(new Set([...prev, ...newSlots]))));
    setCustomDays([]);
  };

  const formatVND = (amount: number) => new Intl.NumberFormat('vi-VN').format(amount) + ' đ';

  const submitRequest = async (isDraft: boolean) => {
    setError(null);
    setSuccess(null);

    if (!studentId) {
      setError('Vui lòng chọn con sẽ học bài');
      return;
    }

    // Tự gộp môn học người dùng đang gõ dở trong ô nhập (nếu có)
    const pendingCustomTokens = customSubjectInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const mergedSubjects = [...selectedSubjects];
    for (const token of pendingCustomTokens) {
      if (!mergedSubjects.some((s) => s.toLowerCase() === token.toLowerCase())) {
        mergedSubjects.push(token);
      }
    }
    const finalSubject = mergedSubjects.join(', ').trim();

    if (!finalSubject) {
      setError('Vui lòng chọn hoặc nhập ít nhất 1 môn học cần kèm');
      return;
    }
    if (finalSubject.length > 100) {
      setError('Tổng độ dài tên các môn học tối đa 100 ký tự, vui lòng rút gọn bớt');
      return;
    }

    if (!isDraft && learningMode === 'OFFLINE') {
      if (!province.trim() || !district.trim()) {
        setError('Vui lòng chọn Tỉnh / Thành phố và Quận / Huyện để trung tâm lọc gia sư đúng khu vực');
        return;
      }
      if (!address.trim()) {
        setError('Vui lòng nhập địa chỉ cụ thể (số nhà, ngõ/đường, phường/xã) để điều phối gia sư');
        return;
      }
    }

    if (!isDraft && !flexibleSchedule) {
      if (selectedSlots.length === 0) {
        setError('Vui lòng chọn các ca rảnh của bé trong tuần hoặc chọn chế độ "Hai bên tự thỏa thuận lịch sau"');
        return;
      }
      if (selectedSlots.length < sessionsPerWeek) {
        setError(
          `Bạn đã chọn học ${sessionsPerWeek} buổi/tuần, vui lòng chọn ít nhất ${sessionsPerWeek} ca rảnh để gia sư có thể xếp lịch dạy.`,
        );
        return;
      }
    }

    let finalScheduleNotes = `Thời lượng: ${sessionDurationMinutes} phút/buổi`;
    if (flexibleSchedule || (isDraft && selectedSlots.length === 0)) {
      finalScheduleNotes += ' | Thỏa thuận linh hoạt với gia sư sau';
    } else {
      finalScheduleNotes += ` | Ca rảnh: ${sortSlotsByWeekday(selectedSlots).join('; ')}`;
    }

    if (customScheduleNote.trim()) {
      finalScheduleNotes += ` | Giờ cụ thể: ${customScheduleNote.trim()}`;
    }

    setLoading(true);
    try {
      const payload = {
        subject: finalSubject,
        grade: grade.trim(),
        scheduleNotes: finalScheduleNotes,
        sessionsPerWeek: Number(sessionsPerWeek),
        budgetPerSession: Number(budgetPerSession),
        tutorGenderPref,
        learningMode,
        province: learningMode === 'OFFLINE' ? (province.trim() || undefined) : undefined,
        district: learningMode === 'OFFLINE' ? (district.trim() || undefined) : undefined,
        address: learningMode === 'OFFLINE' ? (address.trim() || undefined) : 'Online',
        tutorTypePref,
        requirements: requirements.trim() || undefined,
      };

      if (editRequestId) {
        await api.put(`/api/v1/tutor-requests/${editRequestId}`, payload);
        if (!isDraft) {
          await api.post(`/api/v1/tutor-requests/${editRequestId}/submit`);
        }
      } else {
        await api.post('/api/v1/tutor-requests', {
          studentId,
          ...payload,
          isDraft,
        });
      }

      const msg = isDraft
        ? editRequestId
          ? 'Đã cập nhật bản nháp thành công!'
          : 'Đã lưu bản nháp! Bạn có thể chỉnh sửa và gửi duyệt sau tại mục Yêu cầu tìm gia sư của tôi.'
        : 'Đã gửi yêu cầu! Yêu cầu đang chờ Admin duyệt đăng lên bảng tin tuyển gia sư.';
      setSuccess(msg);
      toast.success(
        isDraft
          ? editRequestId
            ? 'Đã cập nhật bản nháp!'
            : 'Đã lưu bản nháp!'
          : 'Đã gửi yêu cầu chờ Admin duyệt!',
      );
      setTimeout(() => {
        navigate(isDraft ? '/client/requests?status=DRAFT' : '/client/requests');
      }, 900);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Có lỗi xảy ra khi tạo yêu cầu';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitRequest(false);
  };

  const selectedStudentObj = students.find((s) => s.id === studentId);
  const estimatedMonthlyCost = (Number(budgetPerSession) || 0) * (Number(sessionsPerWeek) || 0) * 4;

  return (
    <PageTemplate
      title={isEditMode ? 'Chỉnh Sửa Bản Nháp Tìm Gia Sư' : 'Đăng Ký Tìm Gia Sư'}
      subtitle={
        isEditMode
          ? 'Cập nhật lại thông tin bản nháp trước khi gửi chờ Admin duyệt đăng'
          : 'Tạo yêu cầu tìm gia sư dạy kèm theo nhu cầu học tập và lịch rảnh của con'
      }
      badge="Phụ Huynh"
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* CỘT TRÁI (8/12) */}
          <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 sm:p-7 space-y-6">
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                <BookOpen size={21} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">Thông tin yêu cầu tìm Gia sư</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Trung tâm tiếp nhận yêu cầu, lọc hồ sơ gia sư đã xác thực KYC và gửi bạn duyệt trước khi dạy thử
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {success && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-700 flex items-center gap-2">
                <Check size={17} />
                <span>{success}</span>
              </div>
            )}

            {fetchLoading ? (
              <div className="text-center py-16 text-slate-400 text-xs flex flex-col items-center gap-3">
                <Loader size={24} className="animate-spin text-indigo-600" />
                <span>Đang tải danh sách hồ sơ con và thông tin gia đình...</span>
              </div>
            ) : students.length === 0 ? (
              <div className="py-12 text-center space-y-3 bg-slate-50 rounded-2xl border border-slate-200/80 p-6">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <User size={28} />
                </div>
                <p className="text-sm font-bold text-slate-800">Bạn chưa có hồ sơ học sinh nào</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Theo quy trình hệ thống, hồ sơ con là thông tin nền để trung tâm lọc gia sư phù hợp độ tuổi, học lực và bộ sách đang học.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/client/children')}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all shadow-sm cursor-pointer inline-flex items-center gap-2"
                  >
                    <User size={15} /> Tạo hồ sơ con ngay
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* 1. CHỌN HỌC SINH */}
                <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/70 space-y-2.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    1. Chọn con cần tìm gia sư <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <User size={15} />
                    </span>
                    <select
                      value={studentId}
                      onChange={(e) => handleStudentChange(e.target.value)}
                      required
                      disabled={Boolean(editRequestId)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
                    >
                      <option value="" disabled>
                        -- Chọn hồ sơ con --
                      </option>
                      {students.map((std) => (
                        <option key={std.id} value={std.id}>
                          {std.gender === 'MALE' ? '👦' : '👧'} {std.fullName} {std.grade ? `- ${std.grade}` : ''}{' '}
                          {std.school ? `(${std.school})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  {selectedStudentObj && (
                    <div className="text-[11px] text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg flex items-center justify-between flex-wrap gap-1">
                      <span>
                        Đã chọn: <strong>{selectedStudentObj.fullName}</strong>
                        {selectedStudentObj.grade ? ` • ${selectedStudentObj.grade}` : ''}
                        {selectedStudentObj.school ? ` • ${selectedStudentObj.school}` : ''}
                      </span>
                      <span className="text-[10px] text-indigo-500">Đã tự động điền thông tin nền</span>
                    </div>
                  )}
                </div>

                {/* 2. MÔN HỌC & CẤP LỚP */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    2. Môn học &amp; Trình độ <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Môn học cần kèm <span className="text-rose-500">*</span>{' '}
                        <span className="text-[11px] font-normal text-slate-400">(chọn 1 hoặc nhiều môn nếu muốn 1 gia sư dạy gộp)</span>
                      </label>

                      {selectedSubjects.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2 p-2 rounded-xl bg-indigo-50/60 border border-indigo-200/70">
                          {selectedSubjects.map((s) => (
                            <span
                              key={s}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold shadow-2xs"
                            >
                              <span>{s}</span>
                              <button
                                type="button"
                                onClick={() => toggleSubjectPreset(s)}
                                aria-label={`Bỏ chọn ${s}`}
                                className="hover:text-indigo-200 cursor-pointer ml-0.5"
                              >
                                <X size={12} />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder={
                            selectedSubjects.length > 0
                              ? 'Nhập thêm môn khác (VD: Hóa, IELTS...) rồi nhấn Enter'
                              : 'Chọn nhanh bên dưới hoặc nhập môn học (VD: Toán, Tiếng Anh...)'
                          }
                          value={customSubjectInput}
                          onChange={(e) => setCustomSubjectInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addCustomSubject();
                            }
                          }}
                          className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={addCustomSubject}
                          disabled={!customSubjectInput.trim()}
                          className="px-3 py-2.5 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-40 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-colors"
                        >
                          + Thêm
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {SUBJECT_PRESETS.map((subj) => {
                          const isSelected = selectedSubjects.some((s) => s.toLowerCase() === subj.toLowerCase());
                          return (
                            <button
                              key={subj}
                              type="button"
                              onClick={() => toggleSubjectPreset(subj)}
                              className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                                isSelected
                                  ? 'bg-indigo-50 border-indigo-400 text-indigo-700 font-semibold'
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <span>{isSelected ? '✓' : '+'}</span>
                              <span>{subj}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Cấp lớp / Khối lớp <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Lớp 9, Lớp 10, Ôn thi ĐH..."
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. TIÊU CHÍ GIA SƯ */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    3. Tiêu chí chọn Gia sư
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Đối tượng Gia sư mong muốn
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { val: 'STUDENT', label: 'Sinh viên', desc: 'Nhiệt tình, gần gũi' },
                          { val: 'TEACHER', label: 'Giáo viên', desc: 'Chuyên môn cao' },
                          { val: 'ANY', label: 'Linh hoạt', desc: 'Ưu tiên phù hợp' },
                        ].map((t) => (
                          <button
                            key={t.val}
                            type="button"
                            onClick={() => setTutorTypePref(t.val)}
                            className={`py-2 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                              tutorTypePref === t.val
                                ? 'bg-indigo-50 border-indigo-400 text-indigo-700 font-semibold shadow-sm'
                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            <div className="text-xs">{t.label}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{t.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Yêu cầu giới tính Gia sư
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { val: 'ANY', label: 'Không yêu cầu' },
                          { val: 'MALE', label: 'Nam' },
                          { val: 'FEMALE', label: 'Nữ' },
                        ].map((g) => (
                          <button
                            key={g.val}
                            type="button"
                            onClick={() => setTutorGenderPref(g.val)}
                            className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                              tutorGenderPref === g.val
                                ? 'bg-indigo-50 border-indigo-400 text-indigo-700 shadow-sm'
                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. SỐ BUỔI, THỜI LƯỢNG & HỌC PHÍ */}
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    4. Số buổi, Thời lượng ca & Học phí dự kiến
                  </label>

                  {/* Hàng 1: Số buổi/tuần + Thời lượng mỗi buổi */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Số buổi học / tuần <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-xs font-bold text-indigo-600">{sessionsPerWeek} buổi/tuần</span>
                      </div>
                      <div className="grid grid-cols-7 gap-1.5">
                        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setSessionsPerWeek(n)}
                            className={`py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                              sessionsPerWeek === n
                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Thời lượng mỗi buổi học <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-xs font-bold text-indigo-600">
                          {sessionDurationMinutes} phút ({(sessionDurationMinutes / 60).toFixed(1).replace('.0', '')} giờ)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="relative w-28 shrink-0">
                          <input
                            type="number"
                            required
                            min={30}
                            max={240}
                            step={15}
                            value={sessionDurationMinutes || ''}
                            onChange={(e) => {
                              const parsed = parseInt(e.target.value, 10);
                              setSessionDurationMinutes(Number.isNaN(parsed) ? 0 : Math.min(360, parsed));
                            }}
                            onBlur={() => {
                              setSessionDurationMinutes((prev) =>
                                !prev || prev < 30 ? 60 : Math.min(360, prev),
                              );
                            }}
                            className="w-full pl-3 pr-11 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                            phút
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {[60, 90, 120, 150].map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setSessionDurationMinutes(m)}
                              className={`px-2.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                                sessionDurationMinutes === m
                                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                  : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                              }`}
                            >
                              {m}p
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1.5">
                        Nhập số phút tùy ý hoặc chọn nhanh (chuẩn phổ thông: 90 phút)
                      </p>
                    </div>
                  </div>

                  {/* Hàng 2: Học phí dự kiến */}
                  <div className="pt-1">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        Học phí dự kiến / buổi <span className="text-rose-500">*</span>
                      </label>
                      <span className="text-xs font-bold text-indigo-600">{formatVND(budgetPerSession)} / buổi</span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <input
                        type="number"
                        required
                        min={50000}
                        step={10000}
                        value={budgetPerSession}
                        onChange={(e) => setBudgetPerSession(parseInt(e.target.value, 10) || 0)}
                        className="w-full sm:w-48 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                      />
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] text-slate-400">Mức phổ biến:</span>
                        {BUDGET_PRESETS.map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setBudgetPerSession(p)}
                            className={`text-xs px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                              budgetPerSession === p
                                ? 'bg-indigo-50 border-indigo-400 text-indigo-700 font-bold'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {formatVND(p)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5. LỊCH HỌC MONG MUỐN */}
                <div className="bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-slate-200/70 space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      5. Lịch học mong muốn &amp; Ca rảnh <span className="text-rose-500">*</span>
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Khung giờ dự kiến để trung tâm lọc gia sư trùng lịch. Sau khi dạy thử đạt, hai bên sẽ chốt thời khóa biểu chính thức.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFlexibleSchedule(false)}
                      className={`p-3 rounded-xl border flex items-center gap-3 transition-all cursor-pointer text-left bg-white ${
                        !flexibleSchedule
                          ? 'border-indigo-500 ring-2 ring-indigo-500/15 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          !flexibleSchedule ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        <CalendarCheck size={17} />
                      </div>
                      <div>
                        <div className={`text-xs font-bold ${!flexibleSchedule ? 'text-indigo-700' : 'text-slate-700'}`}>
                          Chọn ca rảnh theo tuần
                        </div>
                        <div className="text-[11px] text-slate-400">Chọn thứ và khung giờ cụ thể</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFlexibleSchedule(true)}
                      className={`p-3 rounded-xl border flex items-center gap-3 transition-all cursor-pointer text-left bg-white ${
                        flexibleSchedule
                          ? 'border-indigo-500 ring-2 ring-indigo-500/15 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          flexibleSchedule ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        <Handshake size={17} />
                      </div>
                      <div>
                        <div className={`text-xs font-bold ${flexibleSchedule ? 'text-indigo-700' : 'text-slate-700'}`}>
                          Hai bên tự thỏa thuận sau
                        </div>
                        <div className="text-[11px] text-slate-400">Linh hoạt sắp xếp khi đã ghép gia sư</div>
                      </div>
                    </button>
                  </div>

                  {flexibleSchedule ? (
                    <div className="p-3.5 bg-indigo-50/60 border border-indigo-200/70 rounded-xl text-xs text-slate-700 flex items-start gap-2.5">
                      <Info size={16} className="text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-indigo-700">Đã chọn chế độ Xếp lịch linh hoạt</p>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          Sau khi gia sư xác nhận nhận lớp, bạn có thể đề xuất trực tiếp ngày giờ dạy thử phù hợp cho gia đình.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 pt-1">
                      {/* BỘ CHỌN GIỜ HỌC CỤ THỂ (Giải quyết mọi khung giờ lẻ: 11:00 - 13:00, 17:00 - 19:00...) */}
                      <div className="bg-white p-3.5 rounded-xl border border-indigo-200/80 space-y-3 shadow-xs">
                        <div className="flex items-center justify-between flex-wrap gap-1">
                          <span className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                            <Clock size={14} /> Thêm khung giờ cụ thể (Tự tính giờ kết thúc theo {sessionDurationMinutes} phút)
                          </span>
                          <span className="text-[11px] text-slate-400">
                            VD: Muốn học 11:00–13:00 hoặc 17:00–19:00
                          </span>
                        </div>

                        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                          {/* Chọn Thứ */}
                          <div className="flex items-center gap-1 flex-wrap">
                            {DAYS.map((d) => {
                              const active = customDays.includes(d.label);
                              return (
                                <button
                                  key={d.key}
                                  type="button"
                                  onClick={() => toggleCustomDay(d.label)}
                                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                    active
                                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-300'
                                  }`}
                                >
                                  {d.short}
                                </button>
                              );
                            })}
                          </div>

                          {/* Chọn giờ bắt đầu + Tự tính giờ kết thúc */}
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-slate-600">Từ:</span>
                            <input
                              type="time"
                              value={customStartTime}
                              onChange={(e) => setCustomStartTime(e.target.value)}
                              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                            />
                            {(() => {
                              const endPreview = computeEndTime(customStartTime, sessionDurationMinutes);
                              return (
                                <>
                                  <span className="text-xs font-semibold text-slate-500">
                                    &rarr; Đến:{' '}
                                    <strong className={endPreview ? 'text-indigo-700' : 'text-rose-600'}>
                                      {endPreview || 'Vượt 23:59'}
                                    </strong>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={addCustomTimeSlots}
                                    disabled={customDays.length === 0 || !endPreview}
                                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
                                  >
                                    + Thêm vào lịch
                                  </button>
                                </>
                              );
                            })()}
                          </div>
                        </div>

                        {/* Gợi ý giờ bắt đầu nhanh + nút Bỏ chọn */}
                        <div className="flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-slate-100">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[11px] text-slate-400">Giờ gợi ý:</span>
                            {['08:30', '11:00', '14:00', '17:00', '19:00', '19:30'].map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setCustomStartTime(t)}
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                                  customStartTime === t
                                    ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                          {selectedSlots.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setSelectedSlots([])}
                              className="text-[11px] text-rose-600 font-medium hover:underline cursor-pointer"
                            >
                              Xóa hết lịch đã chọn
                            </button>
                          )}
                        </div>
                      </div>

                      {selectedSlots.length > 0 && (
                        <div className="pt-1 space-y-2">
                          <div className="flex items-center justify-between flex-wrap gap-1">
                            <span className="text-[11px] font-semibold text-slate-600">
                              Đã chọn {selectedSlots.length} ca rảnh (Nhu cầu: {sessionsPerWeek} buổi/tuần):
                            </span>
                            {selectedSlots.length < sessionsPerWeek ? (
                              <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                                Cần thêm ít nhất {sessionsPerWeek - selectedSlots.length} ca rảnh
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                                Đủ điều kiện xếp lịch ({selectedSlots.length}/{sessionsPerWeek})
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedSlots.map((s) => (
                              <span
                                key={s}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/70"
                              >
                                <Clock size={12} />
                                {s}
                                <button
                                  type="button"
                                  onClick={() => toggleSlot(s)}
                                  className="hover:text-rose-600 cursor-pointer ml-0.5"
                                >
                                  <X size={12} />
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200/70">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Khung giờ cụ thể mong muốn hoặc ghi chú giờ học
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      placeholder="Ví dụ: Bé tan học lúc 16h45, muốn học cố định 17h00 – 19h00 (hoặc 17h30 – 19h00) các ngày Thứ 3, Thứ 5..."
                      value={customScheduleNote}
                      onChange={(e) => setCustomScheduleNote(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* 6. HÌNH THỨC HỌC & ĐỊA CHỈ */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    6. Hình thức học & Địa điểm
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setLearningMode('OFFLINE')}
                      className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
                        learningMode === 'OFFLINE'
                          ? 'bg-indigo-50 border-indigo-400 text-indigo-700 shadow-sm'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Home size={16} />
                      <span>Học tại nhà (Offline)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLearningMode('ONLINE')}
                      className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
                        learningMode === 'ONLINE'
                          ? 'bg-indigo-50 border-indigo-400 text-indigo-700 shadow-sm'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Laptop size={16} />
                      <span>Học Online (Zoom / Meet)</span>
                    </button>
                  </div>

                  {learningMode === 'OFFLINE' && (
                    <div className="space-y-3 p-4 bg-slate-50/70 border border-slate-200/80 rounded-xl">
                      <LocationSelector
                        province={province}
                        district={district}
                        onProvinceChange={setProvince}
                        onDistrictChange={setDistrict}
                        required
                      />
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-slate-600">
                          Địa chỉ cụ thể (số nhà, đường, phường/xã) <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                            <MapPin size={15} />
                          </span>
                          <input
                            type="text"
                            required
                            maxLength={255}
                            placeholder="VD: Số 12, ngõ 45 đường Xuân Thủy, phường Dịch Vọng Hậu"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Số nhà &amp; SĐT được bảo mật — bảng tin gia sư chỉ hiển thị Quận/Huyện và Tỉnh/Thành phố cho tới khi bạn duyệt hồ sơ và gia sư xác nhận nhận lớp.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 7. MỤC TIÊU HỌC TẬP & YÊU CẦU RIÊNG */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    7. Mục tiêu học tập & Yêu cầu riêng
                  </label>
                  <textarea
                    rows={3}
                    maxLength={500}
                    placeholder="Ví dụ: Con đang bị mất gốc Hình học, cần gia sư kiên nhẫn giảng chậm, có kiểm tra bài cũ..."
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                {/* SUBMIT & SAVE DRAFT */}
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => submitRequest(true)}
                      className="sm:col-span-1 py-3 bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50 text-slate-700 font-semibold rounded-xl transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
                    >
                      <span>Lưu nháp</span>
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="sm:col-span-2 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
                    >
                      {loading ? (
                        <Loader size={18} className="animate-spin" />
                      ) : (
                        <>
                          <span>Gửi Chờ Admin Duyệt</span>
                          <Send size={15} />
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-center text-[11px] text-slate-400">
                    Lưu nháp chỉ hiển thị riêng cho bạn để chỉnh sửa thêm. Sau khi gửi, yêu cầu sẽ ở trạng thái <strong className="text-slate-600">Chờ Admin duyệt đăng</strong> trước khi hiển thị cho gia sư ứng tuyển.
                  </p>
                </div>
              </form>
            )}
          </div>

          {/* CỘT PHẢI (4/12): Sticky Summary */}
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
                  <BookOpen size={17} />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Tóm tắt yêu cầu</h3>
                  <p className="text-[11px] text-slate-400">Cập nhật trực tiếp theo biểu mẫu</p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                  <span className="text-slate-500">Học sinh:</span>
                  <span className="font-semibold text-slate-800">
                    {selectedStudentObj ? selectedStudentObj.fullName : <span className="text-slate-400 italic">Chưa chọn</span>}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                  <span className="text-slate-500">Môn học & Lớp:</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {subject ? `${subject}${grade ? ` (${grade})` : ''}` : <span className="text-slate-400 italic">Chưa nhập</span>}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                  <span className="text-slate-500">Gia sư mong muốn:</span>
                  <span className="font-semibold text-slate-800">
                    {tutorTypePref === 'STUDENT' ? 'Sinh viên' : tutorTypePref === 'TEACHER' ? 'Giáo viên' : 'Linh hoạt'}
                    {tutorGenderPref === 'MALE' ? ' (Nam)' : tutorGenderPref === 'FEMALE' ? ' (Nữ)' : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                  <span className="text-slate-500">Hình thức học:</span>
                  <span className="font-semibold text-slate-800">
                    {learningMode === 'OFFLINE' ? 'Tại nhà (Offline)' : 'Học Online'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                  <span className="text-slate-500">Tần suất học:</span>
                  <span className="font-bold text-indigo-600">{sessionsPerWeek} buổi / tuần</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                  <span className="text-slate-500">Thời lượng mỗi ca:</span>
                  <span className="font-bold text-slate-800">{sessionDurationMinutes} phút ({(sessionDurationMinutes / 60).toFixed(1).replace('.0', '')}h)</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                  <span className="text-slate-500">Học phí dự kiến:</span>
                  <span className="font-semibold text-slate-800">{formatVND(budgetPerSession)} / buổi</span>
                </div>
              </div>

              <div className="p-3.5 bg-indigo-50/70 rounded-xl border border-indigo-100 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-700">Dự tính học phí theo 1 tháng (4 tuần):</span>
                  <span className="text-base font-bold text-indigo-600 whitespace-nowrap">{formatVND(estimatedMonthlyCost)}</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Phụ huynh thanh toán trực tiếp cho gia sư vào cuối tháng (tính theo số buổi học thực tế).
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-600" />
                <span>Cam kết quy trình</span>
              </div>

              <div className="space-y-2.5 text-[11px] text-slate-600">
                <div className="flex items-start gap-2">
                  <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Duyệt hồ sơ trước khi kết nối:</strong> Phụ huynh xem lý lịch, chuyên môn gia sư do Admin đề xuất rồi mới đồng ý.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Dạy thử đánh giá chất lượng:</strong> Được đề xuất lịch thử, đánh giá đạt mới chốt thời khóa biểu chính thức.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Điều chỉnh linh hoạt số buổi:</strong> Có thể giảm số buổi/tuần sau dạy thử nếu muốn giảm tải cho con.</span>
                </div>
              </div>
            </div>

            <div className="bg-indigo-50/60 rounded-2xl border border-indigo-100 p-4 text-xs space-y-1">
              <div className="font-semibold text-indigo-700 flex items-center gap-1.5">
                <PhoneCall size={14} />
                <span>Hỗ trợ điều phối lớp học</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Bộ phận Học vụ hỗ trợ 8h00 – 22h00 hàng ngày qua tổng đài trung tâm.
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageTemplate>
  );
}
