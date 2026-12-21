import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  User,
  ShieldCheck,
  Award,
  Edit3,
  Calendar,
  Clock,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Eye,
  EyeOff,
  Send,
  FileText,
  Check,
  X,
  Sparkles,
  CreditCard,
  GraduationCap,
  MapPin,
  Star,
  Briefcase,
  Camera,
  BookOpen,
} from 'lucide-react';
import api from '../../services/api';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/date';
import DateInput from '../../components/DateInput';
import SecureImage from '../../components/SecureImage';
import TutorKarmaCard from './TutorKarmaCard';
import ConfirmModal from '../../components/ConfirmModal';

interface ExtraDoc {
  title: string;
  url: string;
}

interface PublicProfile {
  avatarUrl?: string;
  university?: string;
  major?: string;
  graduationYear?: string;
  experienceYears?: number | string;
  achievements?: string;
  bio?: string;
  teachingModes?: string[];
  province?: string;
  teachingAreas?: string[];
  minRatePerSession?: number | string;
}

const DAY_OPTIONS = [
  { value: 2, label: 'Thứ 2' },
  { value: 3, label: 'Thứ 3' },
  { value: 4, label: 'Thứ 4' },
  { value: 5, label: 'Thứ 5' },
  { value: 6, label: 'Thứ 6' },
  { value: 7, label: 'Thứ 7' },
  { value: 8, label: 'Chủ Nhật' },
];

const SUBJECT_LIST = [
  'Toán',
  'Vật lý',
  'Hóa học',
  'Sinh học',
  'Ngữ văn',
  'Tiếng Anh',
  'Lịch sử',
  'Địa lý',
  'Tin học',
  'Tiểu học toàn diện',
];

const GRADE_LIST = [
  'Lớp 1',
  'Lớp 2',
  'Lớp 3',
  'Lớp 4',
  'Lớp 5',
  'Lớp 6',
  'Lớp 7',
  'Lớp 8',
  'Lớp 9',
  'Lớp 10',
  'Lớp 11',
  'Lớp 12',
  'Luyện thi ĐH',
];

const SUGGESTED_DISTRICTS = [
  'Quận 1',
  'Quận 3',
  'Quận 5',
  'Quận 7',
  'Quận 10',
  'Bình Thạnh',
  'Phú Nhuận',
  'Tân Bình',
  'Gò Vấp',
  'TP. Thủ Đức',
  'Cầu Giấy',
  'Đống Đa',
  'Thanh Xuân',
  'Hai Bà Trưng',
];

async function compressImageToBase64(file: File, maxDim = 1200, quality = 0.82): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chỉ chọn tệp hình ảnh (JPG, PNG, WEBP)');
  }
  if (file.size > 6 * 1024 * 1024) {
    throw new Error('Dung lượng ảnh tối đa là 6MB');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function TutorProfile() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get('tab');
  const [profile, setProfile] = useState<any>(null);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTabState] = useState<'cv' | 'kyc' | 'teaching'>(() =>
    queryTab === 'kyc' || queryTab === 'teaching' ? queryTab : 'cv',
  );

  const setActiveTab = (tab: 'cv' | 'kyc' | 'teaching') => {
    setActiveTabState(tab);
    const next = new URLSearchParams(searchParams);
    if (tab !== 'cv') next.set('tab', tab);
    else next.delete('tab');
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    setActiveTabState(queryTab === 'kyc' || queryTab === 'teaching' ? queryTab : 'cv');
  }, [queryTab]);

  // Form lý lịch định danh (Nhóm nhạy cảm)
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [showFullIdentity, setShowFullIdentity] = useState(false);
  const [schedulesDirty, setSchedulesDirty] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{
    type: 'SUBJECT' | 'BANK';
    id: string;
    label: string;
  } | null>(null);
  const [profForm, setProfForm] = useState({
    fullName: '',
    email: '',
    gender: 'Nam',
    dateOfBirth: '2000-01-01',
    identityNumber: '',
    occupation: '',
    qualification: '',
    tutorType: 'STUDENT' as 'STUDENT' | 'TEACHER',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Form Hồ sơ Năng lực công khai (publicProfile)
  const [pubForm, setPubForm] = useState<PublicProfile>({
    avatarUrl: '',
    university: '',
    major: '',
    graduationYear: '',
    experienceYears: 1,
    achievements: '',
    bio: '',
    teachingModes: ['OFFLINE'],
    province: 'TP. Hồ Chí Minh',
    teachingAreas: [],
    minRatePerSession: '',
  });
  const [areaInput, setAreaInput] = useState('');
  const [savingPub, setSavingPub] = useState(false);

  // Giấy tờ KYC
  const [kycDocs, setKycDocs] = useState<{
    idFront: string;
    idBack: string;
    selfieWithId: string;
    degree: string;
    extraDocs: ExtraDoc[];
  }>({
    idFront: '',
    idBack: '',
    selfieWithId: '',
    degree: '',
    extraDocs: [],
  });
  const [extraDocTitle, setExtraDocTitle] = useState('');
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  // Môn dạy
  const [newSubject, setNewSubject] = useState({ subject: 'Toán', grade: 'Lớp 10' });
  const [addingSubject, setAddingSubject] = useState(false);

  // Lịch rảnh
  const [newSched, setNewSched] = useState({ dayOfWeek: 2, slotStart: '18:00', slotEnd: '20:00' });
  const [savingSchedules, setSavingSchedules] = useState(false);

  // Ngân hàng
  const [newBank, setNewBank] = useState({
    bankName: 'Vietcombank',
    accountNumber: '',
    accountHolder: '',
  });
  const [addingBank, setAddingBank] = useState(false);

  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);
  const [previewCvOpen, setPreviewCvOpen] = useState(false);
  const [submittingApproval, setSubmittingApproval] = useState(false);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const [profRes, schedRes, bankRes] = await Promise.all([
        api.get('/api/v1/crm/tutor/profile'),
        api.get('/api/v1/crm/tutor/schedules'),
        api.get('/api/v1/crm/tutor/bank-accounts').catch(() => ({ data: [] })),
      ]);

      const pData = profRes.data;
      setProfile(pData);
      setSubjects(pData?.tutorSubjects || []);
      setSchedules(schedRes.data || []);
      setBankAccounts(bankRes.data || []);

      setProfForm({
        fullName: pData?.fullName || '',
        email: pData?.user?.email || '',
        gender: pData?.gender === 'Chưa rõ' ? 'Nam' : pData?.gender || 'Nam',
        dateOfBirth: pData?.dateOfBirth ? new Date(pData.dateOfBirth).toISOString().split('T')[0] : '2000-01-01',
        identityNumber: pData?.identityNumber === 'Chưa cập nhật' ? '' : pData?.identityNumber || '',
        occupation: pData?.occupation === 'Chưa cập nhật' ? '' : pData?.occupation || '',
        qualification: pData?.qualification === 'Chưa cập nhật' ? '' : pData?.qualification || '',
        tutorType: pData?.tutorType === 'TEACHER' ? 'TEACHER' : 'STUDENT',
      });

      const pub = pData?.publicProfile || {};
      setPubForm({
        avatarUrl: pub.avatarUrl || '',
        university: pub.university || '',
        major: pub.major || '',
        graduationYear: pub.graduationYear || '',
        experienceYears: pub.experienceYears ?? 1,
        achievements: pub.achievements || '',
        bio: pub.bio || '',
        teachingModes: Array.isArray(pub.teachingModes) && pub.teachingModes.length > 0 ? pub.teachingModes : ['OFFLINE'],
        province: pub.province || 'TP. Hồ Chí Minh',
        teachingAreas: Array.isArray(pub.teachingAreas) ? pub.teachingAreas : [],
        minRatePerSession: pub.minRatePerSession ?? '',
      });

      if (pData?.fullName && !newBank.accountHolder) {
        setNewBank((prev) => ({ ...prev, accountHolder: pData.fullName.toUpperCase() }));
      }

      const certs = pData?.certificatesJson || {};
      setKycDocs({
        idFront: certs.idFront || '',
        idBack: certs.idBack || '',
        selfieWithId: certs.selfieWithId || '',
        degree: certs.degree || '',
        extraDocs: Array.isArray(certs.extraDocs) ? certs.extraDocs : [],
      });
    } catch (err) {
      console.error('Không thể tải thông tin hồ sơ gia sư', err);
      toast.error('Lỗi khi tải thông tin hồ sơ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  // Tính mức độ hoàn thiện hồ sơ (5 tiêu chí)
  const checklist = useMemo(() => {
    const validId = /^(\d{9}|\d{12})$/.test((profile?.identityNumber || '').trim());
    const validIdentity =
      Boolean(profile?.fullName && profile.fullName !== 'Gia sư chưa đặt tên') &&
      validId &&
      Boolean(profile?.qualification && profile.qualification !== 'Chưa cập nhật') &&
      Boolean(profile?.occupation && profile.occupation !== 'Chưa cập nhật');

    const pub = profile?.publicProfile || {};
    const validCv = Boolean(pub.university && pub.bio && (pub.teachingAreas?.length > 0 || pub.teachingModes?.includes('ONLINE')));

    const certs = profile?.certificatesJson || {};
    const validKyc =
      Boolean(certs.idFront && certs.idBack && certs.selfieWithId) &&
      (Boolean(certs.degree) || (Array.isArray(certs.extraDocs) && certs.extraDocs.length > 0));

    const validTeaching = subjects.length > 0 && schedules.length > 0;
    const validBank = bankAccounts.length > 0;

    const items = [
      { key: 'identity', label: 'Lý lịch & CCCD', done: validIdentity, tab: 'cv' as const },
      { key: 'cv', label: 'CV Năng lực & Khu vực', done: validCv, tab: 'cv' as const },
      { key: 'kyc', label: 'Bộ 4 ảnh KYC', done: validKyc, tab: 'kyc' as const },
      { key: 'teaching', label: 'Môn dạy & Lịch rảnh', done: validTeaching, tab: 'teaching' as const },
      { key: 'bank', label: 'Tài khoản hoàn cọc', done: validBank, tab: 'teaching' as const },
    ];
    const score = Math.round((items.filter((i) => i.done).length / items.length) * 100);
    return { items, score, validIdentity, validKyc };
  }, [profile, subjects, schedules, bankAccounts]);

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedId = profForm.identityNumber.replace(/\s+/g, '').trim();
    if (!/^(\d{9}|\d{12})$/.test(cleanedId)) {
      toast.error('Số CCCD/CMND phải gồm đúng 9 hoặc 12 chữ số');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.post('/api/v1/crm/tutor/profile', {
        ...profForm,
        identityNumber: cleanedId,
      });
      if (res.data?.requiresReApproval) {
        toast(res.data.message, { icon: '⏳', duration: 5000 });
      } else {
        toast.success(res.data?.message || 'Đã lưu thông tin lý lịch thành công!');
      }
      setEditingIdentity(false);
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật lý lịch thất bại');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePublicProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubForm.university?.trim()) {
      toast.error('Vui lòng nhập Trường ĐH/CĐ hoặc Nơi công tác');
      return;
    }
    if (!pubForm.teachingModes || pubForm.teachingModes.length === 0) {
      toast.error('Vui lòng chọn ít nhất 1 hình thức giảng dạy (Offline hoặc Online)');
      return;
    }
    setSavingPub(true);
    try {
      await api.post('/api/v1/crm/tutor/profile', {
        publicProfile: {
          ...pubForm,
          experienceYears: Number(pubForm.experienceYears || 0),
          minRatePerSession: pubForm.minRatePerSession ? Number(pubForm.minRatePerSession) : undefined,
        },
      });
      toast.success('Đã cập nhật Hồ sơ Năng lực (CV) thành công!');
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lưu hồ sơ năng lực thất bại');
    } finally {
      setSavingPub(false);
    }
  };

  const handleAvatarUpload = async (file: File) => {
    setUploadingKey('avatar');
    try {
      const base64 = await compressImageToBase64(file, 600, 0.85);
      const nextPub = { ...pubForm, avatarUrl: base64 };
      setPubForm(nextPub);
      await api.post('/api/v1/crm/tutor/profile', { publicProfile: nextPub });
      toast.success('Đã cập nhật ảnh đại diện!');
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err?.message || 'Tải ảnh đại diện thất bại');
    } finally {
      setUploadingKey(null);
    }
  };

  const uploadKycFileToServer = async (file: File): Promise<string> => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Error('Chỉ chấp nhận file ảnh JPG, PNG hoặc WEBP');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Dung lượng ảnh tối đa là 5MB');
    }
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/api/v1/uploads/kyc', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.url;
  };

  const handleUploadKycImage = async (key: 'idFront' | 'idBack' | 'selfieWithId' | 'degree', file: File) => {
    setUploadingKey(key);
    try {
      const uploadedUrl = await uploadKycFileToServer(file);
      const updatedDocs = { ...kycDocs, [key]: uploadedUrl };
      setKycDocs(updatedDocs);
      const res = await api.post('/api/v1/crm/tutor/profile', {
        certificatesJson: updatedDocs,
      });
      if (res.data?.requiresReApproval) {
        toast(res.data.message, { icon: '⏳', duration: 5000 });
      } else {
        toast.success('Đã tải lên ảnh minh chứng KYC thành công!');
      }
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Tải ảnh giấy tờ thất bại');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleAddExtraDoc = async (file: File) => {
    const title = extraDocTitle.trim() || `Chứng chỉ #${kycDocs.extraDocs.length + 1}`;
    setUploadingKey('extraDoc');
    try {
      const uploadedUrl = await uploadKycFileToServer(file);
      const updatedDocs = {
        ...kycDocs,
        extraDocs: [...kycDocs.extraDocs, { title, url: uploadedUrl }],
      };
      setKycDocs(updatedDocs);
      setExtraDocTitle('');
      const res = await api.post('/api/v1/crm/tutor/profile', {
        certificatesJson: updatedDocs,
      });
      if (res.data?.requiresReApproval) {
        toast(res.data.message, { icon: '⏳', duration: 5000 });
      } else {
        toast.success(`Đã thêm chứng chỉ "${title}"`);
      }
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Thêm chứng chỉ thất bại');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleRemoveExtraDoc = async (idx: number) => {
    const updatedDocs = {
      ...kycDocs,
      extraDocs: kycDocs.extraDocs.filter((_, i) => i !== idx),
    };
    setKycDocs(updatedDocs);
    try {
      await api.post('/api/v1/crm/tutor/profile', { certificatesJson: updatedDocs });
      toast.success('Đã xóa chứng chỉ');
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xóa chứng chỉ thất bại');
    }
  };

  const toggleTeachingMode = (mode: string) => {
    setPubForm((prev) => {
      const current = prev.teachingModes || [];
      const exists = current.includes(mode);
      const next = exists ? current.filter((m) => m !== mode) : [...current, mode];
      return { ...prev, teachingModes: next };
    });
  };

  const addTeachingArea = (areaName: string) => {
    const clean = areaName.trim();
    if (!clean) return;
    setPubForm((prev) => {
      const existing = prev.teachingAreas || [];
      if (existing.includes(clean)) return prev;
      return { ...prev, teachingAreas: [...existing, clean] };
    });
    setAreaInput('');
  };

  const removeTeachingArea = (areaName: string) => {
    setPubForm((prev) => ({
      ...prev,
      teachingAreas: (prev.teachingAreas || []).filter((a) => a !== areaName),
    }));
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingSubject(true);
    try {
      await api.post('/api/v1/crm/tutor/subjects', newSubject);
      toast.success(`Đã thêm môn: ${newSubject.subject} - ${newSubject.grade}`);
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thêm môn dạy thất bại');
    } finally {
      setAddingSubject(false);
    }
  };

  const handleDeleteSubject = (subjectId: string, name: string) => {
    setConfirmDelete({ type: 'SUBJECT', id: subjectId, label: name });
  };

  const executeConfirmDelete = async () => {
    if (!confirmDelete) return;
    if (confirmDelete.type === 'SUBJECT') {
      try {
        await api.delete(`/api/v1/crm/tutor/subjects/${confirmDelete.id}`);
        toast.success(`Đã xóa môn ${confirmDelete.label}`);
        await fetchProfileData();
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Xóa môn dạy thất bại');
      }
    } else {
      try {
        await api.delete(`/api/v1/crm/tutor/bank-accounts/${confirmDelete.id}`);
        toast.success('Đã xóa tài khoản ngân hàng');
        await fetchProfileData();
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Xóa tài khoản thất bại');
      }
    }
  };

  const handleAddSchedSlot = () => {
    if (newSched.slotEnd <= newSched.slotStart) {
      toast.error('Giờ kết thúc phải sau giờ bắt đầu');
      return;
    }
    const exists = schedules.some(
      (s) =>
        s.dayOfWeek === Number(newSched.dayOfWeek) &&
        s.slotStart === newSched.slotStart &&
        s.slotEnd === newSched.slotEnd,
    );
    if (exists) {
      toast.error('Khung giờ này đã tồn tại trong lịch!');
      return;
    }
    setSchedules((prev) =>
      [
        ...prev,
        {
          dayOfWeek: Number(newSched.dayOfWeek),
          slotStart: newSched.slotStart,
          slotEnd: newSched.slotEnd,
        },
      ].sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.slotStart.localeCompare(b.slotStart)),
    );
    setSchedulesDirty(true);
  };

  const handleRemoveSchedSlot = (index: number) => {
    setSchedules((prev) => prev.filter((_, i) => i !== index));
    setSchedulesDirty(true);
  };

  const handleSaveSchedules = async () => {
    setSavingSchedules(true);
    try {
      const res = await api.post('/api/v1/crm/tutor/schedules', { schedules });
      setSchedules(res.data);
      setSchedulesDirty(false);
      toast.success('Đã lưu cấu hình lịch rảnh giảng dạy thành công!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lưu lịch rảnh thất bại');
    } finally {
      setSavingSchedules(false);
    }
  };

  const handleAddBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBank.accountNumber.trim()) {
      toast.error('Vui lòng nhập số tài khoản ngân hàng');
      return;
    }
    setAddingBank(true);
    try {
      await api.post('/api/v1/crm/tutor/bank-accounts', {
        bankName: newBank.bankName,
        accountNumber: newBank.accountNumber.trim(),
        accountHolder: newBank.accountHolder.trim() || profile?.fullName?.toUpperCase() || 'CHỦ TÀI KHOẢN',
      });
      toast.success('Đã thêm tài khoản ngân hàng nhận hoàn cọc thành công!');
      setNewBank((prev) => ({ ...prev, accountNumber: '' }));
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thêm tài khoản ngân hàng thất bại');
    } finally {
      setAddingBank(false);
    }
  };

  const handleDeleteBank = (id: string, bankInfo: string) => {
    setConfirmDelete({ type: 'BANK', id, label: bankInfo });
  };

  const handleRequestApproval = async () => {
    if (!checklist.validIdentity) {
      toast.error('Vui lòng hoàn tất Họ tên, Số CCCD (9/12 số), Học vị & Nghề nghiệp ở tab Lý lịch');
      setActiveTab('cv');
      setEditingIdentity(true);
      return;
    }
    if (!kycDocs.idFront || !kycDocs.idBack || !kycDocs.selfieWithId) {
      toast.error('Vui lòng tải lên đủ CCCD mặt trước, mặt sau và ảnh Selfie cầm CCCD');
      setActiveTab('kyc');
      return;
    }
    if (!kycDocs.degree && kycDocs.extraDocs.length === 0) {
      toast.error('Vui lòng tải lên ít nhất 1 ảnh Thẻ sinh viên, Bằng tốt nghiệp hoặc Chứng chỉ');
      setActiveTab('kyc');
      return;
    }
    if (subjects.length === 0) {
      toast.error('Vui lòng đăng ký ít nhất 1 môn dạy trước khi gửi thẩm định');
      setActiveTab('teaching');
      return;
    }
    setSubmittingApproval(true);
    try {
      await api.post('/api/v1/crm/tutor/request-approval');
      toast.success('Đã gửi yêu cầu thẩm định hồ sơ KYC đến Ban quản trị trung tâm!');
      await fetchProfileData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi yêu cầu duyệt thất bại');
    } finally {
      setSubmittingApproval(false);
    }
  };

  const getDayName = (day: number) => (day === 8 ? 'Chủ Nhật' : `Thứ ${day}`);

  const isApproved = profile?.approvalStatus === 'APPROVED';
  const isPending = profile?.approvalStatus === 'PENDING_REVIEW';
  const kycCount = [kycDocs.idFront, kycDocs.idBack, kycDocs.selfieWithId, kycDocs.degree].filter(Boolean).length;

  return (
    <PageTemplate
      title="Hồ sơ Năng lực & Xác thực KYC"
      subtitle="Hoàn thiện CV giảng dạy, minh chứng định danh KYC và lịch rảnh để tăng tỷ lệ được phụ huynh & trung tâm chọn lớp"
      badge="Hồ sơ & KYC"
    >
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-400">
          Đang tải dữ liệu hồ sơ gia sư...
        </div>
      ) : (
        <div className="space-y-6 text-left font-sans text-slate-700">
          {/* HERO PROFILE SUMMARY & COMPLETION CHECKLIST */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div
              className={`p-6 border-b ${
                isApproved
                  ? 'bg-gradient-to-r from-emerald-50/90 via-teal-50/40 to-white border-emerald-100'
                  : isPending
                    ? 'bg-gradient-to-r from-amber-50/90 via-orange-50/40 to-white border-amber-100'
                    : 'bg-gradient-to-r from-indigo-50/80 via-slate-50 to-white border-slate-100'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex items-start sm:items-center gap-4">
                  {/* Avatar với nút đổi ảnh */}
                  <div className="relative shrink-0 group">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-2xl shadow-sm border-2 border-white">
                      {pubForm.avatarUrl ? (
                        <img src={pubForm.avatarUrl} alt={profile?.fullName} className="w-full h-full object-cover" />
                      ) : (
                        profile?.fullName?.charAt(0)?.toUpperCase() || 'G'
                      )}
                    </div>
                    <label
                      title="Đổi ảnh chân dung đại diện"
                      className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:border-indigo-300 cursor-pointer transition-colors"
                    >
                      <Camera size={14} />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleAvatarUpload(e.target.files[0])}
                      />
                    </label>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-extrabold text-slate-900">{profile?.fullName || 'Gia sư'}</h2>
                      <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-indigo-100 text-indigo-700">
                        {profile?.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                          isApproved
                            ? 'bg-emerald-100 text-emerald-800'
                            : isPending
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isApproved ? <ShieldCheck size={12} /> : isPending ? <Clock size={12} /> : <AlertTriangle size={12} />}
                        {isApproved ? 'ĐÃ XÁC THỰC KYC' : isPending ? 'CHỜ ADMIN DUYỆT' : profile?.approvalStatus || 'CẦN BỔ SUNG'}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="inline-flex items-center gap-1">
                        <GraduationCap size={14} className="text-indigo-500" />
                        {pubForm.university || profile?.qualification || 'Chưa cập nhật trường / học vị'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                        <Star size={13} fill="#d97706" />
                        {Number(profile?.ratingAvg || 5).toFixed(1)} sao
                      </span>
                      <span className="inline-flex items-center gap-1 text-indigo-600 font-semibold">
                        <Sparkles size={13} />
                        {profile?.karmaScore ?? 100} điểm uy tín
                      </span>
                    </div>

                    {profile?.approvalNotes && (
                      <div className="mt-1.5 px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-medium inline-block">
                        📌 Admin nhắn: {profile.approvalNotes}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      const nextAvail = (profile?.publicProfile as any)?.isAcceptingClasses === false;
                      try {
                        await api.post('/api/v1/crm/tutor/profile', {
                          publicProfile: { ...(profile?.publicProfile || {}), isAcceptingClasses: nextAvail },
                        });
                        toast.success(nextAvail ? 'Đã bật trạng thái Sẵn sàng nhận lớp!' : 'Đã chuyển sang Tạm ngưng nhận lớp!');
                        await fetchProfileData();
                      } catch {
                        toast.error('Không thể cập nhật trạng thái nhận lớp');
                      }
                    }}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      (profile?.publicProfile as any)?.isAcceptingClasses === false
                        ? 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {(profile?.publicProfile as any)?.isAcceptingClasses === false ? '⏸ Tạm ngưng nhận lớp' : '🟢 Sẵn sàng nhận lớp'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreviewCvOpen(true)}
                    className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer transition-colors flex items-center gap-1.5"
                  >
                    <Eye size={14} />
                    Xem trước CV
                  </button>

                  {!isApproved && (
                    <button
                      type="button"
                      onClick={handleRequestApproval}
                      disabled={submittingApproval}
                      className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      <Send size={14} />
                      {submittingApproval ? 'Đang gửi...' : 'Gửi duyệt KYC'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Thanh tiến độ & 5 bước hoàn thiện hồ sơ (tự thu gọn khi đã duyệt & đạt 100%) */}
            {isApproved && checklist.score === 100 ? (
              <div className="px-6 py-3 bg-emerald-50/60 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-emerald-800">
                  <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                  <span>Hồ sơ đã hoàn thiện 100% và được xác thực đầy đủ (5/5 mục).</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[11px] shrink-0">
                  100%
                </span>
              </div>
            ) : (
              <div className="p-5 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">Mức độ hoàn thiện hồ sơ chuẩn Gia sư</span>
                  <span className="font-extrabold text-indigo-600">{checklist.score}%</span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-500"
                    style={{ width: `${checklist.score}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                  {checklist.items.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveTab(item.tab)}
                      className={`px-3 py-2 rounded-xl border text-left text-[11px] font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                        item.done
                          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                      }`}
                    >
                      {item.done ? (
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 shrink-0" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* TABS PHÂN KHU RÕ RÀNG */}
          <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs w-fit">
            <button
              type="button"
              onClick={() => setActiveTab('cv')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'cv' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <User size={14} />
              Lý lịch & Hồ sơ Năng lực (CV)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('kyc')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'kyc' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck size={14} />
              Giấy tờ KYC & Bằng cấp ({kycCount}/4)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('teaching')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'teaching' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <BookOpen size={14} />
              Môn dạy, Lịch rảnh & Ngân hàng ({subjects.length} môn)
            </button>
          </div>

          {/* TAB 1: LÝ LỊCH ĐỊNH DANH & HỒ SƠ NĂNG LỰC (CV) */}
          {activeTab === 'cv' && (
            <div className="space-y-6">
              {/* USP 2: ĐIỂM TÍN NHIỆM KARMA (thu gọn 1 dòng, bấm xem lịch sử) */}
              <TutorKarmaCard />

              {/* KHỐI 1A: THÔNG TIN ĐỊNH DANH */}
              <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <User size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-slate-800">Thông tin Định danh & Học vị</h3>
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-700">
                          Sửa Tên / CCCD / Học vị / Phân loại sẽ cần Admin duyệt lại
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Thông tin pháp lý đối chiếu với CCCD để đảm bảo an toàn cho phụ huynh và học sinh
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingIdentity(!editingIdentity)}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <Edit3 size={14} />
                    <span>{editingIdentity ? 'Đóng chỉnh sửa' : 'Chỉnh sửa định danh'}</span>
                  </button>
                </div>

                {!editingIdentity ? (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                    <div className="p-4 bg-slate-50/80 border border-slate-200/60 rounded-xl space-y-1">
                      <span className="text-slate-400 font-semibold text-[11px] uppercase">Họ và tên</span>
                      <div className="font-bold text-slate-800 text-sm">{profile?.fullName || 'Chưa cập nhật'}</div>
                      <div className="text-slate-500 text-[11px] pt-0.5">Giới tính: {profile?.gender || 'Chưa rõ'}</div>
                    </div>

                    <div className="p-4 bg-slate-50/80 border border-slate-200/60 rounded-xl space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400 font-semibold text-[11px] uppercase">Số CCCD / CMND</span>
                        {profile?.identityNumber && profile.identityNumber !== 'Chưa cập nhật' && (
                          <button
                            type="button"
                            onClick={() => setShowFullIdentity((v) => !v)}
                            className="text-slate-400 hover:text-indigo-600 cursor-pointer transition-colors"
                            title={showFullIdentity ? 'Ẩn số CCCD' : 'Hiện đầy đủ số CCCD'}
                          >
                            {showFullIdentity ? <EyeOff size={13} /> : <Eye size={13} />}
                          </button>
                        )}
                      </div>
                      <div className="font-bold text-slate-800 font-mono text-sm">
                        {profile?.identityNumber && profile.identityNumber !== 'Chưa cập nhật'
                          ? showFullIdentity
                            ? profile.identityNumber
                            : `${'*'.repeat(Math.max(0, String(profile.identityNumber).length - 4))}${String(profile.identityNumber).slice(-4)}`
                          : 'Chưa cập nhật'}
                      </div>
                      <div className="text-slate-500 text-[11px] pt-0.5">
                        Ngày sinh: {profile?.dateOfBirth ? formatDate(profile.dateOfBirth) : 'Chưa rõ'}
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50/80 border border-slate-200/60 rounded-xl space-y-1">
                      <span className="text-slate-400 font-semibold text-[11px] uppercase">Phân loại Gia sư</span>
                      <div className="font-bold text-indigo-700 text-sm">
                        {profile?.tutorType === 'TEACHER' ? 'Giáo viên đứng lớp / Tự do' : 'Sinh viên / Cử nhân'}
                      </div>
                      <div className="text-slate-500 text-[11px] pt-0.5">{profile?.occupation || 'Chưa cập nhật nghề nghiệp'}</div>
                    </div>

                    <div className="p-4 bg-slate-50/80 border border-slate-200/60 rounded-xl space-y-1">
                      <span className="text-slate-400 font-semibold text-[11px] uppercase">Học vị / Trình độ</span>
                      <div className="font-bold text-slate-800 text-sm">{profile?.qualification || 'Chưa cập nhật'}</div>
                      <div className="text-slate-500 text-[11px] pt-0.5">Email: {profile?.user?.email || '—'}</div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveIdentity} className="space-y-4 pt-1">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Họ và Tên (theo CCCD) *</label>
                        <input
                          type="text"
                          required
                          value={profForm.fullName}
                          onChange={(e) => setProfForm((prev) => ({ ...prev, fullName: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Số CCCD / CMND (9 hoặc 12 số) *</label>
                        <input
                          type="text"
                          required
                          placeholder="079200012345"
                          value={profForm.identityNumber}
                          onChange={(e) => setProfForm((prev) => ({ ...prev, identityNumber: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Phân loại gia sư *</label>
                        <select
                          value={profForm.tutorType}
                          onChange={(e) =>
                            setProfForm((prev) => ({ ...prev, tutorType: e.target.value as 'STUDENT' | 'TEACHER' }))
                          }
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                        >
                          <option value="STUDENT">Sinh viên / Cử nhân mới tốt nghiệp</option>
                          <option value="TEACHER">Giáo viên / Giảng viên</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Giới tính</label>
                        <select
                          value={profForm.gender}
                          onChange={(e) => setProfForm((prev) => ({ ...prev, gender: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                        >
                          <option value="Nam">Nam</option>
                          <option value="Nữ">Nữ</option>
                          <option value="Khác">Khác</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày sinh (≥ 18 tuổi) *</label>
                        <DateInput
                          required
                          value={profForm.dateOfBirth}
                          onChange={(iso) => setProfForm((prev) => ({ ...prev, dateOfBirth: iso }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Học vị / Trình độ *</label>
                        <input
                          type="text"
                          required
                          placeholder="VD: Cử nhân Sư phạm Toán, SV năm 3..."
                          value={profForm.qualification}
                          onChange={(e) => setProfForm((prev) => ({ ...prev, qualification: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Nghề nghiệp hiện tại *</label>
                        <input
                          type="text"
                          required
                          placeholder="VD: Sinh viên ĐH Bách Khoa, Giáo viên THPT..."
                          value={profForm.occupation}
                          onChange={(e) => setProfForm((prev) => ({ ...prev, occupation: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Email liên hệ</label>
                        <input
                          type="email"
                          placeholder="VD: giasu@gmail.com"
                          value={profForm.email}
                          onChange={(e) => setProfForm((prev) => ({ ...prev, email: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingIdentity(false)}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                      >
                        {savingProfile ? 'Đang lưu...' : 'Lưu Thông Tin Định Danh'}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* KHỐI 1B: HỒ SƠ NĂNG LỰC CHUYÊN MÔN (CV CÔNG KHAI) */}
              <form onSubmit={handleSavePublicProfile} className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <Briefcase size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-slate-800">Hồ sơ Năng lực Giảng dạy (CV gửi Phụ huynh)</h3>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                          Cập nhật tức thì (Không mất trạng thái đã duyệt)
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Phụ huynh sẽ xem trực tiếp các thông tin này trước khi quyết định đồng ý nhận bạn dạy thử
                      </p>
                    </div>
                  </div>
                </div>

                {/* Học vấn & Kinh nghiệm */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Trường Đại học / Nơi công tác *</label>
                    <input
                      type="text"
                      required
                      placeholder="VD: ĐH Sư phạm TP.HCM / THPT Chuyên Lê Hồng Phong"
                      value={pubForm.university || ''}
                      onChange={(e) => setPubForm((prev) => ({ ...prev, university: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Chuyên ngành</label>
                    <input
                      type="text"
                      placeholder="VD: Sư phạm Toán, Ngôn ngữ Anh"
                      value={pubForm.major || ''}
                      onChange={(e) => setPubForm((prev) => ({ ...prev, major: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">Năm TN / Khóa</label>
                      <input
                        type="text"
                        placeholder="2024 / K65"
                        value={pubForm.graduationYear || ''}
                        onChange={(e) => setPubForm((prev) => ({ ...prev, graduationYear: e.target.value }))}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">Số năm KN</label>
                      <input
                        type="number"
                        min={0}
                        max={40}
                        value={pubForm.experienceYears ?? 1}
                        onChange={(e) => setPubForm((prev) => ({ ...prev, experienceYears: e.target.value }))}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Hình thức dạy, Thành phố, Học phí kỳ vọng */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Hình thức có thể dạy *</label>
                    <div className="flex gap-2">
                      {[
                        { code: 'OFFLINE', label: 'Tại nhà (Offline)' },
                        { code: 'ONLINE', label: 'Trực tuyến (Online)' },
                      ].map((m) => {
                        const active = (pubForm.teachingModes || []).includes(m.code);
                        return (
                          <button
                            key={m.code}
                            type="button"
                            onClick={() => toggleTeachingMode(m.code)}
                            className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                              active
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {active ? '✓ ' : ''}
                            {m.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Tỉnh / Thành phố đang sinh sống</label>
                    <input
                      type="text"
                      placeholder="TP. Hồ Chí Minh / Hà Nội..."
                      value={pubForm.province || ''}
                      onChange={(e) => setPubForm((prev) => ({ ...prev, province: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Học phí mong muốn tối thiểu (đ/buổi)</label>
                    <input
                      type="number"
                      step={10000}
                      min={0}
                      placeholder="VD: 200000"
                      value={pubForm.minRatePerSession ?? ''}
                      onChange={(e) => setPubForm((prev) => ({ ...prev, minRatePerSession: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800"
                    />
                  </div>
                </div>

                {/* Khu vực di chuyển dạy Offline */}
                <div className="p-4 bg-slate-50/80 border border-slate-200/70 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <MapPin size={14} className="text-indigo-600" />
                      Khu vực Quận/Huyện có thể nhận lớp trực tiếp (Offline)
                    </label>
                    <span className="text-[11px] text-slate-400">Giúp điều phối viên xếp lớp gần nơi bạn ở</span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Nhập tên Quận/Huyện rồi nhấn Thêm..."
                      value={areaInput}
                      onChange={(e) => setAreaInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTeachingArea(areaInput);
                        }
                      }}
                      className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => addTeachingArea(areaInput)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      + Thêm
                    </button>
                  </div>

                  {/* Gợi ý nhanh */}
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_DISTRICTS.filter((d) => !(pubForm.teachingAreas || []).includes(d))
                      .slice(0, 8)
                      .map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => addTeachingArea(d)}
                          className="px-2.5 py-1 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-lg text-[11px] text-slate-600 cursor-pointer transition-colors"
                        >
                          + {d}
                        </button>
                      ))}
                  </div>

                  {(pubForm.teachingAreas || []).length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {(pubForm.teachingAreas || []).map((area) => (
                        <span
                          key={area}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-indigo-100/80 text-indigo-800 text-xs font-semibold"
                        >
                          {area}
                          <button
                            type="button"
                            onClick={() => removeTeachingArea(area)}
                            className="text-indigo-500 hover:text-rose-600 cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Thành tích & Bio */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Thành tích / Chứng chỉ nổi bật
                    </label>
                    <textarea
                      rows={3}
                      placeholder="VD: Điểm thi ĐH khối A 27.5đ, IELTS 7.5, Giải Nhì HSG Toán cấp Tỉnh, có 3 năm kèm học sinh mất gốc lên khá giỏi..."
                      value={pubForm.achievements || ''}
                      onChange={(e) => setPubForm((prev) => ({ ...prev, achievements: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Giới thiệu bản thân & Phương pháp giảng dạy (Bio)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="VD: Kiên nhẫn, giảng bài từ bản chất kèm lộ trình kiểm tra định kỳ hàng tuần và báo cáo tiến độ cho phụ huynh..."
                      value={pubForm.bio || ''}
                      onChange={(e) => setPubForm((prev) => ({ ...prev, bio: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingPub}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-colors flex items-center gap-2"
                  >
                    <Check size={15} />
                    {savingPub ? 'Đang lưu CV...' : 'Lưu Hồ Sơ Năng Lực (CV)'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: XÁC THỰC DANH TÍNH KYC & ĐA CHỨNG CHỈ */}
          {activeTab === 'kyc' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <ShieldCheck size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-800">Bộ 4 Minh chứng Định danh & Bằng cấp (Bắt buộc)</h3>
                      <p className="text-xs text-slate-400">
                        Ảnh sẽ được tự động tối ưu kích thước. Thay đổi ảnh KYC trên hồ sơ đã duyệt sẽ gửi lại Admin kiểm tra.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      key: 'idFront' as const,
                      title: '1. Mặt trước CCCD',
                      hint: 'Rõ số CCCD, họ tên, ảnh thẻ',
                      required: true,
                    },
                    {
                      key: 'idBack' as const,
                      title: '2. Mặt sau CCCD',
                      hint: 'Rõ ngày cấp & mã QR / vân tay',
                      required: true,
                    },
                    {
                      key: 'selfieWithId' as const,
                      title: '3. Chân dung cầm CCCD',
                      hint: 'Chụp rõ mặt bạn cầm CCCD ngang ngực để chống giả mạo',
                      required: true,
                    },
                    {
                      key: 'degree' as const,
                      title: '4. Thẻ SV / Bằng ĐH chính',
                      hint: 'Thẻ sinh viên hoặc bằng tốt nghiệp cao nhất',
                      required: true,
                    },
                  ].map((slot) => {
                    const url = kycDocs[slot.key];
                    const busy = uploadingKey === slot.key;
                    return (
                      <div
                        key={slot.key}
                        className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 transition-all ${
                          url ? 'bg-emerald-50/30 border-emerald-200/80' : 'bg-slate-50 border-slate-200/80'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-slate-800">{slot.title}</span>
                            {url && <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />}
                          </div>
                          <span className="text-[11px] text-slate-400 block mt-0.5 leading-relaxed">{slot.hint}</span>
                        </div>

                        {url ? (
                          <div className="relative group rounded-xl overflow-hidden border border-slate-200 bg-white h-36 flex items-center justify-center">
                            <SecureImage src={url} alt={slot.title} className="max-h-full object-contain" />
                            <div className="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => setPreviewImage({ url, title: slot.title })}
                                className="p-2 bg-white rounded-lg text-slate-800 hover:bg-slate-100 cursor-pointer shadow-xs"
                                title="Xem phóng to"
                              >
                                <Eye size={15} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="h-36 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 bg-white p-3 text-center">
                            <Upload size={22} className="mb-1 text-slate-300" />
                            <span className="text-[11px] font-semibold">Chưa tải ảnh</span>
                          </div>
                        )}

                        <label className="w-full py-2 bg-white hover:bg-indigo-50 hover:border-indigo-300 border border-slate-200 rounded-xl text-center text-xs font-semibold text-slate-700 cursor-pointer transition-colors block">
                          <input
                            type="file"
                            accept="image/*"
                            disabled={busy}
                            className="hidden"
                            onChange={(e) => e.target.files?.[0] && handleUploadKycImage(slot.key, e.target.files[0])}
                          />
                          {busy ? 'Đang xử lý ảnh...' : url ? 'Thay đổi ảnh' : 'Tải ảnh lên'}
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* CHỨNG CHỈ / BẰNG CẤP BỔ SUNG */}
              <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Chứng chỉ & Thành tích bổ sung (IELTS, HSK, Bảng điểm, Giải HSG...)</h3>
                    <p className="text-xs text-slate-400">Tải thêm nhiều chứng chỉ để tăng độ tin cậy và ưu tiên nhận lớp lương cao</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-end p-4 bg-slate-50 border border-slate-200/80 rounded-2xl">
                  <div className="flex-1 w-full">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Tên chứng chỉ / giấy tờ</label>
                    <input
                      type="text"
                      placeholder="VD: Chứng chỉ IELTS 7.5, Bảng điểm ĐH, Chứng chỉ Nghiệp vụ Sư phạm..."
                      value={extraDocTitle}
                      onChange={(e) => setExtraDocTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800"
                    />
                  </div>
                  <label className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors flex items-center gap-2 shrink-0">
                    <Upload size={14} />
                    <span>{uploadingKey === 'extraDoc' ? 'Đang tải...' : 'Chọn ảnh & Tải lên'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingKey === 'extraDoc'}
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleAddExtraDoc(e.target.files[0])}
                    />
                  </label>
                </div>

                {kycDocs.extraDocs.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-2xl">
                    Chưa có chứng chỉ bổ sung nào.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {kycDocs.extraDocs.map((doc, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-800 truncate">{doc.title}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveExtraDoc(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div
                          onClick={() => setPreviewImage({ url: doc.url, title: doc.title })}
                          className="h-32 bg-white border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center cursor-pointer hover:opacity-90"
                        >
                          <img src={doc.url} alt={doc.title} className="max-h-full object-contain" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: MÔN DẠY, LỊCH RẢNH & NGÂN HÀNG */}
          {activeTab === 'teaching' && (
            <div className="space-y-6">
              {/* ĐĂNG KÝ MÔN DẠY */}
              <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Award size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Môn dạy & Khối lớp đảm nhiệm</h3>
                    <p className="text-xs text-slate-400">Hệ thống Smart Matching dùng danh sách này để đề xuất lớp phù hợp cho bạn</p>
                  </div>
                </div>

                <form
                  onSubmit={handleAddSubject}
                  className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col sm:flex-row items-end gap-3"
                >
                  <div className="flex-1 w-full">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Môn học</label>
                    <select
                      value={newSubject.subject}
                      onChange={(e) => setNewSubject((prev) => ({ ...prev, subject: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    >
                      {SUBJECT_LIST.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex-1 w-full">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Khối lớp</label>
                    <select
                      value={newSubject.grade}
                      onChange={(e) => setNewSubject((prev) => ({ ...prev, grade: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    >
                      {GRADE_LIST.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={addingSubject}
                    className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Plus size={15} />
                    <span>{addingSubject ? 'Đang thêm...' : 'Thêm môn dạy'}</span>
                  </button>
                </form>

                <div className="pt-1">
                  {subjects.length === 0 ? (
                    <div className="text-center py-6 text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-2xl">
                      Bạn chưa đăng ký môn dạy nào.
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2.5">
                      {subjects.map((sub) => (
                        <div
                          key={sub.id}
                          className="pl-3.5 pr-2 py-1.5 bg-indigo-50/80 border border-indigo-100 rounded-xl flex items-center gap-2 text-xs font-semibold text-indigo-900"
                        >
                          <span>
                            {sub.subject} ({sub.grade})
                          </span>
                          {sub.isVerified && (
                            <span title="Đã xác minh" className="inline-flex">
                              <CheckCircle2 size={13} className="text-emerald-600" />
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteSubject(sub.id, `${sub.subject} ${sub.grade}`)}
                            className="w-5 h-5 rounded-md hover:bg-indigo-200/60 text-indigo-500 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                            title="Xóa môn"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* LỊCH RẢNH TRONG TUẦN */}
              <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Lịch rảnh nhận lớp trong tuần</h3>
                    <p className="text-xs text-slate-400">Thêm các khung giờ rảnh rồi bấm "Lưu Danh Sách Lịch Rảnh"</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end p-4 bg-slate-50 border border-slate-200/80 rounded-2xl">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày trong tuần</label>
                    <select
                      value={newSched.dayOfWeek}
                      onChange={(e) => setNewSched((prev) => ({ ...prev, dayOfWeek: Number(e.target.value) }))}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    >
                      {DAY_OPTIONS.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Giờ bắt đầu</label>
                    <input
                      type="time"
                      step="1800"
                      value={newSched.slotStart}
                      onChange={(e) => setNewSched((prev) => ({ ...prev, slotStart: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Giờ kết thúc</label>
                    <input
                      type="time"
                      step="1800"
                      value={newSched.slotEnd}
                      onChange={(e) => setNewSched((prev) => ({ ...prev, slotEnd: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 font-mono"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSchedSlot}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus size={15} />
                    <span>Thêm ca rảnh</span>
                  </button>
                </div>

                {schedules.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-2xl">
                    Chưa có khung giờ rảnh nào được thiết lập.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {schedules.map((s, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl flex justify-between items-center"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 font-bold rounded-lg text-xs">
                            {getDayName(s.dayOfWeek)}
                          </span>
                          <span className="text-xs text-slate-700 font-semibold font-mono">
                            {s.slotStart} - {s.slotEnd}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSchedSlot(idx)}
                          className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                        >
                          Xoá
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {schedulesDirty ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                      <AlertTriangle size={14} className="shrink-0" />
                      Bạn có thay đổi lịch rảnh chưa lưu
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={handleSaveSchedules}
                    disabled={savingSchedules}
                    className={`px-5 py-2.5 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center gap-2 transition-all ${
                      schedulesDirty
                        ? 'bg-amber-600 hover:bg-amber-700 ring-2 ring-amber-500/20'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <Check size={15} />
                    <span>{savingSchedules ? 'Đang lưu...' : 'Lưu Danh Sách Lịch Rảnh'}</span>
                  </button>
                </div>
              </div>

              {/* TÀI KHOẢN NGÂN HÀNG */}
              <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <CreditCard size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Tài khoản Ngân hàng nhận hoàn cọc</h3>
                    <p className="text-xs text-slate-400">
                      Dùng để Quản trị viên trung tâm chuyển trả tiền hoàn cọc khi dạy thử không đạt hoặc giảm buổi
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleAddBank}
                  className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ngân hàng</label>
                    <select
                      value={newBank.bankName}
                      onChange={(e) => setNewBank((prev) => ({ ...prev, bankName: e.target.value }))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    >
                      {['Vietcombank', 'Techcombank', 'MB Bank', 'ACB', 'BIDV', 'VietinBank', 'VPBank', 'TPBank', 'Sacombank'].map(
                        (b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ),
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Số tài khoản *</label>
                    <input
                      type="text"
                      required
                      placeholder="1903..."
                      value={newBank.accountNumber}
                      onChange={(e) => setNewBank((prev) => ({ ...prev, accountNumber: e.target.value }))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tên chủ tài khoản</label>
                    <input
                      type="text"
                      placeholder="NGUYEN VAN A"
                      value={newBank.accountHolder}
                      onChange={(e) => setNewBank((prev) => ({ ...prev, accountHolder: e.target.value.toUpperCase() }))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 uppercase"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={addingBank}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus size={14} />
                    <span>{addingBank ? 'Đang thêm...' : 'Lưu Tài Khoản'}</span>
                  </button>
                </form>

                {bankAccounts.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-2xl">
                    Chưa có tài khoản ngân hàng nào.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {bankAccounts.map((b) => (
                      <div key={b.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                        <div>
                          <div className="font-bold text-slate-800 text-xs">{b.bankName}</div>
                          <div className="font-mono text-sm font-bold text-indigo-600">{b.accountNumber}</div>
                          <div className="text-[11px] text-slate-500 uppercase">{b.accountHolder}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteBank(b.id, `${b.bankName} - ${b.accountNumber}`)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Xóa tài khoản"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL XEM PHÓNG TO ẢNH */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-5 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-800">{previewImage.title}</h4>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[72vh] overflow-auto flex items-center justify-center bg-slate-50 p-2 rounded-xl">
              <SecureImage src={previewImage.url} alt={previewImage.title} className="max-w-full max-h-[65vh] object-contain rounded-lg" />
            </div>
          </div>
        </div>
      )}

      {/* MODAL XEM TRƯỚC CV PHỤ HUYNH SẼ THẤY */}
      {previewCvOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl border border-slate-100 text-left">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-bold text-slate-800">Bản xem trước CV hiển thị cho Phụ huynh</h4>
                <p className="text-[11px] text-slate-400">Số CCCD, SĐT & Email được bảo mật cho đến khi bạn nhận cọc</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCvOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-indigo-600 text-white flex items-center justify-center font-bold text-xl shrink-0">
                  {pubForm.avatarUrl ? (
                    <img src={pubForm.avatarUrl} alt={profile?.fullName} className="w-full h-full object-cover" />
                  ) : (
                    profile?.fullName?.charAt(0)?.toUpperCase() || 'G'
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-sm">{profile?.fullName}</span>
                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 text-[11px] font-semibold">
                      {profForm.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">
                    {profForm.qualification || 'Chưa cập nhật học vị'}
                    {pubForm.university ? ` • ${pubForm.university}` : ''}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {pubForm.major ? `Chuyên ngành: ${pubForm.major} • ` : ''}
                    Kinh nghiệm: {pubForm.experienceYears || 0} năm • ⭐ {Number(profile?.ratingAvg || 5).toFixed(1)}
                  </div>
                </div>
              </div>

              {pubForm.achievements && (
                <div className="text-xs bg-amber-50/80 border border-amber-200/70 rounded-lg p-2.5 text-amber-900">
                  <strong>Thành tích:</strong> {pubForm.achievements}
                </div>
              )}

              {pubForm.bio && (
                <div className="text-xs bg-white border border-slate-200 rounded-lg p-2.5 text-slate-700 leading-relaxed">
                  <strong>Phương pháp dạy:</strong> {pubForm.bio}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {(pubForm.teachingModes || []).map((m) => (
                  <span key={m} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                    {m === 'ONLINE' ? 'Dạy Online' : 'Dạy tại nhà (Offline)'}
                  </span>
                ))}
                {(pubForm.teachingAreas || []).map((a) => (
                  <span key={a} className="px-2 py-0.5 rounded bg-slate-200/70 text-slate-700">
                    📍 {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmDelete)}
        title={confirmDelete?.type === 'SUBJECT' ? 'Xác nhận xóa môn dạy' : 'Xác nhận xóa tài khoản ngân hàng'}
        message={
          confirmDelete
            ? confirmDelete.type === 'SUBJECT'
              ? `Bạn có chắc chắn muốn xóa môn "${confirmDelete.label}" khỏi hồ sơ giảng dạy?`
              : `Bạn có chắc chắn muốn xóa tài khoản ngân hàng "${confirmDelete.label}"?`
            : ''
        }
        confirmText="Xóa"
        cancelText="Hủy"
        isDestructive
        onCancel={() => setConfirmDelete(null)}
        onConfirm={executeConfirmDelete}
      />
    </PageTemplate>
  );
}
