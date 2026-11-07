import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, UserCheck, Plus, MapPin, AlertTriangle, GraduationCap, 
  Search, Star, ArrowRight, ClipboardList, BookOpen, 
  X, RefreshCw, Phone, ShieldCheck, ChevronLeft, ChevronRight,
  Settings, Users, User, Briefcase, Clock, FileText, Check
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';

export default function ClientPortal() {
  const { activeProfile, user } = useAuth();
  const isParent = activeProfile?.type === 'PARENT' && !activeProfile?.subType;

  // Dữ liệu chính
  const [classes, setClasses] = useState<any[]>([]);
  const [tutorRequests, setTutorRequests] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [profileInfo, setProfileInfo] = useState<any>(null);
  const [parentStats, setParentStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Bộ lọc dữ liệu tìm kiếm
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentFilter, setSelectedStudentFilter] = useState('ALL');
  const [classStatusFilter, setClassStatusFilter] = useState<'ALL' | 'TEACHING' | 'TRIAL' | 'CLOSED'>('ALL');
  const [requestStatusFilter, setRequestStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'CONSULTING' | 'MATCHED' | 'CANCELLED'>('ALL');

  // Phân trang danh sách lớp học
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Modal Hồ Sơ Phụ Huynh
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profForm, setProfForm] = useState({ 
    fullName: '', 
    address: '', 
    district: '', 
    province: '',
    occupation: '',
    contactTimePref: 'ANYTIME',
    preferredContactMethod: 'CALL',
    familyNotes: '',
  });
  const [profileLoading, setProfileLoading] = useState(false);

  // Modal Sổ Nhật Ký Buổi Học (Session Journal)
  const [selectedClassForJournal, setSelectedClassForJournal] = useState<any | null>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionTab, setSessionTab] = useState<'ALL' | 'ATTENDED' | 'CONFIRMED' | 'SCHEDULED'>('ALL');

  // Modal Đánh giá buổi học
  const [reviewingSession, setReviewingSession] = useState<any | null>(null);
  const [ratingScore, setRatingScore] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Modal Khiếu nại buổi học
  const [disputingSession, setDisputingSession] = useState<any | null>(null);
  const [disputeReasonText, setDisputeReasonText] = useState('');
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);

  // Modal Kích hoạt Bảo hành Đổi gia sư 30 ngày
  const [warrantyModalClass, setWarrantyModalClass] = useState<any | null>(null);
  const [warrantyReason, setWarrantyReason] = useState('Phương pháp giảng dạy chưa phù hợp với lực học của con');
  const [warrantyNotes, setWarrantyNotes] = useState('');
  const [warrantySubmitting, setWarrantySubmitting] = useState(false);

  // Tải dữ liệu từ Backend
  const fetchData = async () => {
    setLoading(true);
    try {
      if (isParent) {
        const [profRes, statsRes, clsRes, reqsRes, stuRes] = await Promise.allSettled([
          api.get('/api/v1/crm/parent/profile'),
          api.get('/api/v1/crm/parent/stats'),
          api.get('/api/v1/crm/parent/classes'),
          api.get('/api/v1/tutor-requests/my'),
          api.get('/api/v1/students'),
        ]);
        
        if (clsRes.status === 'fulfilled') setClasses(clsRes.value.data || []);
        if (reqsRes.status === 'fulfilled') setTutorRequests(reqsRes.value.data || []);
        if (stuRes.status === 'fulfilled') setStudents(stuRes.value.data || []);
        if (statsRes.status === 'fulfilled') setParentStats(statsRes.value.data);

        if (profRes.status === 'fulfilled') {
          const pData = profRes.value.data;
          setProfileInfo(pData);
          setProfForm({
            fullName: pData?.fullName || '',
            address: pData?.address || '',
            district: pData?.district || '',
            province: pData?.province || '',
            occupation: pData?.occupation || '',
            contactTimePref: pData?.contactTimePref || 'ANYTIME',
            preferredContactMethod: pData?.preferredContactMethod || 'CALL',
            familyNotes: pData?.familyNotes || '',
          });
        }
      }
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu phụ huynh:', err);
      toast.error('Không thể đồng bộ dữ liệu lớp học');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Xử lý Cập nhật Hồ Sơ Phụ Huynh
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      await api.post('/api/v1/crm/parent/profile', profForm);
      toast.success('Đã cập nhật hồ sơ phụ huynh thành công!');
      setProfileModalOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật hồ sơ thất bại');
    } finally {
      setProfileLoading(false);
    }
  };

  // Mở Sổ Nhật Ký Buổi Học
  const openClassJournal = async (cls: any) => {
    setSelectedClassForJournal(cls);
    setSessionsLoading(true);
    try {
      const res = await api.get(`/api/v1/sessions?classId=${cls.id}`);
      setSessions(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách buổi học:', err);
    } finally {
      setSessionsLoading(false);
    }
  };

  // Xác nhận buổi học & Chấm sao
  const handleConfirmSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingSession) return;
    setReviewSubmitting(true);
    try {
      const res = await api.post(`/api/v1/sessions/${reviewingSession.id}/confirm`, {
        rating: ratingScore,
        feedback: feedbackText,
      });
      toast.success(res.data.message || 'Xác nhận buổi học thành công!');
      setReviewingSession(null);
      setFeedbackText('');
      setRatingScore(5);
      if (selectedClassForJournal) openClassJournal(selectedClassForJournal);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xác nhận buổi học thất bại');
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Khiếu nại buổi học
  const handleDisputeSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputingSession || !disputeReasonText.trim()) return;
    setDisputeSubmitting(true);
    try {
      const res = await api.post(`/api/v1/sessions/${disputingSession.id}/dispute`, {
        reason: disputeReasonText,
      });
      toast.success(res.data.message || 'Đã gửi khiếu nại tới bộ phận học vụ!');
      setDisputingSession(null);
      setDisputeReasonText('');
      if (selectedClassForJournal) openClassJournal(selectedClassForJournal);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi khiếu nại thất bại');
    } finally {
      setDisputeSubmitting(false);
    }
  };

  // Yêu cầu đổi gia sư (Bảo lưu số buổi)
  const handleWarrantySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!warrantyModalClass) return;
    setWarrantySubmitting(true);
    try {
      const res = await api.post(`/api/v1/finance/class/${warrantyModalClass.id}/warranty-claim`, {
        reason: warrantyReason,
        notes: warrantyNotes,
      });
      toast.success(res.data.message || 'Đã gửi yêu cầu đổi gia sư thành công! Quản lý lớp sẽ sớm liên hệ lại.');
      setWarrantyModalClass(null);
      setWarrantyNotes('');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi yêu cầu đổi gia sư thất bại');
    } finally {
      setWarrantySubmitting(false);
    }
  };

  // Bộ lọc dữ liệu lớp học nâng cao
  const filteredClasses = useMemo(() => {
    return classes.filter((cls) => {
      if (classStatusFilter !== 'ALL' && cls.status !== classStatusFilter) {
        return false;
      }
      if (selectedStudentFilter !== 'ALL' && cls.studentId !== selectedStudentFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const studentMatch = cls.student?.fullName?.toLowerCase().includes(q);
        const subjectMatch = cls.tutorRequest?.subject?.toLowerCase().includes(q);
        const tutorMatch = cls.tutor?.fullName?.toLowerCase().includes(q);
        return studentMatch || subjectMatch || tutorMatch;
      }
      return true;
    });
  }, [classes, classStatusFilter, selectedStudentFilter, searchQuery]);

  // Phân trang lớp học
  const totalPages = Math.ceil(filteredClasses.length / itemsPerPage) || 1;
  const paginatedClasses = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredClasses.slice(start, start + itemsPerPage);
  }, [filteredClasses, currentPage]);

  // Bộ lọc Yêu cầu tìm gia sư
  const filteredRequests = useMemo(() => {
    return tutorRequests.filter((req) => {
      if (requestStatusFilter !== 'ALL' && req.status !== requestStatusFilter) {
        return false;
      }
      if (selectedStudentFilter !== 'ALL' && req.studentId !== selectedStudentFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const studentMatch = req.student?.fullName?.toLowerCase().includes(q);
        const subjectMatch = req.subject?.toLowerCase().includes(q);
        return studentMatch || subjectMatch;
      }
      return true;
    });
  }, [tutorRequests, requestStatusFilter, selectedStudentFilter, searchQuery]);

  // Kiểm tra thiếu địa chỉ
  const isAddressMissing = profileInfo && (!profileInfo.address || !profileInfo.district || !profileInfo.province);

  return (
    <PageTemplate
      title="Quản Trị Học Tập Gia Đình"
      subtitle="Theo dõi tiến độ học tập, quản lý yêu cầu gia sư và bảo lưu quyền lợi học phí"
      badge="Phụ Huynh"
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        
        {/* 1. Header Family Card & Quick Metrics Bar */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            
            {/* Parent Identity & Summary */}
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-base shrink-0">
                {profileInfo?.fullName ? profileInfo.fullName.slice(0, 2).toUpperCase() : 'PH'}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-semibold text-slate-800">
                    {profileInfo?.fullName || 'Tài khoản Phụ huynh'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200/60">
                    Phụ huynh chính
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Phone size={12} className="text-slate-400" />
                    {profileInfo?.user?.phone || user?.phone || 'Chưa cập nhật SĐT'}
                  </span>
                  <span className="hidden sm:inline text-slate-300">•</span>
                  <span className="flex items-center gap-1">
                    <MapPin size={12} className={isAddressMissing ? 'text-amber-500' : 'text-slate-400'} />
                    {profileInfo?.district && profileInfo?.province 
                      ? `${profileInfo.district}, ${profileInfo.province}`
                      : 'Chưa cập nhật khu vực'}
                  </span>
                </div>
              </div>
            </div>

            {/* Header Action Buttons - Single Clean Profile Setting */}
            <div className="flex items-center gap-2 w-full lg:w-auto">
              <button
                onClick={() => setProfileModalOpen(true)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Settings size={13} />
                <span>Hồ Sơ Gia Đình</span>
              </button>
            </div>
          </div>

          {/* 4 Clean Metric Counters linking to dedicated modules */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100">
            <Link 
              to="/client/children"
              className="p-3 bg-white hover:bg-slate-50/80 rounded-lg border border-slate-200/70 hover:border-indigo-300 transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 flex items-center justify-center font-semibold shrink-0 transition-colors">
                  <GraduationCap size={18} />
                </div>
                <div>
                  <div className="text-lg font-bold text-slate-800 leading-none">
                    {parentStats?.studentsCount ?? students.length}
                  </div>
                  <div className="text-xs font-medium text-slate-500 mt-1">Con cái quản lý</div>
                </div>
              </div>
              <ChevronRight size={15} className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
            </Link>

            <Link 
              to="/client/requests"
              className="p-3 bg-white hover:bg-slate-50/80 rounded-lg border border-slate-200/70 hover:border-indigo-300 transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 flex items-center justify-center font-semibold shrink-0 transition-colors">
                  <ClipboardList size={18} />
                </div>
                <div>
                  <div className="text-lg font-bold text-slate-800 leading-none">
                    {parentStats?.requestsCount ?? tutorRequests.length}
                  </div>
                  <div className="text-xs font-medium text-slate-500 mt-1">Yêu cầu tìm kiếm</div>
                </div>
              </div>
              <ChevronRight size={15} className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
            </Link>

            <button 
              type="button"
              onClick={() => setClassStatusFilter(classStatusFilter === 'TEACHING' ? 'ALL' : 'TEACHING')}
              className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center gap-3 text-left w-full group ${
                classStatusFilter === 'TEACHING'
                  ? 'bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-200'
                  : 'bg-white hover:bg-slate-50/80 border-slate-200/70 hover:border-emerald-300'
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-emerald-50 group-hover:text-emerald-600 flex items-center justify-center font-semibold shrink-0 transition-colors">
                <BookOpen size={18} />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-800 leading-none">
                  {parentStats?.activeClassesCount ?? classes.filter(c => c.status === 'TEACHING').length}
                </div>
                <div className="text-xs font-medium text-slate-500 mt-1">Lớp chính thức</div>
              </div>
            </button>

            <button 
              type="button"
              onClick={() => setClassStatusFilter(classStatusFilter === 'TRIAL' ? 'ALL' : 'TRIAL')}
              className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center gap-3 text-left w-full group ${
                classStatusFilter === 'TRIAL'
                  ? 'bg-amber-50/70 border-amber-300 ring-1 ring-amber-200'
                  : 'bg-white hover:bg-slate-50/80 border-slate-200/70 hover:border-amber-300'
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-amber-50 group-hover:text-amber-600 flex items-center justify-center font-semibold shrink-0 transition-colors">
                <UserCheck size={18} />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-800 leading-none">
                  {parentStats?.trialClassesCount ?? classes.filter(c => c.status === 'TRIAL').length}
                </div>
                <div className="text-xs font-medium text-slate-500 mt-1">Lớp dạy thử</div>
              </div>
            </button>
          </div>
        </div>

        {/* Missing Address Banner */}
        {isAddressMissing && (
          <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="text-amber-600 shrink-0" size={17} />
              <div className="text-amber-900">
                <span className="font-semibold">Chưa hoàn thiện địa chỉ nơi ở: </span>
                <span className="text-amber-800">Cập nhật khu vực để hệ thống ưu tiên gợi ý các gia sư ở gần nhà nhất.</span>
              </div>
            </div>
            <button
              onClick={() => setProfileModalOpen(true)}
              className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-md font-medium shrink-0 transition-colors cursor-pointer"
            >
              Cập nhật ngay
            </button>
          </div>
        )}

        {/* SECTION 1: LỚP HỌC ĐANG THEO DÕI & SỔ NHẬT KÝ */}
        <div className="space-y-3.5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Lớp Học Đang Theo Dõi</h3>
              <p className="text-xs text-slate-400">Theo dõi số buổi còn lại, nhật ký buổi học và tiến độ từng môn</p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <Link
                to="/client/attendance"
                className="px-2.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-lg transition-colors flex items-center gap-1 font-medium shadow-2xs"
              >
                <UserCheck size={13} />
                <span>Xem Điểm Danh Chi Tiết</span>
              </Link>
              <Link
                to="/client/leaves"
                className="px-2.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-lg transition-colors flex items-center gap-1 font-medium shadow-2xs"
              >
                <Calendar size={13} />
                <span>Báo Nghỉ</span>
              </Link>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-3 shadow-2xs">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
              <div className="sm:col-span-6 relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Search size={14} />
                </span>
                <input
                  type="text"
                  placeholder="Tìm kiếm theo tên con, môn học, tên gia sư..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-9 pr-8 py-1.5 bg-slate-50 focus:bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="sm:col-span-3">
                <select
                  value={selectedStudentFilter}
                  onChange={(e) => { setSelectedStudentFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-indigo-500"
                >
                  <option value="ALL">Tất cả con cái ({students.length})</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      Con: {s.fullName} ({s.grade || 'Khối lớp'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <select
                  value={classStatusFilter}
                  onChange={(e) => { setClassStatusFilter(e.target.value as any); setCurrentPage(1); }}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-indigo-500"
                >
                  <option value="ALL">Tất cả trạng thái ({classes.length})</option>
                  <option value="TEACHING">Đang học chính thức</option>
                  <option value="TRIAL">Đang dạy thử</option>
                  <option value="CLOSED">Đã kết thúc / Hủy</option>
                </select>
              </div>
            </div>
          </div>

          {/* Classes Cards List */}
          {loading ? (
            <div className="bg-white rounded-xl p-12 text-center text-xs text-slate-400 flex flex-col items-center gap-2 border border-slate-200/80">
              <RefreshCw size={20} className="animate-spin text-indigo-600" />
              <span>Đang tải danh sách lớp học...</span>
            </div>
          ) : filteredClasses.length === 0 ? (
            <div className="bg-white rounded-xl p-10 text-center border border-slate-200/80 space-y-2.5">
              <BookOpen size={36} className="mx-auto text-slate-300" />
              <h4 className="font-semibold text-sm text-slate-700">Chưa có lớp học nào phù hợp</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {searchQuery || selectedStudentFilter !== 'ALL' || classStatusFilter !== 'ALL'
                  ? 'Không có kết quả khớp với bộ lọc hiện tại. Thử chọn lại bộ lọc hoặc từ khóa tìm kiếm.'
                  : 'Gia đình bạn hiện chưa có lớp học nào đang diễn ra. Khi yêu cầu tìm gia sư được kết nối thành công, lớp học sẽ xuất hiện tại đây.'}
              </p>
              <div className="pt-2">
                <Link
                  to="/client/requests"
                  className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5"
                >
                  <span>Xem Tiến Trình Tìm Gia Sư</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {paginatedClasses.map((cls) => {
                  const isTeaching = cls.status === 'TEACHING';
                  const isTrial = cls.status === 'TRIAL';
                  const remaining = cls.remainingSessions ?? 0;
                  const totalEstimated = 8;
                  const progressPct = Math.min(100, Math.round(((totalEstimated - remaining) / totalEstimated) * 100));

                  return (
                    <div
                      key={cls.id}
                      className="bg-white rounded-xl p-4 border border-slate-200/80 hover:border-slate-300 transition-all flex flex-col justify-between space-y-3 group shadow-2xs"
                    >
                      {/* Card Header: Student & Subject */}
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md inline-block">
                              Học sinh: {cls.student?.fullName || 'Học viên'}
                            </span>
                            <h3 className="font-semibold text-sm text-slate-800 mt-1">
                              {cls.tutorRequest?.subject || 'Lớp Kèm Học'}
                            </h3>
                            <div className="text-xs text-slate-400">
                              Khối lớp: {cls.student?.grade || cls.tutorRequest?.grade || 'Chưa cập nhật'}
                            </div>
                          </div>

                          <span
                            className={`px-2 py-0.5 text-[11px] font-medium rounded-full shrink-0 ${
                              isTeaching
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                                : isTrial
                                ? 'bg-amber-50 text-amber-700 border border-amber-200/60'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {isTeaching ? 'Chính thức' : isTrial ? 'Dạy thử' : cls.status}
                          </span>
                        </div>

                        {/* Tutor Info Preview */}
                        <div className="p-2 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-semibold text-xs shrink-0">
                              {cls.tutor?.fullName ? cls.tutor.fullName.slice(0, 2).toUpperCase() : 'GS'}
                            </div>
                            <div>
                              <div className="font-medium text-slate-700 truncate max-w-[130px]">
                                {cls.tutor?.fullName || 'Chờ điều phối'}
                              </div>
                              <div className="text-[10px] text-slate-400">Gia sư phụ trách</div>
                            </div>
                          </div>

                          {cls.tutor?.ratingAvg && (
                            <span className="flex items-center gap-1 font-semibold text-amber-600 bg-white px-1.5 py-0.5 rounded border border-slate-200/60 text-[11px]">
                              <Star size={11} fill="#d97706" className="text-amber-600" /> {Number(cls.tutor.ratingAvg).toFixed(1)}
                            </span>
                          )}
                        </div>

                        {/* Progress & Sessions */}
                        <div className="space-y-1 pt-0.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500">Số buổi còn lại:</span>
                            <strong className="text-indigo-600 font-semibold">{remaining} buổi</strong>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className="bg-indigo-600 h-full rounded-full transition-all"
                              style={{ width: `${Math.max(12, progressPct)}%` }}
                            />
                          </div>
                          <div className="flex justify-between items-center text-[11px] text-slate-400">
                            <span>{parseInt(cls.hourlyRate).toLocaleString()} đ/buổi</span>
                            <span>{cls._count?.sessions || 0} buổi đã dạy</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        <button
                          onClick={() => openClassJournal(cls)}
                          className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen size={13} />
                          <span>Sổ Nhật Ký Buổi Học ({cls._count?.sessions || 0})</span>
                        </button>

                        <div className="grid grid-cols-2 gap-1.5">
                          <Link
                            to="/client/leaves"
                            className="py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-md transition-colors text-center flex items-center justify-center gap-1"
                          >
                            <Calendar size={12} />
                            <span>Báo nghỉ</span>
                          </Link>

                          {isTeaching ? (
                            <button
                              onClick={() => setWarrantyModalClass(cls)}
                              className="py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/60 text-xs font-medium rounded-md transition-colors text-center flex items-center justify-center gap-1 cursor-pointer"
                              title="Đổi gia sư thay thế và bảo lưu toàn bộ số buổi còn lại"
                            >
                              <ShieldCheck size={12} />
                              <span>Đổi gia sư</span>
                            </button>
                          ) : (
                            <Link
                              to="/client/attendance"
                              className="py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-medium rounded-md transition-colors text-center flex items-center justify-center gap-1"
                            >
                              <UserCheck size={12} />
                              <span>Điểm danh</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="bg-white rounded-lg p-3 border border-slate-200/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    Hiển thị {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredClasses.length)} trong {filteredClasses.length} lớp học
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-1 rounded border border-slate-200 disabled:opacity-30 hover:bg-slate-100 cursor-pointer"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <span className="px-2.5 py-0.5 font-medium text-slate-700">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-1 rounded border border-slate-200 disabled:opacity-30 hover:bg-slate-100 cursor-pointer"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* SECTION 2: TIẾN TRÌNH TÌM GIA SƯ GẦN ĐÂY */}
        <div className="space-y-3.5 pt-2">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Yêu Cầu Tìm Gia Sư Gần Đây</h3>
              <p className="text-xs text-slate-400">Theo dõi hồ sơ gia sư ứng tuyển và duyệt lịch dạy thử</p>
            </div>
            <Link
              to="/client/requests"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>Quản lý yêu cầu ({tutorRequests.length})</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          {tutorRequests.length === 0 ? (
            <div className="bg-white rounded-xl p-6 text-center border border-slate-200/80 space-y-2">
              <ClipboardList size={30} className="mx-auto text-slate-300" />
              <p className="text-xs text-slate-500">Hiện bạn chưa có yêu cầu tìm kiếm gia sư nào.</p>
              <Link
                to="/client/requests"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                <span>Mở trang Yêu cầu tìm gia sư</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {tutorRequests.slice(0, 4).map((req) => {
                const candidateCount = req._count?.classApplications || req.classApplications?.length || 0;
                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-xl p-4 border border-slate-200/80 transition-all flex flex-col justify-between space-y-3 shadow-2xs"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-full">
                            {req.status === 'PUBLISHED' ? 'Đang tuyển gia sư' : req.status === 'CONSULTING' ? 'Chờ duyệt hồ sơ' : req.status === 'MATCHED' ? 'Đã khớp lớp' : req.status}
                          </span>
                          <h4 className="font-semibold text-sm text-slate-800 mt-1.5">
                            Môn {req.subject} ({req.grade})
                          </h4>
                          <p className="text-xs text-slate-500">
                            Học sinh: <strong className="text-slate-700 font-medium">{req.student?.fullName}</strong> • {req.sessionsPerWeek} buổi/tuần
                          </p>
                        </div>
                        <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded shrink-0">
                          {parseInt(req.budgetPerSession).toLocaleString()} đ/buổi
                        </span>
                      </div>

                      <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-xs text-slate-600 space-y-1">
                        <div>📅 Ca rảnh: {req.scheduleNotes || 'Linh hoạt thỏa thuận'}</div>
                        <div>📍 Hình thức: {req.learningMode === 'ONLINE' ? 'Trực tuyến' : req.address || 'Tại nhà'}</div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-indigo-600 font-medium flex items-center gap-1">
                        <Users size={13} /> {candidateCount} gia sư đã ứng tuyển
                      </span>
                      <Link
                        to="/client/requests"
                        className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium rounded-md transition-colors flex items-center gap-1"
                      >
                        <span>Xem ứng viên</span>
                        <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SECTION 3: HỒ SƠ CON CÁI (CHILDREN SUMMARY) */}
        <div className="space-y-3.5 pt-2">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Hồ Sơ Các Con</h3>
              <p className="text-xs text-slate-400">Thông tin học sinh và số lớp kèm đang theo học</p>
            </div>
            <Link
              to="/client/children"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>Quản lý hồ sơ ({students.length})</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          {students.length === 0 ? (
            <div className="bg-white rounded-xl p-6 text-center border border-slate-200/80 space-y-2">
              <GraduationCap size={30} className="mx-auto text-slate-300" />
              <p className="text-xs text-slate-500">Chưa có thông tin con cái nào được thêm vào hệ thống.</p>
              <Link
                to="/client/children"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                <span>Mở trang Quản lý Con Cái</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {students.slice(0, 3).map((stu) => {
                const studentClasses = classes.filter((c) => c.studentId === stu.id);
                return (
                  <div
                    key={stu.id}
                    className="bg-white rounded-xl p-4 border border-slate-200/80 space-y-3 flex flex-col justify-between shadow-2xs"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-sm text-slate-800">{stu.fullName}</h4>
                          <p className="text-xs text-slate-400">
                            {stu.school || 'Trường chưa cập nhật'} • {stu.grade || 'Khối lớp'}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium">
                          {stu.gender === 'MALE' ? 'Nam' : 'Nữ'}
                        </span>
                      </div>

                      <div className="p-2.5 bg-slate-50 rounded-lg text-xs space-y-1 text-slate-600">
                        {stu.learningStyle && (
                          <div>📚 Bộ sách: <strong className="text-slate-700 font-medium">{stu.learningStyle}</strong></div>
                        )}
                        <div>💡 Học lực: <strong className="text-slate-700 font-medium">{stu.academicLevel === 'EXCELLENT' ? 'Giỏi / Xuất sắc' : stu.academicLevel === 'GOOD' ? 'Khá' : stu.academicLevel === 'WEAK' ? 'Yếu / Mất gốc' : 'Trung bình'}</strong></div>
                        {stu.subjectsNeeded && (
                          <div>📝 Môn cần kèm: <strong className="text-slate-700 font-medium">{stu.subjectsNeeded}</strong></div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
                      <span className="text-slate-500">
                        Đang học: <strong className="text-indigo-600">{studentClasses.length} lớp</strong>
                      </span>
                      <Link
                        to="/client/children"
                        className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-0.5"
                      >
                        <span>Chi tiết con</span>
                        <ChevronRight size={13} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Modal: Hồ Sơ Gia Đình Phụ Huynh */}
        {profileModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
              
              {/* Modern Header */}
              <div className="px-6 py-4.5 bg-gradient-to-r from-slate-50 via-white to-indigo-50/40 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-xs">
                    <Settings size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-800 leading-tight">Hồ Sơ Gia Đình & Nơi Ở</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Cập nhật thông tin phụ huynh và địa chỉ đón gia sư</p>
                  </div>
                </div>
                <button
                  onClick={() => setProfileModalOpen(false)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleUpdateProfile} className="p-6 overflow-y-auto space-y-4 text-xs">
                {/* Group 1: Thông tin liên hệ */}
                <div className="space-y-3">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                      <User size={13} className="text-indigo-500" />
                      <span>Họ và Tên Phụ Huynh</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Nguyễn Văn A"
                      value={profForm.fullName}
                      onChange={(e) => setProfForm({ ...profForm, fullName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                        <Phone size={13} className="text-indigo-500" />
                        <span>Kênh Liên Hệ Ưu Tiên</span>
                      </label>
                      <select
                        value={profForm.preferredContactMethod}
                        onChange={(e) => setProfForm({ ...profForm, preferredContactMethod: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none"
                      >
                        <option value="CALL">Gọi điện thoại trực tiếp</option>
                        <option value="ZALO">Nhắn tin Zalo</option>
                        <option value="EMAIL">Gửi Email</option>
                      </select>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                        <Clock size={13} className="text-indigo-500" />
                        <span>Khung Giờ Nhận Cuộc Gọi</span>
                      </label>
                      <select
                        value={profForm.contactTimePref}
                        onChange={(e) => setProfForm({ ...profForm, contactTimePref: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none"
                      >
                        <option value="ANYTIME">Linh hoạt mọi lúc</option>
                        <option value="MORNING">Buổi sáng (8h - 11h30)</option>
                        <option value="AFTERNOON">Buổi chiều (14h - 17h)</option>
                        <option value="EVENING">Buổi tối (Sau 18h)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                      <Briefcase size={13} className="text-indigo-500" />
                      <span>Nghề Nghiệp / Cơ Quan</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Bác sĩ, Giáo viên, Kinh doanh tự do..."
                      value={profForm.occupation}
                      onChange={(e) => setProfForm({ ...profForm, occupation: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none"
                    />
                  </div>
                </div>

                {/* Group 2: Địa chỉ nơi ở */}
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <MapPin size={12} className="text-indigo-500" />
                    <span>Khu Vực & Địa Chỉ Dạy Kèm (Ưu tiên gợi ý gia sư gần nhà)</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Địa Chỉ Chi Tiết (Số nhà, Ngõ/Ngách, Tên đường) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Tòa R2 Chung cư Royal City, 72 Nguyễn Trãi"
                      value={profForm.address}
                      onChange={(e) => setProfForm({ ...profForm, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Quận / Huyện <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Cầu Giấy, Thanh Xuân, Đống Đa..."
                        value={profForm.district}
                        onChange={(e) => setProfForm({ ...profForm, district: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Tỉnh / Thành Phố <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Hà Nội, TP.HCM..."
                        value={profForm.province}
                        onChange={(e) => setProfForm({ ...profForm, province: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Group 3: Ghi chú */}
                <div className="space-y-1.5 pt-3 border-t border-slate-100">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                    <FileText size={13} className="text-indigo-500" />
                    <span>Lưu Ý Điều Kiện Gia Đình (Tùy chọn)</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Chung cư cần quẹt thẻ thang máy, nhà có thú cưng, cần gia sư kiên nhẫn..."
                    value={profForm.familyNotes}
                    onChange={(e) => setProfForm({ ...profForm, familyNotes: e.target.value })}
                    className="w-full p-3 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none resize-none"
                  />
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setProfileModalOpen(false)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Hủy Bỏ
                  </button>
                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold rounded-xl text-xs shadow-sm shadow-indigo-200 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {profileLoading ? (
                      <>
                        <RefreshCw size={13} className="animate-spin" />
                        <span>Đang lưu...</span>
                      </>
                    ) : (
                      <>
                        <Check size={14} />
                        <span>Lưu Thay Đổi</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 5. Modal: Sổ Nhật Ký Buổi Học (Class Journal Modal) */}
        {selectedClassForJournal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
              <div className="px-6 py-4.5 bg-gradient-to-r from-slate-50 via-white to-indigo-50/40 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-xs">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-800 leading-tight">
                      Sổ Nhật Ký: Môn {selectedClassForJournal.tutorRequest?.subject}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Học sinh: <strong className="text-slate-700">{selectedClassForJournal.student?.fullName}</strong> • Gia sư: <strong className="text-slate-700">{selectedClassForJournal.tutor?.fullName || 'Chờ điều phối'}</strong> • {parseInt(selectedClassForJournal.hourlyRate).toLocaleString()} đ/buổi
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedClassForJournal(null)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 text-xs">
                {/* Session Filter Tabs */}
                <div className="flex gap-1.5 border-b border-slate-100 pb-3">
                  {(['ALL', 'ATTENDED', 'CONFIRMED', 'SCHEDULED'] as const).map((tab) => {
                    const count = tab === 'ALL' ? sessions.length : sessions.filter((s) => s.status === tab).length;
                    const labels = { ALL: 'Tất cả', ATTENDED: 'Chờ duyệt', CONFIRMED: 'Đã hoàn thành', SCHEDULED: 'Lịch sắp tới' };
                    return (
                      <button
                        key={tab}
                        onClick={() => setSessionTab(tab)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          sessionTab === tab 
                            ? 'bg-indigo-600 text-white shadow-xs' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {labels[tab]} ({count})
                      </button>
                    );
                  })}
                </div>

                {sessionsLoading ? (
                  <div className="py-12 text-center text-slate-400 flex flex-col items-center gap-2">
                    <RefreshCw size={22} className="animate-spin text-indigo-600" />
                    <span className="font-medium text-xs">Đang tải các buổi học...</span>
                  </div>
                ) : sessions.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-150 text-slate-500 space-y-1">
                    <BookOpen size={28} className="mx-auto text-slate-300" />
                    <p className="font-medium">Chưa có buổi học nào được ghi nhận cho lớp này.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sessions
                      .filter((s) => (sessionTab === 'ALL' ? true : s.status === sessionTab))
                      .map((session, idx) => {
                        const schedDate = new Date(session.scheduledTime);
                        const isAttended = session.status === 'ATTENDED';
                        const isConfirmed = session.status === 'CONFIRMED';
                        const isDisputed = session.status === 'DISPUTED';

                        return (
                          <div
                            key={session.id}
                            className={`p-3.5 rounded-xl border transition-all ${
                              isAttended
                                ? 'bg-amber-50/50 border-amber-200 shadow-2xs'
                                : isConfirmed
                                ? 'bg-white border-slate-200/80'
                                : 'bg-slate-50/70 border-slate-200'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1.5">
                              <div>
                                <h5 className="font-semibold text-xs text-slate-800">
                                  Buổi #{sessions.length - idx} • {schedDate.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
                                </h5>
                                <p className="text-[11px] text-slate-400 mt-0.5">
                                  Giờ dạy: {schedDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>

                              <div className="flex items-center gap-1.5">
                                {isAttended && (
                                  <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 rounded-full text-[11px] font-semibold border border-amber-200">
                                    Chờ bạn duyệt
                                  </span>
                                )}
                                {isConfirmed && (
                                  <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[11px] font-semibold border border-emerald-200">
                                    Đã hoàn thành
                                  </span>
                                )}
                                {isDisputed && (
                                  <span className="px-2.5 py-0.5 bg-rose-100 text-rose-800 rounded-full text-[11px] font-semibold border border-rose-200">
                                    Đang khiếu nại
                                  </span>
                                )}
                              </div>
                            </div>

                            {session.tutorNotes && (
                              <div className="mt-2.5 p-2.5 bg-slate-50/80 rounded-lg border border-slate-100 text-xs text-slate-600">
                                <strong className="text-slate-800 font-semibold">Nhận xét gia sư: </strong>
                                <span>{session.tutorNotes}</span>
                              </div>
                            )}

                            {isAttended && (
                              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setDisputingSession(session)}
                                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                                >
                                  Khiếu Nại
                                </button>
                                <button
                                  onClick={() => setReviewingSession(session)}
                                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition-colors cursor-pointer"
                                >
                                  Duyệt & Đánh Giá
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 6. Modal: Yêu Cầu Đổi Gia Sư (Bảo Lưu Số Buổi) */}
        {warrantyModalClass && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100">
              <div className="px-6 py-4.5 bg-gradient-to-r from-rose-50/60 via-white to-slate-50 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-800 leading-tight">Yêu Cầu Đổi Gia Sư</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Bảo lưu 100% số buổi học còn lại sang gia sư thay thế</p>
                  </div>
                </div>
                <button
                  onClick={() => setWarrantyModalClass(null)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleWarrantySubmit} className="p-6 space-y-4 text-xs">
                <div className="p-3.5 bg-amber-50/70 rounded-xl border border-amber-200/80 space-y-1">
                  <div className="font-semibold text-amber-900">Quyền lợi bảo lưu 100% số buổi học:</div>
                  <div className="text-amber-800">
                    Lớp: <strong>{warrantyModalClass.tutorRequest?.subject}</strong> (Con: {warrantyModalClass.student?.fullName}).
                  </div>
                  <div className="text-amber-800">
                    Số buổi còn lại được bảo lưu trọn vẹn: <strong className="text-indigo-600 font-semibold">{warrantyModalClass.remainingSessions ?? 0} buổi</strong>.
                  </div>
                  <div className="text-[11px] text-slate-500 pt-1">
                    Trung tâm sẽ tiếp nhận lý do và nhanh chóng điều phối gia sư thay thế có phương pháp phù hợp hơn cho học sinh.
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1.5">Lý Do Đổi Gia Sư <span className="text-rose-500">*</span></label>
                  <select
                    value={warrantyReason}
                    onChange={(e) => setWarrantyReason(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-slate-800 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none font-medium"
                  >
                    <option value="Phương pháp giảng dạy chưa phù hợp với lực học của con">Phương pháp giảng dạy chưa phù hợp với lực học của con</option>
                    <option value="Gia sư thường xuyên đổi lịch hoặc đến muộn">Gia sư thường xuyên đổi lịch hoặc đến muộn</option>
                    <option value="Học sinh không hòa hợp tâm lý với gia sư">Học sinh không hòa hợp tâm lý với gia sư</option>
                    <option value="Cần đổi sang giáo viên có chuyên môn sâu hơn">Cần đổi sang giáo viên có chuyên môn sâu hơn</option>
                    <option value="Lý do khác">Lý do khác</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1.5">Ghi Chú Thêm Cho Trung Tâm</label>
                  <textarea
                    rows={3}
                    placeholder="Mô tả cụ thể mong muốn về gia sư mới..."
                    value={warrantyNotes}
                    onChange={(e) => setWarrantyNotes(e.target.value)}
                    className="w-full p-3 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-slate-800 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setWarrantyModalClass(null)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={warrantySubmitting}
                    className="px-5 py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-semibold rounded-xl text-xs shadow-sm shadow-rose-200 transition-all cursor-pointer"
                  >
                    {warrantySubmitting ? 'Đang gửi...' : 'Gửi Yêu Cầu Đổi Gia Sư'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 7. Modal: Duyệt Buổi Học & Đánh Giá Sao */}
        {reviewingSession && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl overflow-hidden border border-slate-100">
              <div className="px-5 py-4 bg-gradient-to-r from-amber-50/60 via-white to-slate-50 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <Star size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-800">Xác Nhận & Đánh Giá Buổi Học</h4>
                    <p className="text-[10px] text-slate-400">Xác nhận buổi dạy hoàn thành và chấm sao cho gia sư</p>
                  </div>
                </div>
                <button 
                  onClick={() => setReviewingSession(null)} 
                  className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleConfirmSessionSubmit} className="p-5 space-y-4 text-xs">
                <div className="text-center space-y-2">
                  <label className="block text-slate-700 font-semibold">Mức độ hài lòng buổi học:</label>
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setRatingScore(s)}
                        className="p-1 cursor-pointer transition-transform hover:scale-125"
                      >
                        <Star size={24} fill={s <= ratingScore ? '#f59e0b' : 'none'} className={s <= ratingScore ? 'text-amber-500' : 'text-slate-300'} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1.5">Lời Nhận Xét / Góp Ý</label>
                  <textarea
                    rows={3}
                    placeholder="Gia sư dạy nhiệt tình, con hiểu bài và tiến bộ..."
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    className="w-full p-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-slate-800 focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setReviewingSession(null)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 font-semibold rounded-xl text-xs cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-semibold rounded-xl text-xs shadow-sm shadow-emerald-200 cursor-pointer"
                  >
                    {reviewSubmitting ? 'Đang duyệt...' : 'Xác Nhận Buổi Học'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 8. Modal: Khiếu Nại Buổi Học */}
        {disputingSession && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl overflow-hidden border border-slate-100">
              <div className="px-5 py-4 bg-gradient-to-r from-rose-50/70 via-white to-slate-50 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <AlertTriangle size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-800">Gửi Khiếu Nại Buổi Học</h4>
                    <p className="text-[10px] text-slate-400">Phản ánh ca dạy sai lệch đến ban quản trị trung tâm</p>
                  </div>
                </div>
                <button 
                  onClick={() => setDisputingSession(null)} 
                  className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleDisputeSessionSubmit} className="p-5 space-y-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1.5">Lý Do Khiếu Nại <span className="text-rose-500">*</span></label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Gia sư không đến dạy, về sớm hơn giờ quy định, không giảng bài..."
                    value={disputeReasonText}
                    onChange={(e) => setDisputeReasonText(e.target.value)}
                    className="w-full p-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-rose-500 rounded-xl text-slate-800 focus:ring-2 focus:ring-rose-500/10 transition-all outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setDisputingSession(null)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 font-semibold rounded-xl text-xs cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={disputeSubmitting}
                    className="px-4 py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-semibold rounded-xl text-xs shadow-sm shadow-rose-200 cursor-pointer"
                  >
                    {disputeSubmitting ? 'Đang gửi...' : 'Gửi Khiếu Nại'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </PageTemplate>
  );
}
