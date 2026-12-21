import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useMatch, useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { getProfilesForCurrentPortal, setProfilesForCurrentPortal } from '../../services/sessionStore';
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  Loader,
  X,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Calendar,
  BookOpen,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageTemplate from '../../components/PageTemplate';
import ConfirmModal from '../../components/ConfirmModal';
import { formatDate } from '../../utils/date';
import DateInput from '../../components/DateInput';

interface Student {
  id: string;
  fullName: string;
  gender: string;
  dateOfBirth: string;
  school: string | null;
  grade: string | null;
  subjectsNeeded: string | null;
  academicLevel: string | null;
  targetGoal: string | null;
  personalityTraits: string | null;
  notes: string | null;
  classes?: any[];
  tutorRequests?: any[];
}

const GRADE_OPTIONS = [
  { value: 'Mầm non', label: 'Mầm non / Tiền tiểu học', age: 5 },
  { value: 'Lớp 1', label: 'Lớp 1 (Tiểu học)', age: 6 },
  { value: 'Lớp 2', label: 'Lớp 2 (Tiểu học)', age: 7 },
  { value: 'Lớp 3', label: 'Lớp 3 (Tiểu học)', age: 8 },
  { value: 'Lớp 4', label: 'Lớp 4 (Tiểu học)', age: 9 },
  { value: 'Lớp 5', label: 'Lớp 5 (Tiểu học)', age: 10 },
  { value: 'Lớp 6', label: 'Lớp 6 (THCS)', age: 11 },
  { value: 'Lớp 7', label: 'Lớp 7 (THCS)', age: 12 },
  { value: 'Lớp 8', label: 'Lớp 8 (THCS)', age: 13 },
  { value: 'Lớp 9', label: 'Lớp 9 (THCS - Ôn vào 10)', age: 14 },
  { value: 'Lớp 10', label: 'Lớp 10 (THPT)', age: 15 },
  { value: 'Lớp 11', label: 'Lớp 11 (THPT)', age: 16 },
  { value: 'Lớp 12', label: 'Lớp 12 (THPT - Ôn thi ĐH)', age: 17 },
  { value: 'Ôn thi Đại học', label: 'Ôn thi Đại học / ĐGNL', age: 18 },
  { value: 'Khác', label: 'Khác', age: 10 },
];

const PERSONALITY_TAGS = [
  'Tự giác & chăm chỉ',
  'Nhút nhát & ngại hỏi',
  'Hiếu động & dễ mất tập trung',
  'Tiếp thu nhanh',
  'Cần kiên nhẫn & động viên',
  'Cần kỷ luật nghiêm khắc',
];

const SUBJECT_SUGGESTIONS = [
  'Toán',
  'Tiếng Việt / Ngữ Văn',
  'Tiếng Anh',
  'Vật Lý',
  'Hóa Học',
  'Sinh Học',
  'Tin Học',
  'Rèn chữ / Tiền tiểu học',
];

const getPersonalityList = (s: Student): string[] => {
  const list: string[] = [];
  if (s.personalityTraits) {
    // Chuẩn hóa các cụm tính cách có dấu phẩy cũ trước khi tách
    const normalized = s.personalityTraits
      .replace(/Tự giác,\s*chăm chỉ/gi, 'Tự giác & chăm chỉ')
      .replace(/Nhút nhát,\s*ngại hỏi/gi, 'Nhút nhát & ngại hỏi')
      .replace(/Hiếu động,\s*mất tập trung/gi, 'Hiếu động & dễ mất tập trung')
      .replace(/Cần kỷ luật,\s*nghiêm khắc/gi, 'Cần kỷ luật nghiêm khắc');

    normalized.split(/[,;]+/).forEach((item) => {
      const trimmed = item.trim();
      if (trimmed && !list.includes(trimmed)) list.push(trimmed);
    });
  }
  return list;
};

const EMPTY_FORM = {
  fullName: '',
  gender: 'MALE',
  dateOfBirth: '',
  school: '',
  grade: 'Lớp 6',
  subjectsNeeded: '',
  academicLevel: 'AVERAGE',
  personalityTraits: '',
  notes: '',
  targetGoal: '',
};

export default function MyChildren() {
  const isNewRoute = Boolean(useMatch('/client/children/new'));
  const { studentId: routeEditId } = useParams<{ studentId: string }>();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [customPersonalityInput, setCustomPersonalityInput] = useState('');
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [initialStateSnapshot, setInitialStateSnapshot] = useState<string>('');

  // Validation
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  // Operation states
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Popups
  const [showUnsavedExitModal, setShowUnsavedExitModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdStudentInfo, setCreatedStudentInfo] = useState<{ id: string; fullName: string } | null>(null);

  const navigate = useNavigate();

  // Helper tính tuổi chuẩn xác
  const calculateAge = useCallback((dob: string): number | null => {
    if (!dob) return null;
    const birth = new Date(dob);
    if (isNaN(birth.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
    return age;
  }, []);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const minDateStr = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 30);
    return d.toISOString().split('T')[0];
  }, []);

  // Dirty check: kiểm tra form có thay đổi so với lúc mở modal
  const isDirty = useMemo(() => {
    if (!modalOpen) return false;
    return JSON.stringify(form) !== initialStateSnapshot;
  }, [modalOpen, form, initialStateSnapshot]);

  // Validation logic
  const validateField = (name: string, value: any, _currentForm = form) => {
    let err = '';
    if (name === 'fullName') {
      const trimmed = (value || '').trim();
      if (!trimmed) {
        err = 'Họ và tên học sinh không được để trống';
      } else if (trimmed.length < 2) {
        err = 'Họ và tên phải có ít nhất 2 ký tự';
      } else if (trimmed.length > 100) {
        err = 'Họ và tên tối đa 100 ký tự';
      }
    }

    if (name === 'gender') {
      if (!value) {
        err = 'Vui lòng chọn giới tính của con';
      }
    }

    if (name === 'dateOfBirth') {
      if (!value) {
        err = 'Vui lòng chọn ngày sinh của con';
      } else {
        const dob = new Date(value);
        const now = new Date();
        if (dob > now) {
          err = 'Ngày sinh không được ở tương lai';
        } else {
          const age = calculateAge(value);
          if (age === null || age < 4 || age > 25) {
            err = `Độ tuổi hợp lệ của học sinh là từ 4 đến 25 tuổi (hiện tại: ${age ?? 0} tuổi)`;
          }
        }
      }
    }

    if (name === 'school' && value && value.length > 150) {
      err = 'Tên trường tối đa 150 ký tự';
    }

    if (name === 'grade') {
      if (!value) {
        err = 'Vui lòng chọn khối lớp của con';
      }
    }

    return err;
  };

  const validateAll = () => {
    const newErrors: { [key: string]: string } = {};
    const nameErr = validateField('fullName', form.fullName);
    if (nameErr) newErrors.fullName = nameErr;

    const genderErr = validateField('gender', form.gender);
    if (genderErr) newErrors.gender = genderErr;

    const gradeErr = validateField('grade', form.grade);
    if (gradeErr) newErrors.grade = gradeErr;

    const dobErr = validateField('dateOfBirth', form.dateOfBirth);
    if (dobErr) newErrors.dateOfBirth = dobErr;

    const schoolErr = validateField('school', form.school);
    if (schoolErr) newErrors.school = schoolErr;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGradeChange = (gradeVal: string) => {
    const matched = GRADE_OPTIONS.find((g) => g.value === gradeVal);
    let newDob = form.dateOfBirth;
    if (matched) {
      // Tự động suy ra năm sinh theo độ tuổi chuẩn của khối lớp
      const birthYear = new Date().getFullYear() - matched.age;
      newDob = `${birthYear}-01-01`;
    }
    setForm((prev) => ({
      ...prev,
      grade: gradeVal,
      dateOfBirth: newDob,
    }));
    if (touched.grade) {
      setErrors((prev) => ({ ...prev, grade: validateField('grade', gradeVal) }));
    }
    if (touched.dateOfBirth && newDob) {
      setErrors((prev) => ({ ...prev, dateOfBirth: validateField('dateOfBirth', newDob) }));
    }
  };

  const activeSubjects = useMemo(() => {
    return form.subjectsNeeded
      ? form.subjectsNeeded.split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
      : [];
  }, [form.subjectsNeeded]);

  const toggleSubjectTag = (subj: string) => {
    setForm((prev) => {
      const current = prev.subjectsNeeded
        ? prev.subjectsNeeded.split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
        : [];
      const updated = current.includes(subj) ? current.filter((t) => t !== subj) : [...current, subj];
      return { ...prev, subjectsNeeded: updated.join(', ') };
    });
  };

  const handleAddCustomSubject = () => {
    const trimmed = customSubjectInput.trim();
    if (!trimmed) return;
    setForm((prev) => {
      const current = prev.subjectsNeeded
        ? prev.subjectsNeeded.split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
        : [];
      if (!current.includes(trimmed)) {
        return { ...prev, subjectsNeeded: [...current, trimmed].join(', ') };
      }
      return prev;
    });
    setCustomSubjectInput('');
  };

  const activeTraits = useMemo(() => {
    return form.personalityTraits
      ? form.personalityTraits.split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
      : [];
  }, [form.personalityTraits]);

  const togglePersonalityTag = (tag: string) => {
    setForm((prev) => {
      const current = prev.personalityTraits
        ? prev.personalityTraits.split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
        : [];
      let updated: string[];
      if (current.includes(tag)) {
        updated = current.filter((t) => t !== tag);
      } else {
        updated = [...current, tag];
      }
      return { ...prev, personalityTraits: updated.join(', ') };
    });
  };

  const handleAddCustomPersonality = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = customPersonalityInput.trim();
    if (!trimmed) return;
    setForm((prev) => {
      const current = prev.personalityTraits
        ? prev.personalityTraits.split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
        : [];
      if (!current.includes(trimmed)) {
        return { ...prev, personalityTraits: [...current, trimmed].join(', ') };
      }
      return prev;
    });
    setCustomPersonalityInput('');
  };

  const syncProfiles = (_list: Student[]) => {
    try {
      const profiles = getProfilesForCurrentPortal();
      const parentOnlyProfiles = profiles.filter((p: any) => p.subType !== 'STUDENT');
      if (parentOnlyProfiles.length !== profiles.length) {
        setProfilesForCurrentPortal(parentOnlyProfiles);
      }
    } catch {
      /* ignore */
    }
  };

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/students');
      const list: Student[] = res.data ?? [];
      setStudents(list);
      syncProfiles(list);
    } catch (err: any) {
      setGlobalError(err.response?.data?.message || 'Không thể tải danh sách học sinh');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const openAddModal = () => {
    navigate('/client/children/new');
  };

  const openEditModal = (s: Student) => {
    navigate(`/client/children/${s.id}/edit`);
  };

  // URL là nguồn sự thật duy nhất: /client/children/new & /client/children/:studentId/edit
  useEffect(() => {
    if (isNewRoute) {
      const birthYear = new Date().getFullYear() - 11; // mặc định Lớp 6 (11 tuổi)
      const initialF = {
        ...EMPTY_FORM,
        dateOfBirth: `${birthYear}-01-01`,
      };
      setEditingId(null);
      setForm(initialF);
      setCustomPersonalityInput('');
      setCustomSubjectInput('');
      setErrors({});
      setTouched({});
      setGlobalError(null);
      setInitialStateSnapshot(JSON.stringify(initialF));
      setModalOpen(true);
    } else if (routeEditId) {
      const s = students.find((st) => st.id === routeEditId);
      if (!s) {
        if (!loading) {
          toast.error('Không tìm thấy hồ sơ học sinh');
          navigate('/client/children', { replace: true });
        }
        return;
      }
      const initialTraits = getPersonalityList(s).join(', ');
      const initialF = {
        fullName: s.fullName,
        gender: s.gender,
        dateOfBirth: s.dateOfBirth ? s.dateOfBirth.slice(0, 10) : '',
        school: s.school || '',
        grade: s.grade || 'Lớp 6',
        subjectsNeeded: s.subjectsNeeded || '',
        academicLevel: s.academicLevel || 'AVERAGE',
        personalityTraits: initialTraits,
        notes: s.notes || '',
        targetGoal: s.targetGoal || '',
      };
      setEditingId(s.id);
      setForm(initialF);
      setCustomPersonalityInput('');
      setCustomSubjectInput('');
      setErrors({});
      setTouched({});
      setGlobalError(null);
      setInitialStateSnapshot(JSON.stringify(initialF));
      setModalOpen(true);
    } else {
      setModalOpen(false);
      setEditingId(null);
    }
  }, [isNewRoute, routeEditId, students, loading]);

  const handleRequestClose = () => {
    if (isDirty) {
      setShowUnsavedExitModal(true);
    } else {
      setModalOpen(false);
      setEditingId(null);
      navigate('/client/children');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalError(null);

    // Đánh dấu tất cả trường bắt buộc đã chạm để hiển thị lỗi
    setTouched({
      fullName: true,
      gender: true,
      dateOfBirth: true,
      school: true,
      grade: true,
    });

    if (!validateAll()) {
      toast.error('Vui lòng kiểm tra lại các trường thông tin bắt buộc');
      return;
    }

    setSubmitting(true);

    const payload = {
      fullName: form.fullName.trim(),
      gender: form.gender,
      dateOfBirth: form.dateOfBirth,
      school: form.school.trim() || undefined,
      grade: form.grade.trim() || undefined,
      subjectsNeeded: form.subjectsNeeded.trim() || undefined,
      academicLevel: form.academicLevel || undefined,
      targetGoal: form.targetGoal.trim() || undefined,
      personalityTraits: form.personalityTraits.trim() || undefined,
      notes: form.notes.trim() || undefined,
    };

    try {
      if (editingId) {
        await api.put(`/api/v1/students/${editingId}`, payload);
        toast.success('Cập nhật hồ sơ con thành công!');
        setModalOpen(false);
        setEditingId(null);
        navigate('/client/children');
        await fetchStudents();
      } else {
        const res = await api.post('/api/v1/students', payload);
        const created = res.data?.student || { id: res.data?.id, fullName: payload.fullName };
        toast.success('Thêm hồ sơ con thành công!');
        setModalOpen(false);
        setEditingId(null);
        navigate('/client/children');
        await fetchStudents();

        // Mở Popup: Hỏi có muốn đăng ký gia sư ngay không
        if (created?.id) {
          setCreatedStudentInfo({ id: created.id, fullName: payload.fullName });
          setShowSuccessModal(true);
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Không thể lưu hồ sơ học sinh';
      setGlobalError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const executeDelete = async (id: string, name: string) => {
    setDeletingId(id);
    try {
      await api.delete(`/api/v1/students/${id}`);
      toast.success(`Đã xóa hồ sơ của bé ${name}`);
      await fetchStudents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể xóa hồ sơ học sinh');
    } finally {
      setDeletingId(null);
    }
  };

  const genderLabel = (g: string) =>
    g === 'MALE' ? 'Nam' : g === 'FEMALE' ? 'Nữ' : 'Khác';

  const currentDobAge = calculateAge(form.dateOfBirth);

  return (
    <PageTemplate
      title={modalOpen ? (editingId ? 'Cập Nhật Hồ Sơ Con' : 'Thêm Hồ Sơ Con') : 'Hồ Sơ Các Con'}
      subtitle={modalOpen ? '' : 'Quản lý danh sách con cái và tiến độ học kèm cùng gia sư'}
      badge="Phụ Huynh"
    >
      <div className="w-full space-y-4 text-left font-sans text-slate-700">
        {modalOpen ? (
          /* TRANG THÊM / CẬP NHẬT HỒ SƠ CON - FULL WIDTH, CÂN ĐỐI 2 CỘT */
          <div className="space-y-4 w-full">
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleRequestClose}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200/80 shadow-sm transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} /> Quay lại danh sách
              </button>

              {isDirty && (
                <span className="text-amber-700 font-medium bg-amber-50 border border-amber-200/60 px-2.5 py-0.5 rounded text-[11px] inline-flex items-center gap-1.5">
                  Có thay đổi chưa lưu
                </span>
              )}
            </div>

            {globalError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{globalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* CỘT 1: THÔNG TIN CƠ BẢN & HỌC LỰC */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                  <div className="pb-2.5 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800">1. Thông Tin Học Sinh</h3>
                    <span className="text-[11px] text-slate-400">Hồ sơ cơ bản của con</span>
                  </div>

                  {/* Họ và tên */}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Họ và tên con <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      placeholder="Ví dụ: Nguyễn Minh Anh"
                      value={form.fullName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm({ ...form, fullName: val });
                        if (touched.fullName) {
                          setErrors((prev) => ({
                            ...prev,
                            fullName: validateField('fullName', val),
                          }));
                        }
                      }}
                      onBlur={() => {
                        setTouched((prev) => ({ ...prev, fullName: true }));
                        setErrors((prev) => ({
                          ...prev,
                          fullName: validateField('fullName', form.fullName),
                        }));
                      }}
                      className={`w-full px-3 py-2 bg-white border rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none transition-colors ${
                        errors.fullName && touched.fullName
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                          : 'border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
                      }`}
                    />
                    {errors.fullName && touched.fullName && (
                      <p className="text-[11px] text-rose-600 font-medium mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Giới tính & Khối lớp */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center mb-1 min-h-[22px]">
                        <label className="block text-xs font-medium text-slate-700">
                          Giới tính <span className="text-rose-500">*</span>
                        </label>
                      </div>
                      <select
                        value={form.gender}
                        onChange={(e) => {
                          const val = e.target.value;
                          setForm({ ...form, gender: val });
                          if (touched.gender) {
                            setErrors((prev) => ({
                              ...prev,
                              gender: validateField('gender', val),
                            }));
                          }
                        }}
                        className="w-full h-[38px] px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
                      >
                        <option value="MALE">Nam</option>
                        <option value="FEMALE">Nữ</option>
                        <option value="OTHER">Khác</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center mb-1 min-h-[22px]">
                        <label className="block text-xs font-medium text-slate-700">
                          Khối lớp <span className="text-rose-500">*</span>
                        </label>
                      </div>
                      <select
                        value={form.grade}
                        onChange={(e) => handleGradeChange(e.target.value)}
                        className={`w-full h-[38px] px-3 bg-white border rounded-lg text-xs font-medium text-slate-800 focus:outline-none cursor-pointer transition-colors ${
                          errors.grade && touched.grade
                            ? 'border-rose-400 focus:border-rose-500'
                            : 'border-slate-200 focus:border-indigo-500'
                        }`}
                      >
                        {GRADE_OPTIONS.map((g) => (
                          <option key={g.value} value={g.value}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                      {errors.grade && touched.grade && (
                        <p className="text-[11px] text-rose-600 font-medium mt-1 flex items-center gap-1">
                          <AlertCircle size={12} /> {errors.grade}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Ngày sinh & Trường học */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1 min-h-[22px]">
                        <label className="block text-xs font-medium text-slate-700">
                          Ngày sinh <span className="text-rose-500">*</span>
                        </label>
                        {form.dateOfBirth && currentDobAge !== null && currentDobAge >= 4 && currentDobAge <= 25 && (
                          <span className="text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded leading-none">
                            {currentDobAge} tuổi
                          </span>
                        )}
                      </div>
                      <DateInput
                        max={todayStr}
                        min={minDateStr}
                        value={form.dateOfBirth}
                        onChange={(val) => {
                          setForm({ ...form, dateOfBirth: val });
                          if (touched.dateOfBirth) {
                            setErrors((prev) => ({
                              ...prev,
                              dateOfBirth: validateField('dateOfBirth', val),
                            }));
                          }
                        }}
                        onBlur={() => {
                          setTouched((prev) => ({ ...prev, dateOfBirth: true }));
                          setErrors((prev) => ({
                            ...prev,
                            dateOfBirth: validateField('dateOfBirth', form.dateOfBirth),
                          }));
                        }}
                        className={`w-full h-[38px] px-3 bg-white border rounded-lg text-xs text-slate-800 focus:outline-none transition-colors ${
                          errors.dateOfBirth && touched.dateOfBirth
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                            : 'border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
                        }`}
                      />
                      {errors.dateOfBirth && touched.dateOfBirth && (
                        <p className="text-[11px] text-rose-600 font-medium mt-1 flex items-center gap-1">
                          <AlertCircle size={12} /> {errors.dateOfBirth}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center mb-1 min-h-[22px]">
                        <label className="block text-xs font-medium text-slate-700">
                          Trường học của con
                        </label>
                      </div>
                      <input
                        type="text"
                        maxLength={150}
                        placeholder="Ví dụ: THCS Cầu Giấy..."
                        value={form.school}
                        onChange={(e) => setForm({ ...form, school: e.target.value })}
                        className="w-full h-[38px] px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Học lực hiện tại */}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Học lực hiện tại của con
                    </label>
                    <select
                      value={form.academicLevel}
                      onChange={(e) => setForm({ ...form, academicLevel: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer font-medium"
                    >
                      <option value="AVERAGE">Học lực Trung bình (Cần củng cố căn bản)</option>
                      <option value="WEAK">Yếu / Mất gốc (Cần lấy lại kiến thức từ đầu)</option>
                      <option value="GOOD">Học lực Khá (Muốn nâng cao kiến thức)</option>
                      <option value="EXCELLENT">Học lực Giỏi / Xuất sắc (Luyện thi chuyên / Đội tuyển)</option>
                    </select>
                  </div>

                  {/* Ghi chú sức khỏe / Thói quen riêng */}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Lưu ý sức khỏe / Thói quen riêng của con
                    </label>
                    <textarea
                      rows={3}
                      maxLength={500}
                      placeholder="Ví dụ: Con cận thị cần ngồi gần bảng, cần gia sư kiên nhẫn nhắc nhở..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>
                </div>

                {/* CỘT 2: MÔN HỌC, MỤC TIÊU & TÂM LÝ */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                  <div className="pb-2.5 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800">2. Mục Tiêu, Môn Học & Tính Cách</h3>
                    <span className="text-[11px] text-slate-400">Giúp ghép gia sư phù hợp</span>
                  </div>

                  {/* Môn cần cải thiện (Chuẩn UC_C1) */}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Môn cần cải thiện / kèm cặp
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {SUBJECT_SUGGESTIONS.map((subj) => {
                        const isSelected = activeSubjects.includes(subj);
                        return (
                          <button
                            key={subj}
                            type="button"
                            onClick={() => toggleSubjectTag(subj)}
                            className={`text-xs px-2.5 py-1 rounded-lg border transition-colors cursor-pointer font-medium flex items-center gap-1 ${
                              isSelected
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-700 font-semibold'
                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span className="text-[11px]">{isSelected ? '✓' : '+'}</span>
                            <span>{subj}</span>
                          </button>
                        );
                      })}
                    </div>
                    {activeSubjects.filter((t) => !SUBJECT_SUGGESTIONS.includes(t)).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {activeSubjects
                          .filter((t) => !SUBJECT_SUGGESTIONS.includes(t))
                          .map((customSubj) => (
                            <span
                              key={customSubj}
                              className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium px-2 py-0.5 rounded-lg"
                            >
                              <span>{customSubj}</span>
                              <button
                                type="button"
                                onClick={() => toggleSubjectTag(customSubj)}
                                className="text-emerald-500 hover:text-emerald-700 p-0.5 rounded cursor-pointer"
                              >
                                <X size={11} />
                              </button>
                            </span>
                          ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Thêm môn khác (nhấn Enter)..."
                        value={customSubjectInput}
                        onChange={(e) => setCustomSubjectInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomSubject();
                          }
                        }}
                        className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomSubject}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs rounded-lg transition-colors cursor-pointer shrink-0"
                      >
                        Thêm
                      </button>
                    </div>
                  </div>

                  {/* Mục tiêu phấn đấu */}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Mục tiêu phấn đấu
                    </label>
                    <input
                      type="text"
                      maxLength={250}
                      placeholder="Ví dụ: Lấy lại căn bản Toán Hình, thi vào lớp 10 chuyên..."
                      value={form.targetGoal}
                      onChange={(e) => setForm({ ...form, targetGoal: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Tính cách & Thói quen học tập */}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Tính cách & Thói quen học tập
                    </label>

                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {PERSONALITY_TAGS.map((tag) => {
                        const isSelected = activeTraits.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => togglePersonalityTag(tag)}
                            className={`text-xs px-2.5 py-1 rounded-lg border transition-colors cursor-pointer font-medium flex items-center gap-1 ${
                              isSelected
                                ? 'bg-indigo-50 border-indigo-300 text-indigo-700 font-semibold'
                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span className="text-[11px]">{isSelected ? '✓' : '+'}</span>
                            <span>{tag}</span>
                          </button>
                        );
                      })}
                    </div>

                    {activeTraits.filter((t) => !PERSONALITY_TAGS.includes(t)).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {activeTraits
                          .filter((t) => !PERSONALITY_TAGS.includes(t))
                          .map((customTrait) => (
                            <span
                              key={customTrait}
                              className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-medium px-2 py-0.5 rounded-lg"
                            >
                              <span>{customTrait}</span>
                              <button
                                type="button"
                                onClick={() => togglePersonalityTag(customTrait)}
                                className="text-indigo-400 hover:text-indigo-700 p-0.5 rounded cursor-pointer"
                              >
                                <X size={11} />
                              </button>
                            </span>
                          ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Nhập tính cách khác (nhấn Enter)..."
                        value={customPersonalityInput}
                        onChange={(e) => setCustomPersonalityInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomPersonality();
                          }
                        }}
                        className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddCustomPersonality()}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs rounded-lg transition-colors cursor-pointer shrink-0"
                      >
                        Thêm
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTION FOOTER */}
              <div className="bg-white border border-slate-200 rounded-xl px-5 py-3 flex items-center justify-end gap-2.5 shadow-sm">
                <button
                  type="button"
                  onClick={handleRequestClose}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader size={14} className="animate-spin" />
                      <span>Đang lưu hồ sơ...</span>
                    </>
                  ) : editingId ? (
                    'Cập nhật hồ sơ'
                  ) : (
                    'Lưu hồ sơ con'
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* DANH SÁCH CON - DẠNG THẺ 3 NGƯỜI / HÀNG GỌN GÀNG */
          <>
            {/* Thanh công cụ gọn nhẹ */}
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs text-slate-500 font-medium">
                Đang có <strong className="text-slate-800">{students.length}</strong> hồ sơ học sinh
              </div>
              <button
                type="button"
                onClick={() => openAddModal()}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus size={14} /> Thêm hồ sơ con
              </button>
            </div>

            {globalError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-medium text-rose-700 flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{globalError}</span>
              </div>
            )}

            {loading ? (
              <div className="text-center py-14 text-slate-400 text-xs flex flex-col items-center gap-2 bg-white rounded-xl border border-slate-200 shadow-sm">
                <Loader size={20} className="animate-spin text-indigo-600" />
                <span>Đang tải danh sách học sinh...</span>
              </div>
            ) : students.length === 0 ? (
              <div className="py-12 text-center bg-white border border-slate-200 rounded-xl shadow-sm space-y-3">
                <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
                  <Users size={24} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-800">Chưa có hồ sơ học sinh nào</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Thêm thông tin các con để dễ dàng theo dõi việc học và đăng ký tìm gia sư phù hợp.
                  </p>
                </div>
                <button
                  onClick={() => openAddModal()}
                  className="mt-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus size={14} /> Thêm hồ sơ con
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {students.map((s) => {
                  const classCount = s.classes?.length || 0;
                  const requestCount = s.tutorRequests?.length || 0;
                  const hasClasses = classCount > 0;
                  const hasRequests = requestCount > 0;
                  const age = calculateAge(s.dateOfBirth);
                  const fullNameClean = s.fullName.trim();
                  const initials = fullNameClean
                    .split(/\s+/)
                    .slice(-2)
                    .map((w: string) => w[0] || '')
                    .join('')
                    .toUpperCase();
                  const traitsList = getPersonalityList(s);
                  const academicText =
                    s.academicLevel === 'EXCELLENT'
                      ? 'Giỏi / Xuất sắc'
                      : s.academicLevel === 'GOOD'
                      ? 'Khá'
                      : s.academicLevel === 'WEAK'
                      ? 'Cần lấy lại gốc'
                      : 'Trung bình';

                  return (
                    <div
                      key={s.id}
                      className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl shadow-sm flex flex-col justify-between transition-colors overflow-hidden"
                    >
                      {/* Header thẻ: Dòng trên lớp + trạng thái, dòng dưới Tên đầy đủ không bị cắt */}
                      <div className="p-4 border-b border-slate-100 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-slate-500">
                            {s.grade || 'Chưa rõ lớp'} • {genderLabel(s.gender)}
                            {age !== null ? ` • ${age} tuổi` : ''}
                          </span>
                          <div className="shrink-0">
                            {hasClasses ? (
                              <button
                                type="button"
                                onClick={() => navigate(`/client/attendance?studentId=${s.id}`)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold transition-all cursor-pointer shadow-2xs hover:scale-102"
                                title="Bấm để xem lịch học & thông tin lớp học của con"
                              >
                                <BookOpen size={11} className="text-emerald-600" />
                                <span>Đang học {classCount} lớp</span>
                                <span className="text-[10px]">&rarr;</span>
                              </button>
                            ) : hasRequests ? (
                              <button
                                type="button"
                                onClick={() => navigate(`/client/requests?studentId=${s.id}`)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-semibold transition-all cursor-pointer shadow-2xs hover:scale-102"
                                title="Bấm để xem các yêu cầu tìm gia sư của con"
                              >
                                <Clock size={11} className="text-amber-600" />
                                <span>Đang tìm ({requestCount})</span>
                                <span className="text-[10px]">&rarr;</span>
                              </button>
                            ) : (
                              <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-[11px] font-medium">
                                Chưa có lớp
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center shrink-0">
                            {initials || 'HS'}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-slate-900 text-sm leading-snug" title={fullNameClean}>
                              {fullNameClean}
                            </h3>
                            {s.school && (
                              <p className="text-[11px] text-slate-500 truncate mt-0.5" title={s.school}>
                                {s.school}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Nội dung hồ sơ (chuẩn 01-QuanLyHoSoCon.md, không có Bộ sách) */}
                      <div className="p-4 space-y-2.5 text-xs flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-400">Học lực</span>
                          <span className="font-medium text-slate-800">{academicText}</span>
                        </div>

                        {s.subjectsNeeded && (
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-slate-400 shrink-0">Môn cần cải thiện</span>
                            <span className="font-medium text-slate-800 text-right">{s.subjectsNeeded}</span>
                          </div>
                        )}

                        {/* Mục hiển thị nhanh Lớp đang học hoặc Yêu cầu đang tìm */}
                        {hasClasses && (
                          <div className="pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="text-slate-400 font-medium">Lớp đang theo học:</span>
                              <button
                                type="button"
                                onClick={() => navigate(`/client/attendance?studentId=${s.id}`)}
                                className="text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                              >
                                Xem lịch học &rarr;
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {(s.classes || []).map((c: any) => (
                                <span
                                  key={c.id}
                                  onClick={() => navigate(`/client/attendance?studentId=${s.id}`)}
                                  className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[11px] font-medium cursor-pointer hover:bg-emerald-100"
                                >
                                  {c.tutorRequest?.subject || 'Lớp học'}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {hasRequests && (
                          <div className="pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-400 font-medium">Yêu cầu tìm gia sư:</span>
                              <button
                                type="button"
                                onClick={() => navigate(`/client/requests?studentId=${s.id}`)}
                                className="text-amber-700 hover:text-amber-800 font-semibold cursor-pointer"
                              >
                                Xem chi tiết ({requestCount}) &rarr;
                              </button>
                            </div>
                          </div>
                        )}

                        {s.targetGoal && (
                          <div className="pt-2 border-t border-slate-100">
                            <div className="text-[11px] text-slate-400 mb-0.5">Mục tiêu</div>
                            <p className="text-slate-600 line-clamp-2 leading-relaxed" title={s.targetGoal}>
                              {s.targetGoal}
                            </p>
                          </div>
                        )}

                        {traitsList.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {traitsList.slice(0, 3).map((tr: string, idx: number) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]"
                              >
                                {tr}
                              </span>
                            ))}
                            {traitsList.length > 3 && (
                              <span className="text-[11px] text-slate-400 px-1">+{traitsList.length - 3}</span>
                            )}
                          </div>
                        )}

                        {s.notes && (
                          <div className="pt-1 text-[11px] text-slate-500 line-clamp-2" title={s.notes}>
                            <span className="font-medium text-slate-600">Lưu ý:</span> {s.notes}
                          </div>
                        )}
                      </div>

                      {/* Footer thao tác */}
                      <div className="px-4 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(s)}
                            className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-indigo-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <Pencil size={12} />
                            <span>Sửa</span>
                          </button>

                          {hasClasses && (
                            <button
                              type="button"
                              onClick={() => navigate(`/client/attendance?studentId=${s.id}`)}
                              className="px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                              title="Xem thời khóa biểu & lớp học"
                            >
                              <Calendar size={12} />
                              <span>Lịch học</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              if (hasClasses) {
                                toast.error('Không thể xóa hồ sơ khi con đang có lớp học hoạt động');
                                return;
                              }
                              setDeleteConfirm({ id: s.id, name: s.fullName });
                            }}
                            disabled={deletingId === s.id}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              hasClasses
                                ? 'text-slate-300 border-slate-100 cursor-not-allowed'
                                : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 bg-white border-slate-200 hover:border-rose-200 cursor-pointer'
                            }`}
                            title={hasClasses ? 'Con đang có lớp học hoạt động, không thể xóa' : 'Xóa hồ sơ'}
                          >
                            {deletingId === s.id ? (
                              <Loader size={13} className="animate-spin text-rose-500" />
                            ) : (
                              <Trash2 size={13} />
                            )}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate(`/client/request-tutor?studentId=${s.id}`)}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          Tìm gia sư
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* POPUP 1: XÁC NHẬN THOÁT KHI CHƯA LƯU */}
        {showUnsavedExitModal && (
          <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl border border-slate-100 space-y-4">
              <div className="w-11 h-11 rounded-full bg-amber-50 text-amber-600 mx-auto flex items-center justify-center border border-amber-100">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-800">Bạn có chắc muốn thoát?</h4>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Thông tin bạn vừa nhập chưa được lưu. Nếu thoát ngay, các thay đổi sẽ bị mất.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUnsavedExitModal(false)}
                  className="py-2 px-3 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors cursor-pointer"
                >
                  Tiếp tục chỉnh sửa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowUnsavedExitModal(false);
                    setModalOpen(false);
                    setEditingId(null);
                    navigate('/client/children');
                  }}
                  className="py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer shadow-sm"
                >
                  Thoát không lưu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* POPUP 2: XÁC NHẬN LƯU HỒ SƠ THÀNH CÔNG & ĐĂNG KÝ GIA SƯ */}
        {showSuccessModal && createdStudentInfo && (
          <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl border border-slate-100 space-y-4">
              <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center border border-emerald-100">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-800">Thêm hồ sơ thành công</h4>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Hồ sơ của bé <strong className="text-indigo-600">{createdStudentInfo.fullName}</strong> đã được lưu.
                  Bạn có muốn đăng ký tìm gia sư cho con ngay bây giờ không?
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSuccessModal(false);
                    setCreatedStudentInfo(null);
                  }}
                  className="py-2 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium transition-colors cursor-pointer"
                >
                  Để sau
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = createdStudentInfo.id;
                    setShowSuccessModal(false);
                    setCreatedStudentInfo(null);
                    navigate(`/client/request-tutor?studentId=${id}`);
                  }}
                  className="py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer shadow-sm"
                >
                  Đăng ký gia sư
                </button>
              </div>
            </div>
          </div>
        )}
        <ConfirmModal
          isOpen={Boolean(deleteConfirm)}
          title="Xóa hồ sơ học sinh"
          message={`Bạn có chắc chắn muốn xóa hồ sơ của bé "${deleteConfirm?.name || ''}"? Hồ sơ đã xóa sẽ không thể chọn khi tạo yêu cầu tìm gia sư mới.`}
          confirmText="Xóa hồ sơ"
          cancelText="Giữ lại"
          isDestructive
          onConfirm={() => {
            if (deleteConfirm) executeDelete(deleteConfirm.id, deleteConfirm.name);
          }}
          onCancel={() => setDeleteConfirm(null)}
        />
      </div>
    </PageTemplate>
  );
}
