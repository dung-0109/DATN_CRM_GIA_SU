import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { formatDate, toLocalDateKey, addDaysToDateKey } from '../../utils/date';
import {
  Calendar,
  UserCheck,
  Plus,
  MapPin,
  AlertTriangle,
  GraduationCap,
  Star,
  ArrowRight,
  ClipboardList,
  BookOpen,
  X,
  RefreshCw,
  Phone,
  ChevronRight,
  Settings,
  User,
  Briefcase,
  Clock,
  FileText,
  Check,
  CheckCircle2,
  Sparkles,
  BellRing,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageTemplate from '../../components/PageTemplate';
import toast from 'react-hot-toast';

const DAY_LABELS: Record<number, string> = {
  0: 'CN',
  2: 'T2',
  3: 'T3',
  4: 'T4',
  5: 'T5',
  6: 'T6',
  7: 'T7',
  8: 'CN',
};

export default function ClientPortal() {
  const { activeProfile, user } = useAuth();
  const isParent = activeProfile?.type === 'PARENT' || user?.role === 'PARENT';

  // Dữ liệu chính
  const [classes, setClasses] = useState<any[]>([]);
  const [tutorRequests, setTutorRequests] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [tutorLeaves, setTutorLeaves] = useState<any[]>([]);
  const [profileInfo, setProfileInfo] = useState<any>(null);
  const [parentStats, setParentStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Bộ lọc nhỏ cho danh sách lớp đang học trên tổng quan
  const [selectedStudentFilter, setSelectedStudentFilter] = useState('ALL');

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

  // Modal Sổ Nhật Ký Buổi Học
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

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (isParent) {
        const [profRes, statsRes, clsRes, reqsRes, stuRes, leavesRes] = await Promise.allSettled([
          api.get('/api/v1/crm/parent/profile'),
          api.get('/api/v1/crm/parent/stats'),
          api.get('/api/v1/crm/parent/classes'),
          api.get('/api/v1/tutor-requests/my'),
          api.get('/api/v1/students'),
          api.get('/api/v1/leaves'),
        ]);

        if (clsRes.status === 'fulfilled') setClasses(clsRes.value.data || []);
        if (reqsRes.status === 'fulfilled') setTutorRequests(reqsRes.value.data || []);
        if (stuRes.status === 'fulfilled') setStudents(stuRes.value.data || []);
        if (statsRes.status === 'fulfilled') setParentStats(statsRes.value.data);
        if (leavesRes.status === 'fulfilled') setTutorLeaves(leavesRes.value.data?.tutorLeaves || []);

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
      toast.error('Không thể đồng bộ dữ liệu tổng quan');
    } finally {
      setLoading(false);
    }
  }, [isParent]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const handleProfileUpdated = () => {
      fetchData();
    };
    window.addEventListener('parent-profile-updated', handleProfileUpdated);
    return () => window.removeEventListener('parent-profile-updated', handleProfileUpdated);
  }, [fetchData]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      await api.post('/api/v1/crm/parent/profile', profForm);
      toast.success('Đã cập nhật hồ sơ gia đình!');
      setProfileModalOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật hồ sơ thất bại');
    } finally {
      setProfileLoading(false);
    }
  };

  const openClassJournal = async (cls: any) => {
    setSelectedClassForJournal(cls);
    setSessionTab('ALL');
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

  const handleConfirmSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingSession) return;
    setReviewSubmitting(true);
    try {
      await api.post(`/api/v1/sessions/${reviewingSession.id}/confirm`, {
        rating: ratingScore,
        feedback: feedbackText || undefined,
      });
      toast.success('Đã xác nhận hoàn thành buổi học!');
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

  const handleDisputeSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputingSession || !disputeReasonText.trim()) return;
    setDisputeSubmitting(true);
    try {
      const res = await api.post(`/api/v1/sessions/${disputingSession.id}/dispute`, {
        reason: disputeReasonText,
      });
      toast.success(res.data.message || 'Đã gửi khiếu nại tới trung tâm!');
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

  // Lớp đang hoạt động (ưu tiên TEACHING, lọc theo học sinh nếu chọn)
  const activeTeachingClasses = useMemo(() => {
    return classes
      .filter((c) => c.status === 'TEACHING')
      .filter((c) => selectedStudentFilter === 'ALL' || c.studentId === selectedStudentFilter);
  }, [classes, selectedStudentFilter]);

  // Thống kê số buổi đã học trong tháng
  const sessionsThisMonth = useMemo(() => {
    const now = new Date();
    let count = 0;
    classes.forEach((cls) => {
      if (!Array.isArray(cls.sessions)) return;
      cls.sessions.forEach((s: any) => {
        if (s.status === 'CONFIRMED' || s.status === 'ATTENDED') {
          const d = new Date(s.scheduledTime);
          if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) count++;
        }
      });
    });
    return count;
  }, [classes]);

  // Danh sách lịch học sắp tới của tất cả các con (5 buổi gần nhất)
  const upcomingSessions = useMemo(() => {
    const nowMs = Date.now() - 2 * 60 * 60 * 1000;
    const list: Array<{
      id: string;
      scheduledTime: string;
      subject: string;
      studentName: string;
      tutorName: string;
      cls: any;
    }> = [];

    classes.forEach((cls) => {
      if (cls.status !== 'TEACHING' || !Array.isArray(cls.sessions)) return;
      cls.sessions.forEach((s: any) => {
        if (s.status === 'SCHEDULED' && new Date(s.scheduledTime).getTime() >= nowMs) {
          list.push({
            id: s.id,
            scheduledTime: s.scheduledTime,
            subject: cls.tutorRequest?.subject || 'Lớp học',
            studentName: cls.student?.fullName || 'Học sinh',
            tutorName: cls.tutor?.fullName || 'Gia sư',
            cls,
          });
        }
      });
    });

    return list
      .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())
      .slice(0, 5);
  }, [classes]);

  // Hàng đợi việc cần xử lý ngay (Action Queue)
  const actionItems = useMemo(() => {
    const items: Array<{
      id: string;
      tag: string;
      tagClass: string;
      title: string;
      desc: string;
      actionLabel: string;
      to?: string;
      onClick?: () => void;
    }> = [];

    tutorRequests.forEach((req) => {
      if (req.status === 'CANCELLED' || req.status === 'MATCHED') return;
      if (req.proposedTutorId && !req.clientApprovedAt && !req.depositPaid) {
        items.push({
          id: `approve-${req.id}`,
          tag: 'Duyệt gia sư',
          tagClass: 'bg-amber-100 text-amber-800',
          title: `${req.subject} (${req.grade}) — Bé ${req.student?.fullName}`,
          desc: `Trung tâm đề xuất gia sư ${req.proposedTutor?.fullName || 'phù hợp'}. Mời bạn xem hồ sơ & phản hồi.`,
          actionLabel: 'Xem & duyệt',
          to: '/client/requests',
        });
      } else if (req.proposedTutorId && req.depositPaid && !req.trialScheduleClient) {
        items.push({
          id: `trial-sched-${req.id}`,
          tag: 'Chọn lịch thử',
          tagClass: 'bg-indigo-100 text-indigo-800',
          title: `${req.subject} (${req.grade}) — GS ${req.proposedTutor?.fullName || ''}`,
          desc: 'Gia sư đã xác nhận nhận lớp. Hãy đề xuất ngày giờ buổi dạy thử đầu tiên.',
          actionLabel: 'Đề xuất lịch',
          to: '/client/requests',
        });
      } else if (req.proposedTutorId && req.trialCompleted && req.clientTrialPassed === null) {
        items.push({
          id: `trial-eval-${req.id}`,
          tag: 'Chốt lớp thử',
          tagClass: 'bg-emerald-100 text-emerald-800',
          title: `${req.subject} (${req.grade}) — GS ${req.proposedTutor?.fullName || ''}`,
          desc: 'Buổi dạy thử đã xong. Hãy gửi đánh giá để mở lớp chính thức hoặc đổi gia sư.',
          actionLabel: 'Đánh giá ngay',
          to: '/client/requests',
        });
      }
    });

    classes.forEach((cls) => {
      const pending = Array.isArray(cls.sessions)
        ? cls.sessions.filter((s: any) => s.status === 'ATTENDED')
        : [];
      if (pending.length > 0) {
        items.push({
          id: `confirm-sess-${cls.id}`,
          tag: 'Xác nhận buổi',
          tagClass: 'bg-sky-100 text-sky-800',
          title: `${cls.tutorRequest?.subject || 'Lớp học'} — Bé ${cls.student?.fullName}`,
          desc: `Có ${pending.length} buổi gia sư đã điểm danh & ghi nhật ký chờ bạn xác nhận.`,
          actionLabel: 'Xem nhật ký',
          onClick: () => openClassJournal(cls),
        });
      }
    });

    const pendingLeaves = tutorLeaves.filter((l) => l.status === 'PENDING');
    if (pendingLeaves.length > 0) {
      items.push({
        id: 'pending-tutor-leaves',
        tag: 'Dời lịch',
        tagClass: 'bg-rose-100 text-rose-800',
        title: `${pendingLeaves.length} đơn xin dời lịch từ gia sư`,
        desc: `Gia sư ${pendingLeaves[0]?.tutor?.fullName || ''} đề xuất buổi dạy bù mới chờ bạn duyệt.`,
        actionLabel: 'Duyệt lịch bù',
        to: '/client/leaves',
      });
    }

    return items;
  }, [tutorRequests, classes, tutorLeaves]);

  // Tóm tắt trạng thái các yêu cầu đang mở (chỉ hiện tối đa 3 dòng tóm tắt bên cột phải)
  const activePipelineRequests = useMemo(() => {
    return tutorRequests.filter((r) => r.status !== 'CANCELLED' && r.status !== 'MATCHED');
  }, [tutorRequests]);

  const isMissingField = (v?: string | null) => {
    const s = (v || '').trim();
    return !s || s.toLowerCase() === 'chưa cập nhật';
  };
  const isAddressMissing =
    profileInfo &&
    (isMissingField(profileInfo.address) ||
      isMissingField(profileInfo.district) ||
      isMissingField(profileInfo.province));

  const getMiniStageText = (req: any) => {
    if (req.proposedTutorId && req.trialCompleted && req.clientTrialPassed === false) return 'Chờ đổi gia sư mới';
    if (req.proposedTutorId && req.trialCompleted) return 'Chờ bạn đánh giá thử';
    if (req.proposedTutorId && req.depositPaid && req.trialScheduleClient) return 'Đang triển khai dạy thử';
    if (req.proposedTutorId && req.depositPaid) return 'Chờ bạn chọn lịch thử';
    if (req.proposedTutorId && req.clientApprovedAt) return 'Chờ gia sư xác nhận nhận lớp';
    if (req.proposedTutorId) return 'Chờ bạn duyệt gia sư';
    return 'Trung tâm đang ghép gia sư';
  };

  return (
    <PageTemplate
      title="Tổng Quan Học Tập Gia Đình"
      subtitle="Theo dõi việc cần xử lý, lịch học sắp tới và tiến độ các lớp của con"
      badge="Phụ Huynh"
    >
      <div className="w-full space-y-5 text-left font-sans text-slate-700">
        {/* 1. HERO WELCOME BANNER */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 p-5 sm:p-6 text-white shadow-sm">
          <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute right-20 -bottom-12 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />

          <div className="relative z-10 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-medium text-indigo-50">
              <Sparkles size={12} />
              <span>Không gian quản lý học tập gia đình</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              Xin chào, {profileInfo?.fullName || activeProfile?.name || 'Phụ huynh'}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-indigo-100">
              <span className="inline-flex items-center gap-1">
                <Phone size={12} />
                {profileInfo?.user?.phone || user?.phone || 'Chưa cập nhật SĐT'}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} />
                {!isMissingField(profileInfo?.district) && !isMissingField(profileInfo?.province)
                  ? `${profileInfo.district}, ${profileInfo.province}`
                  : 'Chưa cập nhật địa chỉ khu vực'}
              </span>
            </div>
          </div>
        </div>

        {/* 2. 4 KPI CARDS TINH GỌN */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Link
            to="/client/children"
            className="bg-white rounded-xl border border-slate-200/80 p-4 hover:border-indigo-300 transition-all shadow-sm flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <GraduationCap size={20} />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800 leading-none">
                  {parentStats?.studentsCount ?? students.length}
                </div>
                <div className="text-xs text-slate-500 mt-1">Hồ sơ con</div>
              </div>
            </div>
            <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
          </Link>

          <Link
            to="/client/requests"
            className="bg-white rounded-xl border border-slate-200/80 p-4 hover:border-amber-300 transition-all shadow-sm flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <ClipboardList size={20} />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800 leading-none">
                  {activePipelineRequests.length}
                </div>
                <div className="text-xs text-slate-500 mt-1">Yêu cầu đang ghép</div>
              </div>
            </div>
            <ChevronRight size={16} className="text-slate-300 group-hover:text-amber-600 transition-colors" />
          </Link>

          <Link
            to="/client/attendance"
            className="bg-white rounded-xl border border-slate-200/80 p-4 hover:border-emerald-300 transition-all shadow-sm flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800 leading-none">
                  {parentStats?.activeClassesCount ?? classes.filter((c) => c.status === 'TEACHING').length}
                </div>
                <div className="text-xs text-slate-500 mt-1">Lớp chính thức</div>
              </div>
            </div>
            <ChevronRight size={16} className="text-slate-300 group-hover:text-emerald-600 transition-colors" />
          </Link>

          <Link
            to="/client/attendance"
            className="bg-white rounded-xl border border-slate-200/80 p-4 hover:border-sky-300 transition-all shadow-sm flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <UserCheck size={20} />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800 leading-none">{sessionsThisMonth}</div>
                <div className="text-xs text-slate-500 mt-1">Buổi học tháng này</div>
              </div>
            </div>
            <ChevronRight size={16} className="text-slate-300 group-hover:text-sky-600 transition-colors" />
          </Link>
        </div>

        {/* Nhắc thiếu địa chỉ (chỉ hiện khi thiếu) */}
        {isAddressMissing && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-amber-900">
              <AlertTriangle className="text-amber-600 shrink-0" size={16} />
              <span>
                <strong>Chưa hoàn thiện địa chỉ nơi ở:</strong> Cập nhật quận/huyện để trung tâm gợi ý gia sư gần nhà chính xác hơn.
              </span>
            </div>
            <button
              onClick={() => setProfileModalOpen(true)}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold shrink-0 cursor-pointer"
            >
              Cập nhật
            </button>
          </div>
        )}

        {/* 3. BỐ CỤC CHÍNH 2 CỘT (8/12 Trái + 4/12 Phải) */}
        {loading ? (
          <div className="bg-white rounded-2xl p-14 text-center text-xs text-slate-400 flex flex-col items-center gap-2 border border-slate-200/80 shadow-sm">
            <RefreshCw size={22} className="animate-spin text-indigo-600" />
            <span>Đang tải tổng quan học tập...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* CỘT TRÁI (8/12): VIỆC CẦN LÀM & LỚP ĐANG HỌC */}
            <div className="lg:col-span-8 space-y-5">
              {/* Khối A: Việc cần bạn xử lý ngay */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                  <div className="flex items-center gap-2">
                    <BellRing size={16} className={actionItems.length > 0 ? 'text-indigo-600' : 'text-slate-400'} />
                    <h3 className="text-sm font-bold text-slate-800">Việc cần bạn xử lý</h3>
                    {actionItems.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[11px] font-bold">
                        {actionItems.length}
                      </span>
                    )}
                  </div>
                  <Link to="/client/requests" className="text-xs font-semibold text-indigo-600 hover:underline">
                    Tới Yêu cầu &rarr;
                  </Link>
                </div>

                {actionItems.length === 0 ? (
                  <div className="px-5 py-4 text-xs text-slate-500 flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                    <span>Hiện không có mục nào chờ bạn duyệt. Tất cả lịch học và yêu cầu đã được cập nhật.</span>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {actionItems.slice(0, 5).map((item) => (
                      <div
                        key={item.id}
                        className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${item.tagClass}`}>
                              {item.tag}
                            </span>
                            <span className="text-xs font-bold text-slate-800 truncate">{item.title}</span>
                          </div>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>

                        {item.to ? (
                          <Link
                            to={item.to}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shrink-0 inline-flex items-center gap-1 self-start sm:self-center"
                          >
                            <span>{item.actionLabel}</span>
                            <ArrowRight size={13} />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={item.onClick}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shrink-0 inline-flex items-center gap-1 self-start sm:self-center cursor-pointer"
                          >
                            <span>{item.actionLabel}</span>
                            <ArrowRight size={13} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Khối A2: Lịch học hôm nay & Ngày mai */}
              {(() => {
                const todayKey = toLocalDateKey(new Date());
                const tmrKey = addDaysToDateKey(todayKey, 1);

                const upcoming48h: any[] = [];
                classes.filter((c) => c.status === 'TEACHING').forEach((cls) => {
                  (cls.sessions || []).forEach((s: any) => {
                    const raw = s.scheduledTime || s.sessionDate;
                    if (!raw) return;
                    const k = toLocalDateKey(raw);
                    if ((k === todayKey || k === tmrKey) && s.status === 'SCHEDULED') {
                      upcoming48h.push({ ...s, classObj: cls, dateKey: k });
                    }
                  });
                });
                upcoming48h.sort((a, b) => new Date(a.scheduledTime || a.sessionDate).getTime() - new Date(b.scheduledTime || b.sessionDate).getTime());

                if (upcoming48h.length === 0) return null;
                return (
                  <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-sm overflow-hidden">
                    <div className="px-5 py-3 border-b border-indigo-100 bg-indigo-50/60 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-indigo-600" />
                        <h3 className="text-sm font-bold text-indigo-950">Lịch học hôm nay & ngày mai ({upcoming48h.length} ca)</h3>
                      </div>
                      <Link to="/client/attendance" className="text-xs font-bold text-indigo-600 hover:underline">
                        Xem thời khóa biểu &rarr;
                      </Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {upcoming48h.slice(0, 4).map((s) => (
                        <div key={s.id} className="px-5 py-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="text-xs font-bold text-slate-800">
                              <span className={`px-2 py-0.5 rounded text-[10px] mr-2 ${s.dateKey === todayKey ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`}>
                                {s.dateKey === todayKey ? 'Hôm nay' : 'Ngày mai'}
                              </span>
                              {s.classObj?.tutorRequest?.subject || 'Môn học'} — Bé {s.classObj?.student?.fullName}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              Gia sư: <strong>{s.classObj?.tutor?.fullName}</strong> • {formatDate(s.scheduledTime || s.sessionDate)}
                            </div>
                          </div>
                          <Link
                            to={`/client/attendance?sessionId=${s.id}`}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg shrink-0"
                          >
                            Chi tiết
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Khối B: Lớp học chính thức đang theo dõi (Compact & Tinh gọn) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/60">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Lớp học đang diễn ra</h3>
                    <p className="text-[11px] text-slate-400">Xem nhanh thời khóa biểu, gia sư và nhật ký buổi học</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {students.length > 1 && (
                      <select
                        value={selectedStudentFilter}
                        onChange={(e) => setSelectedStudentFilter(e.target.value)}
                        className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="ALL">Tất cả con ({students.length})</option>
                        {students.map((s) => (
                          <option key={s.id} value={s.id}>
                            Bé {s.fullName}
                          </option>
                        ))}
                      </select>
                    )}
                    <Link to="/client/attendance" className="text-xs font-semibold text-indigo-600 hover:underline">
                      Chi tiết lớp &rarr;
                    </Link>
                  </div>
                </div>

                {activeTeachingClasses.length === 0 ? (
                  <div className="p-8 text-center space-y-2.5">
                    <BookOpen size={34} className="mx-auto text-slate-300" />
                    <p className="text-xs font-semibold text-slate-700">Chưa có lớp học chính thức nào đang diễn ra</p>
                    <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                      Sau khi hoàn tất bước dạy thử và chốt lịch học chính thức, lớp học sẽ hiển thị tại đây.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {activeTeachingClasses.map((cls) => {
                      const clsSessions = Array.isArray(cls.sessions) ? cls.sessions : [];
                      const completedCount = clsSessions.filter(
                        (s: any) => s.status === 'CONFIRMED' || s.status === 'ATTENDED',
                      ).length;
                      const pendingCount = clsSessions.filter((s: any) => s.status === 'ATTENDED').length;
                      const schedulesText =
                        cls.classSchedules && cls.classSchedules.length > 0
                          ? cls.classSchedules
                              .map((sch: any) => `${DAY_LABELS[sch.dayOfWeek] || `T${sch.dayOfWeek}`} (${sch.slotStart})`)
                              .join(' • ')
                          : cls.tutorRequest?.scheduleNotes || 'Theo thỏa thuận';

                      return (
                        <div key={cls.id} className="p-5 hover:bg-slate-50/60 transition-colors space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-bold text-slate-800">
                                  {cls.tutorRequest?.subject || 'Lớp học'} ({cls.student?.grade || cls.tutorRequest?.grade})
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-semibold">
                                  Bé {cls.student?.fullName}
                                </span>
                                {pendingCount > 0 && (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                                    {pendingCount} buổi chờ duyệt
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span>
                                  Gia sư: <strong className="text-slate-700">{cls.tutor?.fullName || 'Chưa rõ'}</strong>
                                  {cls.tutor?.user?.phone ? ` (${cls.tutor.user.phone})` : ''}
                                </span>
                                <span>•</span>
                                <span className="text-emerald-700 font-semibold">
                                  {Number(cls.hourlyRate).toLocaleString('vi-VN')} đ/buổi
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => openClassJournal(cls)}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <BookOpen size={13} />
                                <span>Sổ nhật ký ({clsSessions.length})</span>
                              </button>
                              <Link
                                to="/client/attendance"
                                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
                              >
                                Đánh giá
                              </Link>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar size={12} className="text-indigo-500" />
                              <span>TKB: {schedulesText}</span>
                            </span>
                            <span>
                              Đã học: <strong className="text-slate-700">{completedCount} buổi</strong>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* CỘT PHẢI (4/12): LỊCH HỌC SẮP TỚI & PIPELINE TÌM GIA SƯ MINI */}
            <div className="lg:col-span-4 space-y-5">
              {/* Khối C: Lịch học sắp tới */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                  <div className="flex items-center gap-2">
                    <Calendar size={16} className="text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-800">Lịch học sắp tới</h3>
                  </div>
                  <Link to="/client/leaves" className="text-[11px] font-semibold text-indigo-600 hover:underline">
                    Báo nghỉ &rarr;
                  </Link>
                </div>

                {upcomingSessions.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 space-y-1">
                    <Clock size={26} className="mx-auto text-slate-300" />
                    <p>Chưa có buổi học nào được lên lịch sắp tới.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {upcomingSessions.map((item) => {
                      const d = new Date(item.scheduledTime);
                      return (
                        <div key={item.id} className="px-5 py-3 flex items-center gap-3 hover:bg-slate-50/70 transition-colors">
                          <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex flex-col items-center justify-center shrink-0">
                            <span className="text-[10px] font-semibold uppercase leading-none">
                              Th{d.getMonth() + 1}
                            </span>
                            <span className="text-sm font-bold leading-tight mt-0.5">{d.getDate()}</span>
                          </div>
                          <div className="min-w-0 flex-1 text-xs">
                            <div className="font-bold text-slate-800 truncate">
                              {item.subject} • {item.studentName}
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                              <span>{d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
                              <span>•</span>
                              <span className="truncate">GS {item.tutorName}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Khối D: Tóm tắt tiến trình tìm gia sư (Widget gọn, không show hết card) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                  <h3 className="text-sm font-bold text-slate-800">Tiến trình tìm gia sư</h3>
                  <Link to="/client/requests" className="text-[11px] font-semibold text-indigo-600 hover:underline">
                    Quản lý ({tutorRequests.length}) &rarr;
                  </Link>
                </div>

                {activePipelineRequests.length === 0 ? (
                  <div className="p-5 text-center space-y-2.5">
                    <p className="text-xs text-slate-500">Không có yêu cầu nào đang chờ ghép.</p>
                    <Link
                      to="/client/request-tutor"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg"
                    >
                      <Plus size={13} /> Tạo yêu cầu mới
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {activePipelineRequests.slice(0, 3).map((req) => (
                      <Link
                        key={req.id}
                        to="/client/requests"
                        className="px-5 py-3 flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
                      >
                        <div className="min-w-0 text-xs">
                          <div className="font-semibold text-slate-800 truncate">
                            {req.subject} ({req.grade}) — {req.student?.fullName}
                          </div>
                          <div className="text-[11px] text-indigo-600 font-medium mt-0.5 truncate">
                            {getMiniStageText(req)}
                          </div>
                        </div>
                        <ChevronRight size={15} className="text-slate-300 shrink-0" />
                      </Link>
                    ))}
                    {activePipelineRequests.length > 3 && (
                      <div className="px-5 py-2.5 bg-slate-50/50 text-center">
                        <Link to="/client/requests" className="text-[11px] font-semibold text-indigo-600 hover:underline">
                          Xem thêm {activePipelineRequests.length - 3} yêu cầu khác
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Khối E: Lối tắt Hồ sơ con (Gọn 1 dòng, không lặp card) */}
              <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <div className="font-bold text-slate-800">Hồ sơ các con ({students.length})</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[200px]">
                    {students.length > 0 ? students.map((s) => s.fullName).join(', ') : 'Chưa thêm hồ sơ con'}
                  </div>
                </div>
                <Link
                  to="/client/children"
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg shrink-0"
                >
                  Quản lý
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Hồ Sơ Gia Đình Phụ Huynh */}
        {profileModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
              <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                    <Settings size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-800">Hồ Sơ Gia Đình & Nơi Ở</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Cập nhật thông tin phụ huynh và địa chỉ dạy kèm</p>
                  </div>
                </div>
                <button
                  onClick={() => setProfileModalOpen(false)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleUpdateProfile} className="p-6 overflow-y-auto space-y-4 text-xs">
                <div>
                  <label className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1.5">
                    <User size={13} className="text-indigo-500" />
                    <span>Họ và Tên Phụ Huynh *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={profForm.fullName}
                    onChange={(e) => setProfForm({ ...profForm, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1.5">
                      <Phone size={13} className="text-indigo-500" />
                      <span>Kênh Liên Hệ Ưu Tiên</span>
                    </label>
                    <select
                      value={profForm.preferredContactMethod}
                      onChange={(e) => setProfForm({ ...profForm, preferredContactMethod: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    >
                      <option value="CALL">Gọi điện thoại trực tiếp</option>
                      <option value="ZALO">Nhắn tin Zalo</option>
                      <option value="EMAIL">Gửi Email</option>
                    </select>
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1.5">
                      <Clock size={13} className="text-indigo-500" />
                      <span>Khung Giờ Nhận Cuộc Gọi</span>
                    </label>
                    <select
                      value={profForm.contactTimePref}
                      onChange={(e) => setProfForm({ ...profForm, contactTimePref: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    >
                      <option value="ANYTIME">Linh hoạt mọi lúc</option>
                      <option value="MORNING">Buổi sáng (8h - 11h30)</option>
                      <option value="AFTERNOON">Buổi chiều (14h - 17h)</option>
                      <option value="EVENING">Buổi tối (Sau 18h)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1.5">
                    <Briefcase size={13} className="text-indigo-500" />
                    <span>Nghề Nghiệp</span>
                  </label>
                  <input
                    type="text"
                    value={profForm.occupation}
                    onChange={(e) => setProfForm({ ...profForm, occupation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none"
                  />
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Địa Chỉ Chi Tiết *</label>
                    <input
                      type="text"
                      required
                      value={profForm.address}
                      onChange={(e) => setProfForm({ ...profForm, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">Quận / Huyện *</label>
                      <input
                        type="text"
                        required
                        value={profForm.district}
                        onChange={(e) => setProfForm({ ...profForm, district: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">Tỉnh / Thành Phố *</label>
                      <input
                        type="text"
                        required
                        value={profForm.province}
                        onChange={(e) => setProfForm({ ...profForm, province: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1.5">
                    <FileText size={13} className="text-indigo-500" />
                    <span>Lưu Ý Điều Kiện Gia Đình</span>
                  </label>
                  <textarea
                    rows={2}
                    value={profForm.familyNotes}
                    onChange={(e) => setProfForm({ ...profForm, familyNotes: e.target.value })}
                    className="w-full p-3 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setProfileModalOpen(false)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 font-semibold rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Check size={14} />
                    <span>{profileLoading ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Sổ Nhật Ký Buổi Học */}
        {selectedClassForJournal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
              <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm text-slate-800">
                    Chi Tiết Lớp Học
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {selectedClassForJournal.tutorRequest?.subject} — Bé <strong>{selectedClassForJournal.student?.fullName}</strong> • Gia sư: <strong>{selectedClassForJournal.tutor?.fullName || 'Chưa rõ'}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setSelectedClassForJournal(null)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 text-xs">
                <div className="flex gap-1.5 border-b border-slate-100 pb-3">
                  {(['ALL', 'ATTENDED', 'CONFIRMED', 'SCHEDULED'] as const).map((tab) => {
                    const count = tab === 'ALL' ? sessions.length : sessions.filter((s) => s.status === tab).length;
                    const labels = {
                      ALL: 'Tất cả',
                      ATTENDED: 'Chờ xác nhận',
                      CONFIRMED: 'Đã hoàn thành',
                      SCHEDULED: 'Lịch sắp tới',
                    };
                    return (
                      <button
                        key={tab}
                        onClick={() => setSessionTab(tab)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          sessionTab === tab ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {labels[tab]} ({count})
                      </button>
                    );
                  })}
                </div>

                {sessionsLoading ? (
                  <div className="py-10 text-center text-slate-400">Đang tải...</div>
                ) : (
                  <div className="space-y-3">
                    {[...sessions]
                      .sort(
                        (a, b) =>
                          new Date(a.scheduledTime || 0).getTime() - new Date(b.scheduledTime || 0).getTime(),
                      )
                      .filter((s) => (sessionTab === 'ALL' ? true : s.status === sessionTab))
                      .map((session, idx) => {
                        const schedDate = new Date(session.scheduledTime);
                        const isAttended = session.status === 'ATTENDED';
                        const isConfirmed = session.status === 'CONFIRMED';
                        const isDisputed = session.status === 'DISPUTED';
                        const isCancelled =
                          session.status === 'CANCELLED' ||
                          session.status === 'CANCELLED_BY_TUTOR' ||
                          session.status === 'CANCELLED_BY_STUDENT';
                        return (
                          <div
                            key={session.id}
                            className={`p-3.5 rounded-xl border ${
                              isAttended
                                ? 'bg-amber-50/50 border-amber-200'
                                : isDisputed
                                ? 'bg-rose-50/50 border-rose-200'
                                : 'bg-white border-slate-200/80'
                            }`}
                          >
                            <div className="flex justify-between items-center gap-2">
                              <div className="font-semibold text-slate-800">
                                Buổi #{idx + 1} • {formatDate(schedDate)} (
                                {schedDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })})
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  isAttended
                                    ? 'bg-amber-100 text-amber-800'
                                    : isConfirmed
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : isDisputed
                                    ? 'bg-rose-100 text-rose-800'
                                    : isCancelled
                                    ? 'bg-slate-100 text-slate-500'
                                    : 'bg-sky-100 text-sky-700'
                                }`}
                              >
                                {isAttended
                                  ? 'Chờ xác nhận'
                                  : isConfirmed
                                  ? 'Đã hoàn thành'
                                  : isDisputed
                                  ? 'Đang khiếu nại'
                                  : isCancelled
                                  ? session.status === 'CANCELLED_BY_TUTOR'
                                    ? 'GS báo nghỉ'
                                    : 'HS báo nghỉ'
                                  : 'Sắp tới'}
                              </span>
                            </div>
                            {session.tutorNotes && (
                              <p className="mt-2 text-slate-600 italic bg-slate-50 p-2.5 rounded-lg">{session.tutorNotes}</p>
                            )}
                            {isAttended && (
                              <div className="mt-3 flex justify-end gap-2">
                                <button
                                  onClick={() => setDisputingSession(session)}
                                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-semibold cursor-pointer"
                                >
                                  Khiếu nại
                                </button>
                                <button
                                  onClick={() => setReviewingSession(session)}
                                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold cursor-pointer"
                                >
                                  Xác nhận buổi học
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

        {/* Modal: Xác nhận buổi học */}
        {reviewingSession && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-100 text-xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h4 className="font-bold text-sm text-slate-800">Xác nhận hoàn thành buổi học</h4>
                <button onClick={() => setReviewingSession(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleConfirmSessionSubmit} className="space-y-4">
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} type="button" onClick={() => setRatingScore(s)} className="p-1 cursor-pointer">
                      <Star size={24} fill={s <= ratingScore ? '#f59e0b' : 'none'} className={s <= ratingScore ? 'text-amber-500' : 'text-slate-300'} />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  placeholder="Nhận xét về buổi học..."
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewingSession(null)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold cursor-pointer"
                  >
                    {reviewSubmitting ? 'Đang lưu...' : 'Xác nhận'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Khiếu nại buổi học */}
        {disputingSession && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-100 text-xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h4 className="font-bold text-sm text-rose-700">Khiếu nại buổi học</h4>
                <button onClick={() => setDisputingSession(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleDisputeSessionSubmit} className="space-y-4">
                <textarea
                  rows={3}
                  required
                  placeholder="Nhập lý do khiếu nại buổi học..."
                  value={disputeReasonText}
                  onChange={(e) => setDisputeReasonText(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:border-rose-400"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDisputingSession(null)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={disputeSubmitting}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold cursor-pointer"
                  >
                    {disputeSubmitting ? 'Đang gửi...' : 'Gửi khiếu nại'}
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
