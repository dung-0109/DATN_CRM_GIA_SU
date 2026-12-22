import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  TrendingUp, Users, BookOpen, Wallet, RefreshCw, 
  ShieldAlert, LogOut, Search, Bell, Menu, User, LayoutGrid, List,
  FileCheck, CheckCircle2, XCircle, AlertTriangle, ExternalLink, Lock, Unlock,
  DollarSign, ArrowDownRight, ShieldCheck, Check, Star, MessageSquareQuote, 
  Download, Eye, Clock, Sparkles, Plus, AlertCircle, X, ChevronRight, ChevronLeft, HelpCircle,
  Edit, Filter, ArrowRight, UserCheck, Calendar, MapPin, Award, Phone, Mail, GraduationCap,
  Building2, ClipboardList, Layers, Printer, Upload, FileText, RotateCcw, Hand, EyeOff, ChevronDown
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/ConfirmModal';
import AnimatedStudyBackground from '../../components/AnimatedStudyBackground';
import ThemeToggle from '../../components/ThemeToggle';
import SecureImage from '../../components/SecureImage';
import AuditLogTab from './tabs/AuditLogTab';
import OverviewDashboard from './tabs/OverviewDashboard';
import { buildVietQrUrl } from '../../utils/vietqr';
import { formatDate } from '../../utils/date';

export default function AdminCRM() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isDashboard =
    location.pathname === '/admin' ||
    location.pathname === '/admin/' ||
    location.pathname === '/admin-crm' ||
    location.pathname === '/admin-crm/';

  const { user, activeProfile, logout } = useAuth();

  // 1 Dashboard + Core Subsystems + Audit Log (đồng bộ ?tab=...&sub=...&classId=...)
  const validAdminTabs = ['overview', 'users', 'pending-tutors', 'matching', 'classes', 'disputes', 'reports', 'audit-logs'] as const;
  type AdminTab = (typeof validAdminTabs)[number];
  const resolveAdminTab = (t: string | null): AdminTab =>
    t && (validAdminTabs as readonly string[]).includes(t) ? (t as AdminTab) : 'overview';

  const queryAdminTab = searchParams.get('tab');
  const queryAdminSub = searchParams.get('sub');
  const queryAdminClassId = searchParams.get('classId');

  const [activeTab, setActiveTabState] = useState<AdminTab>(() => resolveAdminTab(queryAdminTab));

  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab);
    const next = new URLSearchParams(searchParams);
    if (tab !== 'overview') next.set('tab', tab);
    else next.delete('tab');
    next.delete('sub');
    setSearchParams(next);
  };

  useEffect(() => {
    setActiveTabState(resolveAdminTab(queryAdminTab));
  }, [queryAdminTab]);

  // Sub-tabs for modules
  const [userSubTab, setUserSubTabState] = useState<'all' | 'tutors' | 'parents' | 'staff'>(() =>
    queryAdminTab === 'users' && (queryAdminSub === 'tutors' || queryAdminSub === 'parents' || queryAdminSub === 'staff')
      ? queryAdminSub
      : 'all',
  );
  const [matchingSubTab, setMatchingSubTabState] = useState<'requests' | 'refund-slips'>(() =>
    queryAdminTab === 'matching' && queryAdminSub === 'refund-slips' ? 'refund-slips' : 'requests',
  );
  const [disputeSubTab, setDisputeSubTabState] = useState<'reviews' | 'disputes' | 'warranty'>(() =>
    queryAdminTab === 'disputes' && (queryAdminSub === 'disputes' || queryAdminSub === 'warranty')
      ? queryAdminSub
      : 'reviews',
  );

  const setUserSubTab = (sub: 'all' | 'tutors' | 'parents' | 'staff') => {
    setUserSubTabState(sub);
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'users');
    if (sub !== 'all') next.set('sub', sub);
    else next.delete('sub');
    setSearchParams(next, { replace: true });
  };

  const setMatchingSubTab = (sub: 'requests' | 'refund-slips') => {
    setMatchingSubTabState(sub);
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'matching');
    if (sub !== 'requests') next.set('sub', sub);
    else next.delete('sub');
    setSearchParams(next, { replace: true });
  };

  const setDisputeSubTab = (sub: 'reviews' | 'disputes' | 'warranty') => {
    setDisputeSubTabState(sub);
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'disputes');
    if (sub !== 'reviews') next.set('sub', sub);
    else next.delete('sub');
    setSearchParams(next, { replace: true });
  };
  const [warrantyRequests, setWarrantyRequests] = useState<any[]>([]);

  const [triggering, setTriggering] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [tutors, setTutors] = useState<any[]>([]);
  const [pendingTutors, setPendingTutors] = useState<any[]>([]);
  const [parents, setParents] = useState<any[]>([]);
  const [tutorRequests, setTutorRequests] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [refundSlips, setRefundSlips] = useState<any[]>([]);
  const [disputesList, setDisputesList] = useState<any[]>([]);
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [escrowStats, setEscrowStats] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminNotifOpen, setAdminNotifOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [accountInfoOpen, setAccountInfoOpen] = useState(false);
  const avatarMenuRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) {
        setAvatarMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAvatarMenuOpen(false);
    };
    if (avatarMenuOpen) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleEsc);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [avatarMenuOpen]);
  
  // Pagination & Filtering States
  const [userPage, setUserPage] = useState(1);
  const [tutorPage, setTutorPage] = useState(1);
  const [parentPage, setParentPage] = useState(1);
  const [requestPage, setRequestPage] = useState(1);
  const [classPage, setClassPage] = useState(1);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewStarFilter, setReviewStarFilter] = useState<'ALL' | '5' | '4' | '3' | 'LOW'>('ALL');
  const [reviewStatusFilter, setReviewStatusFilter] = useState<'ALL' | 'VISIBLE' | 'HIDDEN' | 'UNREPLIED' | 'REPLIED'>('ALL');
  const [reviewSortBy, setReviewSortBy] = useState<'NEWEST' | 'OLDEST' | 'LOWEST' | 'HIGHEST'>('NEWEST');
  const [reviewViewMode, setReviewViewMode] = useState<'table' | 'cards'>('table');
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewDetail, setReviewDetail] = useState<any | null>(null);
  const [kycPage, setKycPage] = useState(1);
  const [kycTypeFilter, setKycTypeFilter] = useState<'ALL' | 'TEACHER' | 'STUDENT'>('ALL');
  const [kycSearch, setKycSearch] = useState('');
  const [kycInspectTutor, setKycInspectTutor] = useState<any | null>(null);
  const [kycRevealedIds, setKycRevealedIds] = useState<Record<string, boolean>>({});
  const [requestPriorityFilter, setRequestPriorityFilter] = useState<'ALL' | 'OVERDUE_NEW' | 'HAS_APPLICANTS' | 'PENDING_VERDICT' | 'OVERDUE_DEPOSIT'>('ALL');
  const [slipPage, setSlipPage] = useState(1);
  const [slipStatusFilter, setSlipStatusFilter] = useState<'ALL' | 'PENDING_TRANSFER' | 'TRANSFERRED' | 'COMPLETED' | 'DISPUTED'>('ALL');
  const [slipSearch, setSlipSearch] = useState('');
  const [disputeListPage, setDisputeListPage] = useState(1);
  const [warrantyPage, setWarrantyPage] = useState(1);
  
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');
  const [kycStatusFilter, setKycStatusFilter] = useState<string>('PENDING_REVIEW');
  const [requestStatusFilter, setRequestStatusFilter] = useState('ALL');
  const [classStatusFilter, setClassStatusFilter] = useState('ALL');
  const [classViewMode, setClassViewMode] = useState<'kanban' | 'table'>('table');
  const [pageSize, setPageSize] = useState(10);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setUserPage(1);
    setTutorPage(1);
    setParentPage(1);
    setRequestPage(1);
    setClassPage(1);
    setReviewPage(1);
    setKycPage(1);
    setSlipPage(1);
    setDisputeListPage(1);
    setWarrantyPage(1);
  };

  // Modals States
  const [confirmModal, setConfirmModal] = useState<{isOpen: boolean, title: string, message: string, onConfirm: () => void, isDestructive?: boolean}>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  // Lock User Modal (BR-ADM-01: Bắt buộc nhập lý do khóa - UC-ADM-05)
  const [lockModal, setLockModal] = useState<{
    isOpen: boolean;
    userId: string;
    userName: string;
    isTutor: boolean;
    reason: string;
  }>({
    isOpen: false,
    userId: '',
    userName: '',
    isTutor: true,
    reason: '',
  });

  // Add User Modal (UC-ADM-03)
  const [addUserModal, setAddUserModal] = useState<{
    isOpen: boolean;
    role: 'TUTOR' | 'PARENT' | 'ADMIN';
  }>({
    isOpen: false,
    role: 'TUTOR'
  });
  const [newUserForm, setNewUserForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    role: 'TUTOR',
    address: '',
    qualification: '',
    occupation: ''
  });
  const [isAddingUser, setIsAddingUser] = useState(false);

  // Edit User Modal (UC-ADM-04)
  const [editUserModal, setEditUserModal] = useState<{
    isOpen: boolean;
    user: any | null;
    fullName: string;
    phone: string;
    email: string;
    role: string;
    isActive: boolean;
    address?: string;
    qualification?: string;
    occupation?: string;
  }>({
    isOpen: false,
    user: null,
    fullName: '',
    phone: '',
    email: '',
    role: 'PARENT',
    isActive: true,
  });
  const [isEditingUser, setIsEditingUser] = useState(false);

  // Review Tutor Profile Modal (UC-ADM-08..10)
  const [reviewTutorModal, setReviewTutorModal] = useState<{
    isOpen: boolean;
    tutor: any | null;
    status: 'APPROVED' | 'REJECTED' | 'NEED_UPDATE';
    reason: string;
  }>({
    isOpen: false,
    tutor: null,
    status: 'APPROVED',
    reason: '',
  });

  // Tutor Detail Modal (UC-ADM-07)
  const [tutorDetailModal, setTutorDetailModal] = useState<{
    isOpen: boolean;
    tutor: any | null;
  }>({
    isOpen: false,
    tutor: null,
  });

  // Suggest Tutor Matching Modal (UC-ADM-12)
  const [suggestModal, setSuggestModal] = useState<{
    isOpen: boolean;
    request: any | null;
    candidates: any[];
    loading: boolean;
    proposingId: string | null;
  }>({
    isOpen: false,
    request: null,
    candidates: [],
    loading: false,
    proposingId: null,
  });

  // Class Detail 360° Modal (UC-ADM-15)
  const [classDetailModal, setClassDetailModal] = useState<{
    isOpen: boolean;
    classData: any | null;
    loading: boolean;
  }>({
    isOpen: false,
    classData: null,
    loading: false,
  });

  // Transfer Refund Slip Modal (UC-ADM-13)
  const [transferModal, setTransferModal] = useState<{
    isOpen: boolean;
    slip: any | null;
    transferRefCode: string;
    receiptUrl: string;
  }>({
    isOpen: false,
    slip: null,
    transferRefCode: '',
    receiptUrl: '',
  });

  // Resolve Dispute Modal (UC-ADM-13)
  const [disputeModal, setDisputeModal] = useState<{
    isOpen: boolean;
    slip: any | null;
    resolutionNote: string;
    action: 'RESOLVED_SUCCESS' | 'CANCELLED';
  }>({
    isOpen: false,
    slip: null,
    resolutionNote: '',
    action: 'RESOLVED_SUCCESS',
  });

  // Trial Verdict Modal (Phân xử dạy thử không đạt)
  const [verdictModal, setVerdictModal] = useState<{
    isOpen: boolean;
    request: any | null;
    verdict: 'FAILED_NO_FAULT' | 'FAILED_TUTOR_FAULT';
    note: string;
  }>({
    isOpen: false,
    request: null,
    verdict: 'FAILED_NO_FAULT',
    note: '',
  });
  const [submittingVerdict, setSubmittingVerdict] = useState(false);
  const [rematchingId, setRematchingId] = useState<string | null>(null);

  // Change Password Modal for Admin/Staff
  const [changePwdModal, setChangePwdModal] = useState({
    isOpen: false,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    loading: false,
  });

  // Review Response Modal (UC-ADM-16)
  const [reviewReplyModal, setReviewReplyModal] = useState<{
    isOpen: boolean;
    reviewId: string;
    parentName?: string;
    response: string;
  }>({
    isOpen: false,
    reviewId: '',
    parentName: '',
    response: '',
  });

  // Image Preview Modal
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // --- FILTERS & COMPUTATIONS ---
  const filteredUsers = allUsers.filter(u => {
    const q = searchQuery.toLowerCase();
    const matchSearch = (u.fullName || '').toLowerCase().includes(q) || 
                        (u.phone || '').includes(q) || 
                        (u.email || '').toLowerCase().includes(q);
    const matchRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
    const matchStatus = userStatusFilter === 'ALL' || 
                        (userStatusFilter === 'ACTIVE' && u.isActive) || 
                        (userStatusFilter === 'BLOCKED' && !u.isActive);
    return matchSearch && matchRole && matchStatus;
  });

  const filteredTutors = tutors.filter(t => {
    const q = searchQuery.toLowerCase();
    const matchSearch = (t.fullName || '').toLowerCase().includes(q) || (t.user?.phone || '').includes(q);
    const matchStatus = userStatusFilter === 'ALL' || 
                        (userStatusFilter === 'ACTIVE' && t.user?.isActive !== false && t.status !== 'BANNED') || 
                        (userStatusFilter === 'BLOCKED' && (t.user?.isActive === false || t.status === 'BANNED'));
    return matchSearch && matchStatus;
  });

  const filteredParents = parents.filter(p => {
    const q = searchQuery.toLowerCase();
    const matchSearch = (p.fullName || '').toLowerCase().includes(q) || (p.user?.phone || '').includes(q);
    const matchStatus = userStatusFilter === 'ALL' || 
                        (userStatusFilter === 'ACTIVE' && p.user?.isActive !== false) || 
                        (userStatusFilter === 'BLOCKED' && p.user?.isActive === false);
    return matchSearch && matchStatus;
  });

  const filteredRequests = tutorRequests.filter(r => {
    const q = searchQuery.trim().toLowerCase();
    const matchSearch = !q ||
                        (r.id || '').toLowerCase().includes(q) ||
                        (r.subject || '').toLowerCase().includes(q) ||
                        (r.grade || '').toLowerCase().includes(q) ||
                        (r.parent?.fullName || '').toLowerCase().includes(q) ||
                        (r.student?.fullName || '').toLowerCase().includes(q) ||
                        (r.proposedTutor?.fullName || '').toLowerCase().includes(q) ||
                        (r.address || '').toLowerCase().includes(q);
    const matchStatus = requestStatusFilter === 'ALL' || r.status === requestStatusFilter;
    const nowMs = Date.now();
    const createdMs = r.createdAt ? new Date(r.createdAt).getTime() : nowMs;
    const approvedMs = r.clientApprovedAt ? new Date(r.clientApprovedAt).getTime() : null;
    const isNewOver24h = r.status === 'NEW' && !r.proposedTutorId && nowMs - createdMs > 24 * 3600 * 1000;
    const isDepositOver24h = Boolean(approvedMs) && !r.depositPaid && r.status !== 'CANCELLED' && nowMs - (approvedMs || nowMs) > 24 * 3600 * 1000;
    const hasApplicants = (r.classApplications?.length || 0) > 0 && !r.proposedTutorId;
    const pendingVerdict = Boolean(r.trialCompleted && r.clientTrialPassed === false && !r.adminTrialVerdict);
    const matchPriority =
      requestPriorityFilter === 'ALL' ||
      (requestPriorityFilter === 'OVERDUE_NEW' && isNewOver24h) ||
      (requestPriorityFilter === 'HAS_APPLICANTS' && hasApplicants) ||
      (requestPriorityFilter === 'PENDING_VERDICT' && pendingVerdict) ||
      (requestPriorityFilter === 'OVERDUE_DEPOSIT' && isDepositOver24h);
    return matchSearch && matchStatus && matchPriority;
  });

  const filteredClasses = classes.filter(c => {
    const q = searchQuery.toLowerCase();
    const matchSearch = (c.id || '').includes(q) || 
                        (c.student?.fullName || '').toLowerCase().includes(q) || 
                        (c.parent?.fullName || '').toLowerCase().includes(q) || 
                        (c.tutor?.fullName || '').toLowerCase().includes(q) || 
                        (c.tutorRequest?.subject || '').toLowerCase().includes(q);
    const matchStatus = classStatusFilter === 'ALL' || c.status === classStatusFilter;
    return matchSearch && matchStatus;
  });

  // Paginated Data
  const paginatedUsers = filteredUsers.slice((userPage - 1) * pageSize, userPage * pageSize);
  const paginatedTutors = filteredTutors.slice((tutorPage - 1) * pageSize, tutorPage * pageSize);
  const paginatedParents = filteredParents.slice((parentPage - 1) * pageSize, parentPage * pageSize);
  const paginatedRequests = filteredRequests.slice((requestPage - 1) * pageSize, requestPage * pageSize);
  const paginatedClasses = filteredClasses.slice((classPage - 1) * pageSize, classPage * pageSize);

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const totalTutorPages = Math.max(1, Math.ceil(filteredTutors.length / pageSize));
  const totalParentPages = Math.max(1, Math.ceil(filteredParents.length / pageSize));
  const totalRequestPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
  const totalClassPages = Math.max(1, Math.ceil(filteredClasses.length / pageSize));

  const handleTabClick = (tab: typeof activeTab) => {
    setActiveTab(tab);
    handleSearchChange('');
    if (!isDashboard) {
      navigate('/admin');
    }
  };

  // --- DATA FETCHING METHODS ---
  const fetchStats = async () => {
    try {
      const [statsRes, escrowRes] = await Promise.all([
        api.get('/api/v1/crm/stats').catch(() => ({ data: null })),
        api.get('/api/v1/crm/stats/escrow-revenue').catch(() => ({ data: null })),
      ]);
      setStats(statsRes.data);
      setEscrowStats(escrowRes.data);
    } catch (err) {
      console.error('Không thể tải số liệu tổng quan', err);
    }
  };

  const fetchOverviewSnapshot = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchStats(),
        api.get('/api/v1/crm/tutors').then((r) => setTutors(r.data || [])).catch(() => {}),
        api.get('/api/v1/crm/tutors/pending?status=PENDING_REVIEW').then((r) => setPendingTutors(r.data || [])).catch(() => {}),
        api.get('/api/v1/crm/parents').then((r) => setParents(r.data || [])).catch(() => {}),
        api.get('/api/v1/matching/requests').then((r) => setTutorRequests(r.data || [])).catch(() => {}),
        api.get('/api/v1/crm/classes').then((r) => setClasses(r.data || [])).catch(() => {}),
        api.get('/api/v1/finance/refund-slips').then((r) => setRefundSlips(r.data || [])).catch(() => {}),
        api.get('/api/v1/sessions/disputes').then((r) => setDisputesList(r.data || [])).catch(() => {}),
        api.get('/api/v1/finance/warranty-requests').then((r) => setWarrantyRequests(r.data || [])).catch(() => {}),
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverviewSnapshot();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/crm/users');
      setAllUsers(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách người dùng', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTutors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/crm/tutors');
      setTutors(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách gia sư', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingTutors = async (status = kycStatusFilter) => {
    setLoading(true);
    try {
      const res = await api.get(`/api/v1/crm/tutors/pending?status=${status}`);
      setPendingTutors(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách hồ sơ gia sư KYC', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchParents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/crm/parents');
      setParents(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách phụ huynh', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTutorRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/matching/requests');
      setTutorRequests(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách yêu cầu ghép lớp', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/crm/classes');
      setClasses(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách lớp học', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRefundSlips = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/finance/refund-slips');
      setRefundSlips(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách phiếu hoàn cọc', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDisputesAndReviews = async () => {
    setLoading(true);
    try {
      const [dispRes, revRes, warRes] = await Promise.all([
        api.get('/api/v1/sessions/disputes').catch(() => ({ data: [] })),
        api.get('/api/v1/crm/reviews').catch(() => ({ data: [] })),
        api.get('/api/v1/finance/warranty-requests').catch(() => ({ data: [] })),
      ]);
      setDisputesList(dispRes.data || []);
      setReviewsList(revRes.data || []);
      setWarrantyRequests(warRes.data || []);
    } catch (err) {
      console.error('Lỗi tải khiếu nại & đánh giá', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
      fetchTutors();
      fetchParents();
    } else if (activeTab === 'pending-tutors') {
      fetchPendingTutors(kycStatusFilter);
    } else if (activeTab === 'matching') {
      fetchTutorRequests();
      fetchRefundSlips();
      fetchTutors();
    } else if (activeTab === 'classes') {
      fetchClasses();
    } else if (activeTab === 'disputes') {
      fetchDisputesAndReviews();
    } else if (activeTab === 'reports') {
      fetchStats();
      fetchClasses();
      fetchTutors();
      fetchParents();
    }
  }, [activeTab]);

  // --- ACTIONS: USER MANAGEMENT (UC-ADM-01..05) ---
  const handleOpenAddUser = (role: typeof addUserModal.role = 'TUTOR') => {
    setAddUserModal({ isOpen: true, role });
    setNewUserForm({
      fullName: '',
      phone: '',
      email: '',
      password: '',
      role,
      address: '',
      qualification: '',
      occupation: '',
    });
  };

  const handleAddUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.password || newUserForm.password.trim().length < 6) {
      toast.error('Vui lòng nhập mật khẩu khởi tạo tối thiểu 6 ký tự!');
      return;
    }
    setIsAddingUser(true);
    try {
      await api.post('/api/v1/crm/users', {
        fullName: newUserForm.fullName.trim(),
        phone: newUserForm.phone.trim(),
        email: newUserForm.email?.trim() || undefined,
        password: newUserForm.password.trim(),
        role: newUserForm.role,
        address: newUserForm.address?.trim() || undefined,
        qualification: newUserForm.qualification?.trim() || undefined,
        occupation: newUserForm.occupation?.trim() || undefined,
      });
      toast.success(`Đã tạo tài khoản ${newUserForm.fullName} (${newUserForm.role}) thành công!`);
      setAddUserModal({ isOpen: false, role: 'TUTOR' });
      fetchUsers();
      fetchTutors();
      fetchParents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Tạo tài khoản thất bại');
    } finally {
      setIsAddingUser(false);
    }
  };

  const handleOpenEditUser = (user: any) => {
    setEditUserModal({
      isOpen: true,
      user,
      fullName: user.fullName || '',
      phone: user.phone || user.user?.phone || '',
      email: user.email || user.user?.email || '',
      role: user.role || 'PARENT',
      isActive: user.isActive !== undefined ? user.isActive : (user.user?.isActive !== false),
      address: user.parentProfile?.address || user.address || '',
      qualification: user.tutorProfile?.qualification || user.qualification || '',
      occupation: user.tutorProfile?.occupation || user.occupation || '',
    });
  };

  const handleEditUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUserModal.user) return;
    setIsEditingUser(true);
    try {
      const targetId = editUserModal.user.userId || editUserModal.user.id;
      await api.put(`/api/v1/crm/users/${targetId}`, {
        fullName: editUserModal.fullName.trim(),
        phone: editUserModal.phone.trim(),
        email: editUserModal.email?.trim() || undefined,
        role: editUserModal.role,
        isActive: editUserModal.isActive,
        address: editUserModal.address?.trim() || undefined,
        qualification: editUserModal.qualification?.trim() || undefined,
        occupation: editUserModal.occupation?.trim() || undefined,
      });
      toast.success('Đã cập nhật thông tin tài khoản thành công!');
      setEditUserModal(prev => ({ ...prev, isOpen: false, user: null }));
      fetchUsers();
      fetchTutors();
      fetchParents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật tài khoản thất bại');
    } finally {
      setIsEditingUser(false);
    }
  };

  // BR-ADM-01: Khóa tài khoản bắt buộc nhập lý do (UC-ADM-05)
  const handleOpenLockModal = (user: any, name: string, isTutor: boolean) => {
    setLockModal({
      isOpen: true,
      userId: user?.id || user?.userId,
      userName: name,
      isTutor,
      reason: '',
    });
  };

  const handleConfirmLock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lockModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do khóa tài khoản (bắt buộc theo BR-ADM-01)!');
      return;
    }
    try {
      await api.post(`/api/v1/crm/users/${lockModal.userId}/lock`, {
        lockReason: lockModal.reason.trim(),
      });
      toast.success(`Đã khóa tài khoản ${lockModal.userName} thành công!`);
      setLockModal({ isOpen: false, userId: '', userName: '', isTutor: true, reason: '' });
      fetchUsers();
      fetchTutors();
      fetchParents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Khóa tài khoản thất bại');
    }
  };

  const handleUnlockUser = async (userId: string, userName: string) => {
    try {
      await api.post(`/api/v1/crm/users/${userId}/unlock`);
      toast.success(`Đã mở khóa tài khoản ${userName}!`);
      fetchUsers();
      fetchTutors();
      fetchParents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Mở khóa tài khoản thất bại');
    }
  };

  // --- ACTIONS: KYC TUTOR REVIEW (UC-ADM-06..10) ---
  const handleFilterKycStatus = (status: string) => {
    setKycStatusFilter(status);
    fetchPendingTutors(status);
  };

  const handleSubmitReviewTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTutorModal.tutor) return;
    if (reviewTutorModal.status !== 'APPROVED' && !reviewTutorModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do từ chối hoặc yêu cầu bổ sung!');
      return;
    }
    try {
      await api.post(`/api/v1/crm/tutors/${reviewTutorModal.tutor.id}/review`, {
        status: reviewTutorModal.status,
        notes: reviewTutorModal.reason.trim() || undefined,
      });
      toast.success(
        reviewTutorModal.status === 'APPROVED' 
          ? 'Đã phê duyệt hồ sơ và cấp huy hiệu xác thực cho gia sư!' 
          : reviewTutorModal.status === 'NEED_UPDATE'
          ? 'Đã gửi yêu cầu bổ sung tài liệu cho gia sư!'
          : 'Đã từ chối hồ sơ gia sư!'
      );
      setReviewTutorModal({ isOpen: false, tutor: null, status: 'APPROVED', reason: '' });
      fetchPendingTutors();
      fetchTutors();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thao tác duyệt hồ sơ thất bại');
    }
  };

  // --- ACTIONS: MATCHING & PROPOSE TUTOR (UC-ADM-11..12) ---
  const handleOpenSuggestModal = async (request: any) => {
    setSuggestModal({
      isOpen: true,
      request,
      candidates: [],
      loading: true,
      proposingId: null,
    });
    try {
      const res = await api.get(`/api/v1/matching/requests/${request.id}/suggest`);
      setSuggestModal(prev => ({ ...prev, candidates: res.data || [], loading: false }));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể tải gợi ý gia sư');
      setSuggestModal(prev => ({ ...prev, loading: false }));
    }
  };

  const handleProposeTutorSubmit = async (tutorId: string, tutorName: string) => {
    if (!suggestModal.request) return;
    setSuggestModal(prev => ({ ...prev, proposingId: tutorId }));
    try {
      const res = await api.post(`/api/v1/matching/requests/${suggestModal.request.id}/propose`, { tutorId });
      toast.success(res.data?.message || `Đã đề xuất gia sư ${tutorName} cho Phụ huynh duyệt!`);
      setSuggestModal(prev => ({ ...prev, isOpen: false, request: null, candidates: [], proposingId: null }));
      fetchTutorRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Đề xuất gia sư thất bại');
      setSuggestModal(prev => ({ ...prev, proposingId: null }));
    }
  };

  // --- ACTIONS: REFUND SLIPS (UC-ADM-13) ---
  const handleConfirmTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferModal.slip || !transferModal.transferRefCode.trim()) {
      toast.error('Vui lòng nhập mã giao dịch ngân hàng!');
      return;
    }
    try {
      await api.post(`/api/v1/finance/refund-slips/${transferModal.slip.id}/transfer`, {
        transferTxCode: transferModal.transferRefCode.trim(),
        receiptImageUrl: transferModal.receiptUrl.trim() || undefined,
      });
      toast.success('Đã xác nhận chuyển tiền! Phiếu chuyển sang chờ gia sư xác nhận.');
      setTransferModal({ isOpen: false, slip: null, transferRefCode: '', receiptUrl: '' });
      fetchRefundSlips();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật chuyển khoản thất bại');
    }
  };

  const handleUploadReceiptFile = async (file: File) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Chỉ chấp nhận ảnh biên lai JPG, PNG hoặc WEBP');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Dung lượng ảnh tối đa là 5MB');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/api/v1/uploads/receipt', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setTransferModal((prev) => ({ ...prev, receiptUrl: res.data.url }));
      toast.success('Đã tải lên ảnh biên lai chuyển khoản!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Tải lên ảnh biên lai thất bại');
    }
  };

  const handleResolveDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeModal.slip || !disputeModal.resolutionNote.trim()) {
      toast.error('Vui lòng nhập biên bản xử lý khiếu nại!');
      return;
    }
    try {
      await api.post(`/api/v1/finance/refund-slips/${disputeModal.slip.id}/resolve-dispute`, {
        resolution: disputeModal.action === 'RESOLVED_SUCCESS' ? 'RESOLVED' : 'RETRY',
        note: disputeModal.resolutionNote.trim(),
      });
      toast.success('Đã giải quyết khiếu nại phiếu hoàn cọc!');
      setDisputeModal({ isOpen: false, slip: null, resolutionNote: '', action: 'RESOLVED_SUCCESS' });
      fetchRefundSlips();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xử lý khiếu nại thất bại');
    }
  };

  // --- ACTIONS: CLASS DETAIL 360° (UC-ADM-14..15) ---
  const handleOpenClassDetail = async (classId: string, syncUrl = true) => {
    if (syncUrl) {
      const next = new URLSearchParams(searchParams);
      next.set('classId', classId);
      setSearchParams(next);
    }
    setClassDetailModal({ isOpen: true, classData: null, loading: true });
    try {
      const res = await api.get(`/api/v1/crm/classes/${classId}/full-history`);
      setClassDetailModal({ isOpen: true, classData: res.data, loading: false });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể tải chi tiết lớp học');
      setClassDetailModal({ isOpen: false, classData: null, loading: false });
      if (syncUrl) {
        const next = new URLSearchParams(searchParams);
        next.delete('classId');
        setSearchParams(next, { replace: true });
      }
    }
  };

  const handleCloseClassDetail = () => {
    setClassDetailModal({ isOpen: false, classData: null, loading: false });
    if (searchParams.has('classId')) {
      const next = new URLSearchParams(searchParams);
      next.delete('classId');
      setSearchParams(next, { replace: true });
    }
  };

  // Đồng bộ ?classId=... -> modal chi tiết lớp 360° (hỗ trợ F5 & nút Back)
  useEffect(() => {
    if (queryAdminClassId) {
      if (classDetailModal.classData?.id !== queryAdminClassId && !classDetailModal.loading) {
        handleOpenClassDetail(queryAdminClassId, false);
      }
    } else if (classDetailModal.isOpen) {
      setClassDetailModal({ isOpen: false, classData: null, loading: false });
    }
  }, [queryAdminClassId]);

  // --- ACTIONS: REVIEWS & SESSION DISPUTES (UC-ADM-16) ---
  const handleToggleReviewVisibility = async (reviewId: string) => {
    try {
      await api.post(`/api/v1/crm/reviews/${reviewId}/toggle-visibility`);
      toast.success('Đã thay đổi trạng thái hiển thị đánh giá!');
      fetchDisputesAndReviews();
    } catch (err: any) {
      toast.error('Thao tác thất bại');
    }
  };

  const handleReplyReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewReplyModal.response.trim()) return;
    try {
      await api.post(`/api/v1/crm/reviews/${reviewReplyModal.reviewId}/respond`, {
        response: reviewReplyModal.response.trim(),
      });
      toast.success('Đã gửi phản hồi chính thức từ trung tâm tới phụ huynh!');
      setReviewReplyModal({ isOpen: false, reviewId: '', parentName: '', response: '' });
      fetchDisputesAndReviews();
    } catch (err: any) {
      toast.error('Gửi phản hồi thất bại');
    }
  };

  const handleResolveSessionDispute = async (disputeId: string, outcome: 'RESOLVED_CONFIRM' | 'RESOLVED_CANCEL') => {
    try {
      const res = await api.post(`/api/v1/sessions/disputes/${disputeId}/resolve`, {
        outcome,
        note: `Học vụ xử lý: Chốt ${outcome === 'RESOLVED_CONFIRM' ? 'Buổi học hợp lệ (Tính lương gia sư)' : 'Hủy buổi học (Hoàn tiền phụ huynh)'}`,
      });
      toast.success(res.data.message || 'Đã giải quyết khiếu nại ca dạy!');
      fetchDisputesAndReviews();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xử lý thất bại');
    }
  };

  const handleVerdictTrialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verdictModal.request || !verdictModal.note.trim()) {
      toast.error('Vui lòng nhập lý do phân xử kết quả dạy thử');
      return;
    }
    setSubmittingVerdict(true);
    try {
      const res = await api.post(`/api/v1/matching/requests/${verdictModal.request.id}/verdict-trial`, {
        verdict: verdictModal.verdict,
        note: verdictModal.note.trim(),
      });
      toast.success(res.data?.message || 'Đã phân xử kết quả dạy thử & xử lý cọc!');
      setVerdictModal({ isOpen: false, request: null, verdict: 'FAILED_NO_FAULT', note: '' });
      await Promise.all([fetchTutorRequests(), fetchRefundSlips()]);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Phân xử dạy thử thất bại');
    } finally {
      setSubmittingVerdict(false);
    }
  };

  const handleRematchRequest = async (requestId: string) => {
    setRematchingId(requestId);
    try {
      const res = await api.post(`/api/v1/matching/requests/${requestId}/rematch`);
      toast.success(res.data?.message || 'Đã kích hoạt ghép lại gia sư mới!');
      await fetchTutorRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể kích hoạt ghép lại');
    } finally {
      setRematchingId(null);
    }
  };

  const handleResolveWarranty = async (classId: string, action: 'REPLACE_TUTOR' | 'DISMISS') => {
    try {
      const res = await api.post(`/api/v1/finance/class/${classId}/resolve-warranty`, {
        action,
        note: action === 'REPLACE_TUTOR' ? 'Admin duyệt đổi gia sư mới' : 'Admin từ chối yêu cầu đổi gia sư',
      });
      toast.success(res.data?.message || 'Đã xử lý yêu cầu bảo hành!');
      await Promise.all([fetchDisputesAndReviews(), fetchClasses(), fetchTutorRequests()]);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xử lý bảo hành thất bại');
    }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (changePwdModal.newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }
    if (changePwdModal.newPassword !== changePwdModal.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }
    setChangePwdModal((prev) => ({ ...prev, loading: true }));
    try {
      const res = await api.post('/api/v1/auth/change-password', {
        currentPassword: changePwdModal.currentPassword,
        newPassword: changePwdModal.newPassword,
      });
      toast.success(res.data?.message || 'Đổi mật khẩu thành công!');
      setChangePwdModal({ isOpen: false, currentPassword: '', newPassword: '', confirmPassword: '', loading: false });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Đổi mật khẩu thất bại');
      setChangePwdModal((prev) => ({ ...prev, loading: false }));
    }
  };

  // --- ACTIONS: EXPORT REPORT EXCEL (UC-ADM-17..18) ---
  const handleExportCSV = () => {
    const csvRows = [
      ['BÁO CÁO THỐNG KÊ TỔNG HỢP HỆ THỐNG CRM GIA SƯ', ''],
      ['Ngày xuất báo cáo', formatDate(new Date())],
      ['Người xuất', activeProfile?.name || 'Administrator'],
      ['', ''],
      ['1. CHỈ SỐ DOANH THU & DÒNG TIỀN KÝ QUỸ (ESCROW)', 'GIÁ TRỊ (VNĐ)'],
      ['Tổng doanh thu học phí hoàn thành', Number(stats?.totalRevenue || 0).toLocaleString('vi-VN') + ' đ'],
      ['Doanh thu giữ cọc (Thu nhập trung tâm thu từ lỗi GS / phí môi giới)', Number(escrowStats?.totalForfeitedDeposit || 0).toLocaleString('vi-VN') + ' đ'],
      ['Tiền cọc đang ký quỹ (Escrow Held - Chờ dạy thử)', Number(escrowStats?.totalHeldDeposit || 0).toLocaleString('vi-VN') + ' đ'],
      ['Tổng tiền cọc đã hoàn trả cho gia sư', Number(escrowStats?.totalRefundedDeposit || 0).toLocaleString('vi-VN') + ' đ'],
      ['', ''],
      ['2. CHỈ SỐ VẬN HÀNH & ĐIỀU PHỐI LỚP', 'SỐ LƯỢNG'],
      ['Số lớp học đang hoạt động chính thức', stats?.activeClasses || classes.filter(c => c.status === 'TEACHING').length],
      ['Tổng số gia sư trong hệ thống', tutors.length],
      ['Tổng số phụ huynh trong hệ thống', parents.length],
      ['Tổng số yêu cầu tìm gia sư', tutorRequests.length],
      ['Tổng số phiếu hoàn cọc phát sinh', refundSlips.length],
    ];

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + csvRows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Bao_Cao_CRM_Gia_Su_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Đã xuất báo cáo thống kê Excel (.CSV chuẩn UTF-8) thành công!');
  };

  // --- SIDEBAR NAVIGATION (CHUẨN HÓA 6 PHÂN HỆ CỐT LÕI) ---
  const kycWaitingCount = tutors.filter(
    (t) => t.approvalStatus === 'PENDING_REVIEW' || t.approvalStatus === 'NEED_UPDATE',
  ).length;
  const newRequestsCount = tutorRequests.filter((r) => r.status === 'NEW').length;
  const pendingRefundsCount = refundSlips.filter((s) => s.status === 'PENDING_TRANSFER' || s.status === 'DISPUTED').length;

  const navGroups = [
    {
      title: 'Điều hành',
      items: [{ id: 'overview', label: 'Tổng quan điều hành', icon: TrendingUp, badge: 0, badgeCls: '' }],
    },
    {
      title: 'Nghiệp vụ cốt lõi',
      items: [
        { id: 'users', label: 'Quản lý người dùng', icon: Users, badge: 0, badgeCls: '' },
        {
          id: 'pending-tutors',
          label: 'Duyệt hồ sơ KYC',
          icon: FileCheck,
          badge: kycWaitingCount,
          badgeCls: 'bg-amber-500 text-white',
        },
        {
          id: 'matching',
          label: 'Điều phối ghép lớp',
          icon: RefreshCw,
          badge: newRequestsCount + pendingRefundsCount,
          badgeCls: 'bg-indigo-500 text-white',
        },
        { id: 'classes', label: 'Quản lý lớp học', icon: BookOpen, badge: 0, badgeCls: '' },
      ],
    },
    {
      title: 'Chất lượng & Tài chính',
      items: [
        {
          id: 'disputes',
          label: 'Đánh giá & Khiếu nại',
          icon: Star,
          badge: disputesList.length,
          badgeCls: 'bg-rose-500 text-white',
        },
        { id: 'reports', label: 'Báo cáo & Ký quỹ', icon: DollarSign, badge: 0, badgeCls: '' },
        { id: 'audit-logs', label: 'Nhật ký hệ thống', icon: ShieldCheck, badge: 0, badgeCls: '' },
      ],
    },
  ];

  const activeNavLabel =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Tổng quan điều hành';

  const renderPagination = (currentPage: number, totalPages: number, totalItems: number, onChange: (p: number) => void) => {
    if (totalItems === 0) return null;
    const safePages = Math.max(1, totalPages);
    const safeCurrent = Math.min(currentPage, safePages);
    const startItem = (safeCurrent - 1) * pageSize + 1;
    const endItem = Math.min(safeCurrent * pageSize, totalItems);
    const maxButtons = 7;
    let startPage = Math.max(1, safeCurrent - 3);
    const endPage = Math.min(safePages, startPage + maxButtons - 1);
    if (endPage - startPage + 1 < maxButtons) {
      startPage = Math.max(1, endPage - maxButtons + 1);
    }
    const pageNumbers = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);

    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex items-center gap-3 flex-wrap">
          <span>
            Hiển thị <strong className="text-slate-700">{startItem}–{endItem}</strong> / <strong className="text-slate-700">{totalItems}</strong> mục
          </span>
          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
            <span>Mỗi trang:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setUserPage(1);
                setTutorPage(1);
                setParentPage(1);
                setRequestPage(1);
                setClassPage(1);
                setReviewPage(1);
                setKycPage(1);
                setSlipPage(1);
                setDisputeListPage(1);
                setWarrantyPage(1);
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
            disabled={safeCurrent <= 1}
            onClick={() => onChange(Math.max(1, safeCurrent - 1))}
            className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-default"
            title="Trang trước"
          >
            <ChevronLeft size={14} />
          </button>
          {pageNumbers.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              className={`min-w-[28px] h-[28px] px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                p === safeCurrent
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            disabled={safeCurrent >= safePages}
            onClick={() => onChange(Math.min(safePages, safeCurrent + 1))}
            className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-default"
            title="Trang sau"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans text-slate-700 antialiased overflow-hidden selection:bg-indigo-500/20 selection:text-indigo-600">
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={confirmModal.onConfirm}
        isDestructive={confirmModal.isDestructive}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />

      {/* Modal Thông tin tài khoản Admin */}
      {accountInfoOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden text-left">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center">
                  {(activeProfile?.name || 'AD').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-800">Thông tin tài khoản</h4>
                  <p className="text-[11px] text-slate-400">Tài khoản Ban Quản Trị hệ thống</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAccountInfoOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Họ và tên</span>
                <strong className="text-slate-800">{activeProfile?.name || 'Quản Trị Viên'}</strong>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Số điện thoại</span>
                <strong className="font-mono text-slate-800">{user?.phone || '—'}</strong>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Vai trò</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                  Quản trị viên (ADMIN)
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Trạng thái</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Đang hoạt động
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Mã tài khoản</span>
                <span className="font-mono text-[11px] text-slate-500">{user?.id || '—'}</span>
              </div>
            </div>
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setAccountInfoOpen(false);
                  setChangePwdModal({ isOpen: true, currentPassword: '', newPassword: '', confirmPassword: '', loading: false });
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Lock size={13} /> Đổi mật khẩu
              </button>
              <button
                type="button"
                onClick={() => setAccountInfoOpen(false)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* LIGHT APP SHELL SIDEBAR (ĐỒNG BỘ CỔNG PHỤ HUYNH & GIA SƯ) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-white border-r border-slate-200/80 flex flex-col shrink-0 transition-all duration-200 ease-in-out lg:static lg:z-20 ${
          mobileMenuOpen ? 'translate-x-0 w-64 shadow-xl' : '-translate-x-full lg:translate-x-0'
        } ${sidebarOpen ? 'lg:w-64' : 'lg:w-20'}`}
      >
        {/* Brand & Logo Header + Toggle thu gọn */}
        <div
          className={`h-16 flex items-center border-b border-slate-100 shrink-0 ${
            sidebarOpen ? 'justify-between px-4 sm:px-5' : 'justify-between px-2.5'
          }`}
        >
          <Link to="/admin" className="flex items-center gap-3 overflow-hidden group">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-base shadow-sm group-hover:bg-indigo-700 transition-colors shrink-0">
              S
            </div>
            {sidebarOpen && (
              <div className="flex flex-col min-w-0">
                <span className="text-base font-bold text-slate-800 tracking-tight leading-none truncate">
                  Sneat Tutor
                </span>
                <span className="text-[10px] text-indigo-600 font-semibold tracking-wider uppercase mt-1 truncate">
                  Admin CRM
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer shrink-0"
            title={sidebarOpen ? 'Thu gọn menu' : 'Mở rộng menu'}
          >
            {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Identity Pill in Sidebar */}
        {sidebarOpen && (
          <div className="p-3.5 mx-3 mt-3 bg-slate-50 border border-slate-200/70 rounded-xl flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
              {(activeProfile?.name || 'AD').slice(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden min-w-0 text-left">
              <div className="text-xs font-semibold text-slate-800 truncate">
                {activeProfile?.name || 'Quản Trị Viên'}
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>Ban quản trị CRM</span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              {sidebarOpen && (
                <div className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 text-left">
                  {group.title}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = isDashboard && activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={!sidebarOpen ? item.label : undefined}
                    onClick={() => {
                      handleTabClick(item.id as any);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all group cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    } ${!sidebarOpen ? 'justify-center px-0' : ''}`}
                  >
                    <Icon
                      size={17}
                      className={`shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    {sidebarOpen && <span className="truncate flex-1 text-left">{item.label}</span>}
                    {sidebarOpen && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none shrink-0 ${
                          isActive ? 'bg-white text-indigo-700' : item.badgeCls
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {sidebarOpen && isActive && item.badge === 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Fixed Compact Sidebar Bottom Bar */}
        <div className="h-[42px] px-4 border-t border-slate-100 shrink-0 flex items-center justify-center text-[11px] text-slate-400 bg-slate-50/40">
          {sidebarOpen ? (
            <span className="truncate">Sneat Tutor • Quản trị vận hành</span>
          ) : (
            <span className="font-semibold text-slate-400">CRM</span>
          )}
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0 relative">
        <AnimatedStudyBackground intensity="subtle" position="absolute" showIcons={true} />
        {/* TOPBAR (ĐỒNG BỘ PAGETEMPLATE) */}
        <header className="h-16 shrink-0 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between shadow-sm z-20 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu size={20} />
            </button>

            <div className="flex flex-col justify-center min-w-0 text-left">
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold text-slate-800 leading-tight truncate">{activeNavLabel}</h1>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100 shrink-0">
                  Ban Quản Trị
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden md:block truncate mt-0.5">
                Điều hành hồ sơ KYC, ghép lớp gia sư, đối soát ký quỹ và giám sát chất lượng dạy học
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            {(() => {
              const adminNotifs: Array<{ id: string; title: string; desc: string; onClick: () => void }> = [];
              if (pendingTutors.length > 0) {
                adminNotifs.push({
                  id: 'kyc',
                  title: `${pendingTutors.length} hồ sơ gia sư chờ duyệt KYC`,
                  desc: 'Kiểm tra ảnh CCCD/bằng cấp và phê duyệt',
                  onClick: () => { setActiveTab('pending-tutors'); setAdminNotifOpen(false); },
                });
              }
              const newReqsCount = tutorRequests.filter((r) => r.status === 'NEW' && !r.proposedTutorId).length;
              if (newReqsCount > 0) {
                adminNotifs.push({
                  id: 'new-req',
                  title: `${newReqsCount} yêu cầu mới chờ ghép gia sư`,
                  desc: 'Vào Điều phối ghép lớp để đề xuất gia sư',
                  onClick: () => { setActiveTab('matching'); setMatchingSubTab('requests'); setAdminNotifOpen(false); },
                });
              }
              const failedTrialsCount = tutorRequests.filter((r) => r.trialCompleted && r.clientTrialPassed === false && !r.adminTrialVerdict).length;
              if (failedTrialsCount > 0) {
                adminNotifs.push({
                  id: 'trial-fail',
                  title: `${failedTrialsCount} ca dạy thử không đạt chờ phân xử`,
                  desc: 'Xác định lỗi để hoàn cọc hoặc giữ cọc',
                  onClick: () => { setActiveTab('matching'); setMatchingSubTab('requests'); setAdminNotifOpen(false); },
                });
              }
              if (pendingRefundsCount > 0) {
                adminNotifs.push({
                  id: 'refund',
                  title: `${pendingRefundsCount} phiếu hoàn cọc chờ chuyển / khiếu nại`,
                  desc: 'Xử lý chuyển khoản hoàn cọc cho gia sư',
                  onClick: () => { setActiveTab('matching'); setMatchingSubTab('refund-slips'); setAdminNotifOpen(false); },
                });
              }
              if (disputesList.length > 0) {
                adminNotifs.push({
                  id: 'dispute',
                  title: `${disputesList.length} khiếu nại buổi dạy`,
                  desc: 'Đối soát và phân xử tranh chấp ca học',
                  onClick: () => { setActiveTab('disputes'); setDisputeSubTab('disputes'); setAdminNotifOpen(false); },
                });
              }
              if (warrantyRequests.length > 0) {
                adminNotifs.push({
                  id: 'warranty',
                  title: `${warrantyRequests.length} yêu cầu đổi gia sư / bảo hành`,
                  desc: 'Xem lý do và điều phối gia sư thay thế',
                  onClick: () => { setActiveTab('disputes'); setDisputeSubTab('warranty'); setAdminNotifOpen(false); },
                });
              }

              return (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAdminNotifOpen((prev) => !prev)}
                    className="relative p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors cursor-pointer"
                    title="Thông báo vận hành"
                  >
                    <Bell size={16} />
                    {adminNotifs.length > 0 && (
                      <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
                        {adminNotifs.length}
                      </span>
                    )}
                  </button>
                  {adminNotifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200/80 py-2 z-50 overflow-hidden text-left">
                      <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">Thông báo điều hành ({adminNotifs.length})</span>
                        <button type="button" onClick={() => setAdminNotifOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer"><X size={14} /></button>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {adminNotifs.length === 0 ? (
                          <div className="p-6 text-center text-xs text-slate-400">Mọi nghiệp vụ đều đã được xử lý!</div>
                        ) : (
                          adminNotifs.map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={n.onClick}
                              className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                              <div className="text-xs font-bold text-slate-800">{n.title}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">{n.desc}</div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="relative pl-2 border-l border-slate-200" ref={avatarMenuRef}>
              <button
                type="button"
                onClick={() => setAvatarMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 p-1 pr-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                title="Tài khoản quản trị"
              >
                <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs border border-indigo-100 relative shrink-0">
                  {(activeProfile?.name || 'AD').slice(0, 2).toUpperCase()}
                  <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 border border-white rounded-full" />
                </div>
                <div className="hidden sm:flex flex-col text-left leading-tight">
                  <span className="text-xs font-bold text-slate-700 max-w-[120px] truncate">
                    {activeProfile?.name || 'Quản Trị Viên'}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {user?.phone || 'ADMIN'}
                  </span>
                </div>
                <ChevronDown
                  size={14}
                  className={`text-slate-400 transition-transform duration-150 ${avatarMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {avatarMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200/80 py-1.5 z-50 text-left overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                    <div className="text-xs font-bold text-slate-800 truncate">
                      {activeProfile?.name || 'Quản Trị Viên'}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                      {user?.phone || '—'}
                    </div>
                    <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                      <ShieldCheck size={10} /> Quản trị viên
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        setAccountInfoOpen(true);
                      }}
                      className="w-full px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer transition-colors"
                    >
                      <User size={14} className="text-slate-400" /> Thông tin tài khoản
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        setChangePwdModal({ isOpen: true, currentPassword: '', newPassword: '', confirmPassword: '', loading: false });
                      }}
                      className="w-full px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer transition-colors"
                    >
                      <Lock size={14} className="text-slate-400" /> Đổi mật khẩu
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        logout();
                      }}
                      className="w-full px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer transition-colors"
                    >
                      <LogOut size={14} /> Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* WORKSPACE CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 relative z-10">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {isDashboard ? (
              <>
                {/* 📊 TAB 0: TỔNG QUAN ĐIỀU HÀNH */}
                {activeTab === 'overview' && (
                  <OverviewDashboard
                    adminName={activeProfile?.name || 'Quản trị viên'}
                    escrowStats={escrowStats}
                    stats={stats}
                    tutors={tutors}
                    parents={parents}
                    tutorRequests={tutorRequests}
                    classes={classes}
                    pendingTutors={pendingTutors}
                    reviewsList={reviewsList}
                    disputesList={disputesList}
                    warrantyRequests={warrantyRequests}
                    refundSlips={refundSlips}
                    kycWaitingCount={kycWaitingCount}
                    newRequestsCount={newRequestsCount}
                    onNavigateTab={handleTabClick}
                    onOpenClassDetail={handleOpenClassDetail}
                    onOpenTutorDetail={(t) => setTutorDetailModal({ isOpen: true, tutor: t })}
                    onOpenSuggestModal={handleOpenSuggestModal}
                  />
                )}

                {/* 👥 TAB 1: QUẢN LÝ NGƯỜI DÙNG (UC-ADM-01..05) */}
                {activeTab === 'users' && (
                  <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden text-left space-y-4 p-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-800">Quản Lý Tài Khoản Người Dùng</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Tra cứu, thêm mới, sửa thông tin và khóa/mở khóa tài khoản minh bạch (BR-ADM-01)</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleOpenAddUser('TUTOR')}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <Plus size={14} /> Thêm Tài Khoản Mới
                        </button>
                      </div>
                    </div>

                    {/* Filter Bar & Sub-tabs */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs font-bold">
                        <button
                          onClick={() => { setUserSubTab('all'); setUserPage(1); }}
                          className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${userSubTab === 'all' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                        >
                          Tất cả ({allUsers.length})
                        </button>
                        <button
                          onClick={() => { setUserSubTab('tutors'); setTutorPage(1); }}
                          className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${userSubTab === 'tutors' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                        >
                          <GraduationCap size={13} /> Gia Sư ({tutors.length})
                        </button>
                        <button
                          onClick={() => { setUserSubTab('parents'); setParentPage(1); }}
                          className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${userSubTab === 'parents' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                        >
                          <Users size={13} /> Phụ Huynh ({parents.length})
                        </button>
                        <button
                          onClick={() => { setUserSubTab('staff'); setUserPage(1); }}
                          className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${userSubTab === 'staff' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                        >
                          <ShieldCheck size={13} /> Quản Trị Viên ({allUsers.filter(u => u.role === 'ADMIN').length})
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex-1 min-w-[180px] sm:w-56">
                          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Tìm tên, SĐT..."
                            value={searchQuery}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
                          />
                        </div>
                        <select
                          className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
                          value={userStatusFilter}
                          onChange={(e) => { setUserStatusFilter(e.target.value); setUserPage(1); }}
                        >
                          <option value="ALL">Tất cả trạng thái</option>
                          <option value="ACTIVE">Đang hoạt động</option>
                          <option value="BLOCKED">Đang bị khóa</option>
                        </select>
                      </div>
                    </div>

                    {/* Table View: All Users */}
                    {userSubTab === 'all' || userSubTab === 'staff' ? (
                      <div className="space-y-4">
                        <div className="overflow-x-auto rounded-xl border border-slate-200">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                              <tr>
                                <th className="px-5 py-3.5">Họ Tên / Người Dùng</th>
                                <th className="px-5 py-3.5">Số Điện Thoại</th>
                                <th className="px-5 py-3.5">Email</th>
                                <th className="px-5 py-3.5">Vai Trò</th>
                                <th className="px-5 py-3.5">Trạng Thái</th>
                                <th className="px-5 py-3.5 text-center">Hành Động</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {(userSubTab === 'staff' 
                                ? filteredUsers.filter(u => u.role === 'ADMIN')
                                : paginatedUsers
                              ).map((u) => {
                                const isLocked = !u.isActive;
                                return (
                                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="px-5 py-3.5">
                                      <div className="font-bold text-slate-800">{u.fullName || 'Chưa cập nhật'}</div>
                                      <div className="text-[10px] text-slate-400 font-mono">ID: {u.id.slice(0, 8)}</div>
                                    </td>
                                    <td className="px-5 py-3.5 font-semibold text-slate-700 font-mono">{u.phone}</td>
                                    <td className="px-5 py-3.5 text-slate-500">{u.email || '—'}</td>
                                    <td className="px-5 py-3.5">
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        u.role === 'ADMIN' ? 'bg-rose-100 text-rose-800' :
                                        u.role === 'TUTOR' ? 'bg-indigo-100 text-indigo-800' :
                                        u.role === 'PARENT' ? 'bg-amber-100 text-amber-800' :
                                        'bg-slate-100 text-slate-700'
                                      }`}>
                                        {u.role}
                                      </span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        !isLocked ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                      }`}>
                                        {!isLocked ? 'Hoạt động' : 'Đã khóa'}
                                      </span>
                                      {isLocked && u.lockReason && (
                                        <div className="text-[10px] text-rose-600 mt-0.5 max-w-[150px] truncate" title={u.lockReason}>
                                          Lý do: {u.lockReason}
                                        </div>
                                      )}
                                    </td>
                                    <td className="px-5 py-3.5 text-center">
                                      <div className="flex items-center justify-center gap-1.5">
                                        <button
                                          onClick={() => handleOpenEditUser(u)}
                                          className="px-2 py-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer transition-colors"
                                          title="Sửa tài khoản"
                                        >
                                          <Edit size={12} className="inline mr-1" /> Sửa
                                        </button>
                                        {!isLocked ? (
                                          <button
                                            onClick={() => handleOpenLockModal(u, u.fullName || u.phone, u.role === 'TUTOR')}
                                            className="px-2 py-1 text-[11px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer transition-colors"
                                            title="Khóa tài khoản"
                                          >
                                            <Lock size={12} className="inline mr-1" /> Khóa
                                          </button>
                                        ) : (
                                          <button
                                            onClick={() => handleUnlockUser(u.id, u.fullName || u.phone)}
                                            className="px-2 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer transition-colors"
                                            title="Mở khóa tài khoản"
                                          >
                                            <Unlock size={12} className="inline mr-1" /> Mở khóa
                                          </button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        {userSubTab === 'all' && renderPagination(userPage, totalUserPages, filteredUsers.length, setUserPage)}
                      </div>
                    ) : userSubTab === 'tutors' ? (
                      /* Table View: Tutors */
                      <div className="space-y-4">
                        <div className="overflow-x-auto rounded-xl border border-slate-200">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                              <tr>
                                <th className="px-5 py-3.5">Gia Sư</th>
                                <th className="px-5 py-3.5">Liên Hệ</th>
                                <th className="px-5 py-3.5">Trình Độ / Nghề Nghiệp</th>
                                <th className="px-5 py-3.5">Trạng Thái KYC</th>
                                <th className="px-5 py-3.5 text-center">Hành Động</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {paginatedTutors.map((t) => {
                                const isLocked = t.user?.isActive === false || t.status === 'BANNED';
                                return (
                                  <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="px-5 py-3.5">
                                      <div className="font-bold text-slate-800">{t.fullName}</div>
                                      <div className="text-[11px] text-slate-400">CCCD: {t.identityNumber || 'Chưa cập nhật'}</div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                      <div className="font-semibold text-slate-700 font-mono">{t.user?.phone || 'No phone'}</div>
                                      <div className="text-[11px] text-slate-400">{t.user?.email || 'No email'}</div>
                                    </td>
                                    <td className="px-5 py-3.5 text-slate-700">
                                      <div className="font-semibold">{t.qualification || 'Chưa rõ'}</div>
                                      <div className="text-[11px] text-slate-400">{t.occupation}</div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        t.approvalStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                                        t.approvalStatus === 'NEED_UPDATE' ? 'bg-amber-100 text-amber-800' :
                                        t.approvalStatus === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                                        'bg-blue-100 text-blue-800'
                                      }`}>
                                        {t.approvalStatus || 'CHỜ DUYỆT'}
                                      </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-center">
                                      <div className="flex items-center justify-center gap-1.5">
                                        <button
                                          onClick={() => setTutorDetailModal({ isOpen: true, tutor: t })}
                                          className="px-2 py-1 text-[11px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                                          title="Xem chi tiết hồ sơ"
                                        >
                                          <Eye size={12} className="inline mr-1" /> Chi tiết
                                        </button>
                                        <button
                                          onClick={() => handleOpenEditUser(t)}
                                          className="px-2 py-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer"
                                          title="Sửa thông tin"
                                        >
                                          <Edit size={12} className="inline mr-1" /> Sửa
                                        </button>
                                        {!isLocked ? (
                                          <button
                                            onClick={() => handleOpenLockModal(t.user || { id: t.userId || t.id }, t.fullName, true)}
                                            className="px-2 py-1 text-[11px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer"
                                          >
                                            <Lock size={12} className="inline mr-1" /> Khóa
                                          </button>
                                        ) : (
                                          <button
                                            onClick={() => handleUnlockUser(t.user?.id || t.userId || t.id, t.fullName)}
                                            className="px-2 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
                                          >
                                            <Unlock size={12} className="inline mr-1" /> Mở khóa
                                          </button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        {renderPagination(tutorPage, totalTutorPages, filteredTutors.length, setTutorPage)}
                      </div>
                    ) : (
                      /* Table View: Parents */
                      <div className="space-y-4">
                        <div className="overflow-x-auto rounded-xl border border-slate-200">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                              <tr>
                                <th className="px-5 py-3.5">Phụ Huynh</th>
                                <th className="px-5 py-3.5">Điện Thoại</th>
                                <th className="px-5 py-3.5">Địa Chỉ</th>
                                <th className="px-5 py-3.5">Số Con Đăng Ký</th>
                                <th className="px-5 py-3.5">Trạng Thái</th>
                                <th className="px-5 py-3.5 text-center">Hành Động</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {paginatedParents.map((p) => {
                                const isLocked = p.user?.isActive === false;
                                return (
                                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="px-5 py-3.5 font-bold text-slate-800">{p.fullName}</td>
                                    <td className="px-5 py-3.5 font-semibold text-slate-700 font-mono">{p.user?.phone || 'No phone'}</td>
                                    <td className="px-5 py-3.5 text-slate-600">{p.address || 'Chưa cập nhật'}</td>
                                    <td className="px-5 py-3.5 font-bold text-indigo-700">{p.students?.length || 0} học sinh</td>
                                    <td className="px-5 py-3.5">
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        !isLocked ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                      }`}>
                                        {!isLocked ? 'Hoạt động' : 'Đã khóa'}
                                      </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-center">
                                      <div className="flex items-center justify-center gap-1.5">
                                        <button
                                          onClick={() => handleOpenEditUser(p)}
                                          className="px-2 py-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer"
                                        >
                                          <Edit size={12} className="inline mr-1" /> Sửa
                                        </button>
                                        {!isLocked ? (
                                          <button
                                            onClick={() => handleOpenLockModal(p.user || { id: p.userId || p.id }, p.fullName, false)}
                                            className="px-2 py-1 text-[11px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer"
                                          >
                                            <Lock size={12} className="inline mr-1" /> Khóa
                                          </button>
                                        ) : (
                                          <button
                                            onClick={() => handleUnlockUser(p.user?.id || p.userId || p.id, p.fullName)}
                                            className="px-2 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
                                          >
                                            <Unlock size={12} className="inline mr-1" /> Mở khóa
                                          </button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        {renderPagination(parentPage, totalParentPages, filteredParents.length, setParentPage)}
                      </div>
                    )}
                  </div>
                )}

                {/* 📑 TAB 2: DUYỆT HỒ SƠ GIA SƯ (UC-ADM-06..10) */}
                {activeTab === 'pending-tutors' && (() => {
                  const KYC_STATUS_LABELS: Record<string, { label: string; cls: string }> = {
                    PENDING_REVIEW: { label: 'Chờ thẩm định', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
                    NEED_UPDATE: { label: 'Yêu cầu bổ sung', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
                    APPROVED: { label: 'Đã phê duyệt', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                    REJECTED: { label: 'Bị từ chối', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
                  };

                  const kycCounts = tutors.reduce(
                    (acc, t) => {
                      const st = t.approvalStatus || 'PENDING_REVIEW';
                      if (acc[st] !== undefined) acc[st] += 1;
                      acc.ALL += 1;
                      return acc;
                    },
                    { PENDING_REVIEW: 0, NEED_UPDATE: 0, APPROVED: 0, REJECTED: 0, ALL: 0 } as Record<string, number>
                  );

                  const maskCccd = (val?: string) => {
                    if (!val) return '—';
                    const s = String(val).trim();
                    if (s.length <= 4) return s;
                    return '*'.repeat(s.length - 4) + s.slice(-4);
                  };

                  const effectiveSearch = (kycSearch || searchQuery).trim().toLowerCase();
                  const filteredKycTutors = pendingTutors.filter((t) => {
                    const matchType = kycTypeFilter === 'ALL' || t.tutorType === kycTypeFilter;
                    const pub = t.publicProfile || {};
                    const matchSearch =
                      !effectiveSearch ||
                      (t.fullName || '').toLowerCase().includes(effectiveSearch) ||
                      (t.user?.phone || '').toLowerCase().includes(effectiveSearch) ||
                      (t.identityNumber || '').toLowerCase().includes(effectiveSearch) ||
                      (t.qualification || '').toLowerCase().includes(effectiveSearch) ||
                      (pub.university || '').toLowerCase().includes(effectiveSearch) ||
                      (pub.major || '').toLowerCase().includes(effectiveSearch);
                    return matchType && matchSearch;
                  });

                  const totalKycPages = Math.max(1, Math.ceil(filteredKycTutors.length / pageSize));
                  const safeKycPage = Math.min(kycPage, totalKycPages);
                  const pagedKycTutors = filteredKycTutors.slice((safeKycPage - 1) * pageSize, safeKycPage * pageSize);
                  const hasKycFilter = kycSearch.trim() !== '' || kycTypeFilter !== 'ALL';

                  return (
                    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                        <div>
                          <h3 className="text-lg font-bold text-slate-800">Duyệt Hồ Sơ Năng Lực Gia Sư (KYC)</h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Thẩm định CCCD, bằng cấp, thẻ sinh viên và cấp huy hiệu xác thực trước khi gia sư nhận lớp
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            fetchPendingTutors(kycStatusFilter);
                            fetchTutors();
                          }}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới
                        </button>
                      </div>

                      {/* Status Filter Tabs kèm số lượng */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1 overflow-x-auto bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs font-bold max-w-full">
                          {[
                            { id: 'PENDING_REVIEW', label: 'Chờ thẩm định', icon: Clock },
                            { id: 'NEED_UPDATE', label: 'Yêu cầu bổ sung', icon: Edit },
                            { id: 'APPROVED', label: 'Đã phê duyệt', icon: CheckCircle2 },
                            { id: 'REJECTED', label: 'Bị từ chối', icon: XCircle },
                            { id: 'ALL', label: 'Tất cả', icon: Layers },
                          ].map((tab) => {
                            const Icon = tab.icon;
                            const count = kycCounts[tab.id] || 0;
                            const isActive = kycStatusFilter === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => {
                                  handleFilterKycStatus(tab.id);
                                  setKycPage(1);
                                }}
                                className={`shrink-0 px-3 py-1.5 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                                  isActive ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-800'
                                }`}
                              >
                                <Icon size={13} />
                                <span>{tab.label}</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none ${
                                    isActive ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-200/80 text-slate-600'
                                  }`}
                                >
                                  {count}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="relative min-w-[200px]">
                            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              value={kycSearch}
                              onChange={(e) => {
                                setKycSearch(e.target.value);
                                setKycPage(1);
                              }}
                              placeholder="Tìm tên, SĐT, CCCD, trường..."
                              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                            />
                          </div>
                          <select
                            value={kycTypeFilter}
                            onChange={(e) => {
                              setKycTypeFilter(e.target.value as any);
                              setKycPage(1);
                            }}
                            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
                          >
                            <option value="ALL">Mọi đối tượng</option>
                            <option value="TEACHER">Giáo viên</option>
                            <option value="STUDENT">Sinh viên</option>
                          </select>
                          {hasKycFilter && (
                            <button
                              type="button"
                              onClick={() => {
                                setKycSearch('');
                                setKycTypeFilter('ALL');
                                setKycPage(1);
                              }}
                              className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw size={12} /> Xóa lọc
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Bảng danh sách hồ sơ KYC gọn */}
                      {filteredKycTutors.length === 0 ? (
                        <div className="py-14 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl space-y-2">
                          <CheckCircle2 size={34} className="mx-auto text-emerald-500 opacity-60" />
                          <h4 className="text-sm font-bold text-slate-700">
                            {pendingTutors.length === 0 ? 'Không có hồ sơ nào ở trạng thái này' : 'Không tìm thấy hồ sơ khớp bộ lọc'}
                          </h4>
                          <p className="text-xs text-slate-400">Chọn trạng thái khác hoặc xóa bộ lọc để xem thêm.</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="overflow-x-auto rounded-xl border border-slate-200">
                            <table className="w-full text-left text-xs min-w-[820px]">
                              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                                <tr>
                                  <th className="px-4 py-3">Gia Sư</th>
                                  <th className="px-4 py-3">Liên Hệ & CCCD</th>
                                  <th className="px-4 py-3">Trình Độ & Khu Vực</th>
                                  <th className="px-4 py-3 text-center">Minh Chứng</th>
                                  <th className="px-4 py-3 text-center">Trạng Thái</th>
                                  <th className="px-4 py-3 text-right">Thao Tác</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {pagedKycTutors.map((t) => {
                                  const docs = t.certificatesJson || {};
                                  const pub = t.publicProfile || {};
                                  const requiredKeys = ['idFront', 'idBack', 'selfieWithId', 'degree'];
                                  const uploadedCount = requiredKeys.filter((k) => Boolean(docs[k])).length;
                                  const extraCount = Array.isArray(docs.extraDocs) ? docs.extraDocs.length : 0;
                                  const statusMeta = KYC_STATUS_LABELS[t.approvalStatus] || {
                                    label: t.approvalStatus || 'Chờ thẩm định',
                                    cls: 'bg-slate-100 text-slate-700 border-slate-200',
                                  };
                                  const isRevealed = Boolean(kycRevealedIds[t.id]);
                                  const canQuickApprove = t.approvalStatus === 'PENDING_REVIEW' || t.approvalStatus === 'NEED_UPDATE';

                                  return (
                                    <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                                      <td className="px-4 py-3">
                                        <div className="font-bold text-slate-800">{t.fullName}</div>
                                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                                            {t.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                                          </span>
                                          {pub.experienceYears ? (
                                            <span className="text-[10px] text-slate-400">{pub.experienceYears} năm KN</span>
                                          ) : null}
                                        </div>
                                      </td>

                                      <td className="px-4 py-3">
                                        <div className="font-mono font-semibold text-slate-700">{t.user?.phone || 'Chưa rõ'}</div>
                                        <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5 font-mono">
                                          <span>CCCD: {isRevealed ? t.identityNumber || '—' : maskCccd(t.identityNumber)}</span>
                                          {t.identityNumber && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setKycRevealedIds((prev) => ({ ...prev, [t.id]: !prev[t.id] }))
                                              }
                                              title={isRevealed ? 'Ẩn CCCD' : 'Hiện CCCD'}
                                              className="text-slate-400 hover:text-indigo-600 cursor-pointer p-0.5"
                                            >
                                              {isRevealed ? <EyeOff size={12} /> : <Eye size={12} />}
                                            </button>
                                          )}
                                        </div>
                                      </td>

                                      <td className="px-4 py-3 max-w-[220px]">
                                        <div className="font-medium text-slate-700 truncate">
                                          {t.qualification || '—'}{t.occupation ? ` • ${t.occupation}` : ''}
                                        </div>
                                        <div className="text-[11px] text-slate-400 truncate mt-0.5">
                                          {pub.university ? `${pub.university}${pub.major ? ` (${pub.major})` : ''}` : pub.teachingAreas?.join(', ') || '—'}
                                        </div>
                                      </td>

                                      <td className="px-4 py-3 text-center whitespace-nowrap">
                                        <span
                                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                                            uploadedCount === 4
                                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                              : uploadedCount >= 2
                                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                                              : 'bg-rose-50 text-rose-700 border-rose-200'
                                          }`}
                                        >
                                          <FileText size={11} /> {uploadedCount}/4 ảnh
                                        </span>
                                        {extraCount > 0 && (
                                          <div className="text-[10px] text-indigo-600 font-semibold mt-0.5">
                                            +{extraCount} chứng chỉ
                                          </div>
                                        )}
                                      </td>

                                      <td className="px-4 py-3 text-center whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.cls}`}>
                                          {statusMeta.label}
                                        </span>
                                        {t.approvalNotes && (
                                          <div className="text-[10px] text-amber-700 truncate max-w-[140px] mx-auto mt-0.5" title={t.approvalNotes}>
                                            {t.approvalNotes}
                                          </div>
                                        )}
                                      </td>

                                      <td className="px-4 py-3 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1.5">
                                          {canQuickApprove && (
                                            <button
                                              type="button"
                                              onClick={() => setReviewTutorModal({ isOpen: true, tutor: t, status: 'APPROVED', reason: '' })}
                                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg cursor-pointer inline-flex items-center gap-1"
                                            >
                                              <Check size={12} /> Duyệt
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() => setKycInspectTutor(t)}
                                            className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] rounded-lg cursor-pointer inline-flex items-center gap-1"
                                          >
                                            <Eye size={12} /> {canQuickApprove ? 'Kiểm tra' : 'Xem hồ sơ'}
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                          {renderPagination(safeKycPage, totalKycPages, filteredKycTutors.length, setKycPage)}
                        </div>
                      )}

                      {/* Modal Xem ảnh KYC & Quyết định thẩm định căn giữa */}
                      {kycInspectTutor && (() => {
                        const t = kycInspectTutor;
                        const docs = t.certificatesJson || {};
                        const pub = t.publicProfile || {};
                        const statusMeta = KYC_STATUS_LABELS[t.approvalStatus] || {
                          label: t.approvalStatus || 'Chờ thẩm định',
                          cls: 'bg-slate-100 text-slate-700 border-slate-200',
                        };
                        const canApprove = t.approvalStatus !== 'APPROVED';
                        const canRequestUpdate = t.approvalStatus !== 'REJECTED';
                        const canReject = t.approvalStatus !== 'REJECTED';
                        const isRevealed = Boolean(kycRevealedIds[t.id]);

                        return (
                          <div className="fixed inset-0 z-40 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
                            <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 text-left">
                              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-start justify-between gap-3">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="text-base font-extrabold text-slate-800">{t.fullName}</h4>
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-100 text-indigo-700">
                                      {t.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.cls}`}>
                                      {statusMeta.label}
                                    </span>
                                  </div>
                                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                                    <span className="font-mono">SĐT: <strong className="text-slate-700">{t.user?.phone || 'Chưa rõ'}</strong></span>
                                    <span className="font-mono inline-flex items-center gap-1">
                                      CCCD: <strong className="text-slate-700">{isRevealed ? t.identityNumber || '—' : maskCccd(t.identityNumber)}</strong>
                                      {t.identityNumber && (
                                        <button
                                          type="button"
                                          onClick={() => setKycRevealedIds((prev) => ({ ...prev, [t.id]: !prev[t.id] }))}
                                          className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                                        >
                                          {isRevealed ? <EyeOff size={12} /> : <Eye size={12} />}
                                        </button>
                                      )}
                                    </span>
                                    <span>{t.qualification} • {t.occupation}</span>
                                  </div>
                                  {(pub.university || pub.major || pub.teachingAreas?.length > 0) && (
                                    <div className="text-[11px] text-indigo-700 flex flex-wrap items-center gap-x-2">
                                      {(pub.university || pub.major) && (
                                        <span className="inline-flex items-center gap-1">
                                          <GraduationCap size={12} /> {pub.university || ''}{pub.major ? ` (${pub.major})` : ''}
                                        </span>
                                      )}
                                      {pub.teachingAreas?.length > 0 && (
                                        <span className="inline-flex items-center gap-1">
                                          • <MapPin size={12} /> {pub.teachingAreas.join(', ')}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setKycInspectTutor(null)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                                >
                                  <X size={18} />
                                </button>
                              </div>

                              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                                {t.approvalNotes && (
                                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                                    <strong>Ghi chú thẩm định trước đó:</strong> {t.approvalNotes}
                                  </div>
                                )}

                                <div>
                                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2.5">
                                    Ảnh minh chứng KYC (bấm để phóng to)
                                  </span>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {[
                                      { key: 'idFront', title: 'CCCD Mặt Trước' },
                                      { key: 'idBack', title: 'CCCD Mặt Sau' },
                                      { key: 'selfieWithId', title: 'Selfie Cầm CCCD' },
                                      { key: 'degree', title: 'Thẻ SV / Bằng Tốt Nghiệp' },
                                    ].map((slot) => (
                                      <div key={slot.key} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-center">
                                        <span className="text-[10px] font-bold text-slate-500 uppercase block">{slot.title}</span>
                                        {docs[slot.key] ? (
                                          <div
                                            className="h-40 flex items-center justify-center overflow-hidden rounded-lg bg-white border border-slate-100 cursor-pointer"
                                            onClick={() => setPreviewImage({ url: docs[slot.key], title: slot.title })}
                                          >
                                            <SecureImage
                                              src={docs[slot.key]}
                                              alt={slot.title}
                                              className="max-h-full max-w-full object-contain hover:scale-105 transition-transform"
                                            />
                                          </div>
                                        ) : (
                                          <div className="h-40 flex items-center justify-center text-slate-300 text-xs italic bg-white rounded-lg border border-dashed border-slate-200">
                                            Chưa tải ảnh
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {Array.isArray(docs.extraDocs) && docs.extraDocs.length > 0 && (
                                  <div className="space-y-2">
                                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                      Chứng chỉ bổ sung ({docs.extraDocs.length})
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                      {docs.extraDocs.map((ed: any, idx: number) => (
                                        <button
                                          key={idx}
                                          type="button"
                                          onClick={() => setPreviewImage({ url: ed.url, title: ed.title || 'Chứng chỉ bổ sung' })}
                                          className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-xl text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer flex items-center gap-1.5"
                                        >
                                          <FileText size={12} /> {ed.title || `Chứng chỉ #${idx + 1}`}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setKycInspectTutor(null);
                                    setTutorDetailModal({ isOpen: true, tutor: t });
                                  }}
                                  className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                                >
                                  <Eye size={13} /> Chi Tiết 360°
                                </button>

                                <div className="flex flex-wrap items-center gap-2">
                                  {canReject && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setKycInspectTutor(null);
                                        setReviewTutorModal({ isOpen: true, tutor: t, status: 'REJECTED', reason: '' });
                                      }}
                                      className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl cursor-pointer"
                                    >
                                      Từ Chối
                                    </button>
                                  )}
                                  {canRequestUpdate && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setKycInspectTutor(null);
                                        setReviewTutorModal({ isOpen: true, tutor: t, status: 'NEED_UPDATE', reason: '' });
                                      }}
                                      className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl cursor-pointer"
                                    >
                                      Yêu Cầu Bổ Sung
                                    </button>
                                  )}
                                  {canApprove && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setKycInspectTutor(null);
                                        setReviewTutorModal({ isOpen: true, tutor: t, status: 'APPROVED', reason: '' });
                                      }}
                                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl cursor-pointer inline-flex items-center gap-1"
                                    >
                                      <Check size={14} /> Phê Duyệt
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setKycInspectTutor(null)}
                                    className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                                  >
                                    Đóng
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()}

                {/* TAB 3: ĐIỀU PHỐI GHÉP LỚP & HOÀN CỌC (UC-ADM-11..13) */}
                {activeTab === 'matching' && (() => {
                  const TRIAL_VERDICT_LABELS: Record<string, string> = {
                    FAILED_NO_FAULT: 'Không đạt (Không lỗi GS)',
                    FAILED_TUTOR_FAULT: 'Không đạt (Lỗi gia sư)',
                    FAILED_CLIENT_FAULT: 'Không đạt (Phía gia đình)',
                    PASSED: 'Đạt yêu cầu',
                  };

                  const urgentSlipsCount = refundSlips.filter(
                    (s) => s.status === 'PENDING_TRANSFER' || s.status === 'DISPUTED'
                  ).length;

                  const filteredSlips = refundSlips.filter((slip) => {
                    const matchStatus = slipStatusFilter === 'ALL' || slip.status === slipStatusFilter;
                    const q = (slipSearch || searchQuery).trim().toLowerCase();
                    const matchSearch =
                      !q ||
                      String(slip.id || '').toLowerCase().includes(q) ||
                      (slip.tutor?.fullName || '').toLowerCase().includes(q) ||
                      (slip.reasonType || slip.reasonNote || slip.reason || '').toLowerCase().includes(q) ||
                      (slip.tutor?.tutorBankAccounts?.[0]?.accountNumber || '').toLowerCase().includes(q);
                    return matchStatus && matchSearch;
                  });

                  const totalSlipPages = Math.max(1, Math.ceil(filteredSlips.length / pageSize));
                  const safeSlipPage = Math.min(slipPage, totalSlipPages);
                  const pagedSlips = filteredSlips.slice((safeSlipPage - 1) * pageSize, safeSlipPage * pageSize);
                  const hasReqFilter = requestStatusFilter !== 'ALL' || requestPriorityFilter !== 'ALL' || searchQuery.trim() !== '';
                  const hasSlipFilter = slipStatusFilter !== 'ALL' || slipSearch.trim() !== '';

                  return (
                    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                        <div>
                          <h3 className="text-lg font-bold text-slate-800">Điều Phối Ghép Lớp & Xử Lý Hoàn Cọc</h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Tiếp nhận yêu cầu tìm gia sư, điều phối ghép lớp, phân xử dạy thử và giải tỏa cọc ký quỹ
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            fetchTutorRequests();
                            fetchRefundSlips();
                            fetchTutors();
                          }}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
                        </button>
                      </div>

                      {/* Sub-tabs: Requests vs Refund Slips */}
                      <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl w-fit border border-slate-200/80 text-xs font-bold gap-1">
                        <button
                          type="button"
                          onClick={() => { setMatchingSubTab('requests'); setRequestPage(1); }}
                          className={`px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${matchingSubTab === 'requests' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                        >
                          <ClipboardList size={14} /> Yêu Cầu Ghép Lớp ({tutorRequests.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => { setMatchingSubTab('refund-slips'); setSlipPage(1); }}
                          className={`px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${matchingSubTab === 'refund-slips' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                        >
                          <Wallet size={14} /> Phiếu Hoàn Cọc ({refundSlips.length})
                          {urgentSlipsCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white leading-none">
                              {urgentSlipsCount}
                            </span>
                          )}
                        </button>
                      </div>

                      {/* SUBTAB 1: TUTOR REQUESTS (UC-ADM-11..12) */}
                      {matchingSubTab === 'requests' && (
                        <div className="space-y-4">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-xs">
                            <span className="text-slate-500">
                              Tìm thấy <strong className="text-slate-700">{filteredRequests.length}</strong> yêu cầu tìm gia sư
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="relative flex-1 min-w-[190px] sm:w-56">
                                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                  type="text"
                                  placeholder="Tìm môn, PH, HS, gia sư..."
                                  value={searchQuery}
                                  onChange={(e) => handleSearchChange(e.target.value)}
                                  className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
                                />
                              </div>
                              <select
                                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
                                value={requestPriorityFilter}
                                onChange={(e) => { setRequestPriorityFilter(e.target.value as any); setRequestPage(1); }}
                              >
                                <option value="ALL">Mọi mức ưu tiên</option>
                                <option value="OVERDUE_NEW">Chờ ghép &gt; 24h</option>
                                <option value="HAS_APPLICANTS">Có GS ứng tuyển</option>
                                <option value="PENDING_VERDICT">Chờ phân xử dạy thử</option>
                                <option value="OVERDUE_DEPOSIT">GS chưa cọc &gt; 24h</option>
                              </select>
                              <select
                                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
                                value={requestStatusFilter}
                                onChange={(e) => { setRequestStatusFilter(e.target.value); setRequestPage(1); }}
                              >
                                <option value="ALL">Tất cả trạng thái</option>
                                <option value="NEW">Mới mở</option>
                                <option value="CONSULTING">Đang ghép / Dạy thử</option>
                                <option value="MATCHED">Đã thành lớp</option>
                                <option value="CANCELLED">Đã hủy</option>
                              </select>
                              {hasReqFilter && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRequestStatusFilter('ALL');
                                    setRequestPriorityFilter('ALL');
                                    handleSearchChange('');
                                  }}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <RotateCcw size={12} /> Xóa lọc
                                </button>
                              )}
                            </div>
                          </div>

                          {filteredRequests.length === 0 ? (
                            <div className="py-14 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                              Không tìm thấy yêu cầu ghép lớp nào khớp bộ lọc hiện tại.
                            </div>
                          ) : (
                            <div className="overflow-x-auto rounded-xl border border-slate-200">
                              <table className="w-full text-left text-xs min-w-[860px]">
                                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                                  <tr>
                                    <th className="px-4 py-3.5">Mã YC / Môn Học</th>
                                    <th className="px-4 py-3.5">Học Sinh & Phụ Huynh</th>
                                    <th className="px-4 py-3.5">Lịch Học & Địa Chỉ</th>
                                    <th className="px-4 py-3.5 text-right">Học Phí / Cọc</th>
                                    <th className="px-4 py-3.5">Trạng Thái & Cảnh Báo</th>
                                    <th className="px-4 py-3.5 text-center">Điều Phối</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {paginatedRequests.map((req) => {
                                    const escrowDeposit = Number(req.depositAmount || req.sessionsPerWeek * 250000);
                                    const appliedCount = req.classApplications?.length || 0;
                                    const nowMs = Date.now();
                                    const createdMs = req.createdAt ? new Date(req.createdAt).getTime() : nowMs;
                                    const approvedMs = req.clientApprovedAt ? new Date(req.clientApprovedAt).getTime() : null;
                                    const updatedMs = req.updatedAt ? new Date(req.updatedAt).getTime() : createdMs;
                                    const isNewOver24h = req.status === 'NEW' && !req.proposedTutorId && nowMs - createdMs > 24 * 3600 * 1000;
                                    const isParentOver24h = Boolean(req.proposedTutorId) && !req.clientApprovedAt && req.status !== 'CANCELLED' && nowMs - updatedMs > 24 * 3600 * 1000;
                                    const isDepositOver24h = Boolean(approvedMs) && !req.depositPaid && req.status !== 'CANCELLED' && nowMs - (approvedMs || nowMs) > 24 * 3600 * 1000;

                                    return (
                                      <tr key={req.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3.5">
                                          <div className="font-bold text-slate-800">{req.subject} - {req.grade}</div>
                                          <div className="font-mono text-[10px] text-indigo-600">#{req.id.slice(0, 8)}</div>
                                          {appliedCount > 0 && !req.proposedTutorId && (
                                            <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                              <Hand size={11} /> {appliedCount} GS ứng tuyển
                                            </span>
                                          )}
                                          {req.proposedTutor?.fullName && (
                                            <div className="mt-1 text-[10px] text-indigo-700 font-semibold truncate max-w-[160px]">
                                              GS: {req.proposedTutor.fullName}
                                            </div>
                                          )}
                                        </td>
                                        <td className="px-4 py-3.5">
                                          <div className="font-bold text-slate-800">{req.student?.fullName || 'Học sinh'}</div>
                                          <div className="text-[11px] text-slate-400">PH: {req.parent?.fullName} ({req.parent?.user?.phone || req.parent?.phone})</div>
                                        </td>
                                        <td className="px-4 py-3.5">
                                          <div className="font-semibold text-slate-700">{req.sessionsPerWeek} buổi/tuần</div>
                                          <div className="text-[11px] text-slate-400 max-w-[180px] truncate" title={req.scheduleNotes}>{req.scheduleNotes || req.address}</div>
                                        </td>
                                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                          <div className="font-mono font-bold text-emerald-600">
                                            {Number(req.budgetPerSession || 0).toLocaleString('vi-VN')} đ/b
                                          </div>
                                          <div className="font-mono text-[11px] font-semibold text-amber-600 mt-0.5">
                                            Cọc: {escrowDeposit.toLocaleString('vi-VN')} đ
                                          </div>
                                        </td>
                                        <td className="px-4 py-3.5">
                                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                            req.status === 'NEW' ? 'bg-blue-100 text-blue-800' :
                                            req.status === 'CONSULTING' ? 'bg-amber-100 text-amber-800' :
                                            req.status === 'MATCHED' ? 'bg-purple-100 text-purple-800' :
                                            'bg-slate-100 text-slate-600'
                                          }`}>
                                            {req.status === 'NEW' ? 'Mới mở' :
                                             req.status === 'CONSULTING' ? (req.proposedTutorId ? 'Đang ghép / Dạy thử' : 'Đang tuyển') :
                                             req.status === 'MATCHED' ? 'Đã thành lớp' :
                                             req.status === 'CANCELLED' ? 'Đã hủy' : req.status}
                                          </span>
                                          {req.trialCompleted && req.clientTrialPassed === false && (
                                            <div className="mt-1 text-[10px] font-bold text-rose-600 inline-flex items-center gap-1">
                                              <AlertTriangle size={11} />
                                              {req.adminTrialVerdict
                                                ? `Đã phân xử: ${TRIAL_VERDICT_LABELS[req.adminTrialVerdict] || req.adminTrialVerdict}`
                                                : 'Thử không đạt - Chờ phân xử'}
                                            </div>
                                          )}
                                          {isNewOver24h && (
                                            <div className="mt-1 text-[10px] font-bold text-rose-600 flex items-center gap-1">
                                              <AlertTriangle size={11} /> Chờ ghép &gt; 24h
                                            </div>
                                          )}
                                          {isParentOver24h && (
                                            <div className="mt-1 text-[10px] font-bold text-amber-700 flex items-center gap-1">
                                              <Clock size={11} /> PH chưa duyệt &gt; 24h
                                            </div>
                                          )}
                                          {isDepositOver24h && (
                                            <div className="mt-1 text-[10px] font-bold text-rose-600 flex items-center gap-1">
                                              <AlertTriangle size={11} /> GS chưa cọc &gt; 24h
                                            </div>
                                          )}
                                        </td>
                                        <td className="px-4 py-3.5 text-center">
                                          <div className="flex flex-wrap items-center justify-center gap-1.5">
                                            {req.status !== 'MATCHED' && req.status !== 'CANCELLED' && (
                                              <button
                                                type="button"
                                                onClick={() => handleOpenSuggestModal(req)}
                                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                                              >
                                                <Search size={12} /> Ghép Lớp
                                              </button>
                                            )}
                                            {req.trialCompleted && req.clientTrialPassed === false && !req.adminTrialVerdict && (
                                              <button
                                                type="button"
                                                onClick={() => setVerdictModal({ isOpen: true, request: req, verdict: 'FAILED_NO_FAULT', note: '' })}
                                                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                                              >
                                                <ShieldAlert size={12} /> Xét dạy thử
                                              </button>
                                            )}
                                            {req.status !== 'MATCHED' && req.status !== 'CANCELLED' && req.proposedTutorId && (req.adminTrialVerdict || req.clientTrialPassed === false) && (
                                              <button
                                                type="button"
                                                onClick={() => handleRematchRequest(req.id)}
                                                disabled={rematchingId === req.id}
                                                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
                                              >
                                                <RefreshCw size={12} className={rematchingId === req.id ? 'animate-spin' : ''} />
                                                {rematchingId === req.id ? 'Đang xử lý...' : 'Ghép lại'}
                                              </button>
                                            )}
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                          {renderPagination(requestPage, totalRequestPages, filteredRequests.length, setRequestPage)}
                        </div>
                      )}

                      {/* SUBTAB 2: REFUND SLIPS (UC-ADM-13) */}
                      {matchingSubTab === 'refund-slips' && (
                        <div className="space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                            <span className="text-slate-500">
                              Tìm thấy <strong className="text-slate-700">{filteredSlips.length}</strong> phiếu hoàn cọc
                              {urgentSlipsCount > 0 && (
                                <span className="ml-2 text-rose-600 font-bold">({urgentSlipsCount} cần xử lý)</span>
                              )}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="relative min-w-[200px]">
                                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                  type="text"
                                  value={slipSearch}
                                  onChange={(e) => {
                                    setSlipSearch(e.target.value);
                                    setSlipPage(1);
                                  }}
                                  placeholder="Tìm mã phiếu, gia sư, STK..."
                                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                                />
                              </div>
                              <select
                                value={slipStatusFilter}
                                onChange={(e) => {
                                  setSlipStatusFilter(e.target.value as any);
                                  setSlipPage(1);
                                }}
                                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
                              >
                                <option value="ALL">Tất cả trạng thái</option>
                                <option value="PENDING_TRANSFER">Chờ Admin chuyển</option>
                                <option value="TRANSFERRED">Chờ GS xác nhận</option>
                                <option value="COMPLETED">Hoàn tất</option>
                                <option value="DISPUTED">Đang khiếu nại</option>
                              </select>
                              {hasSlipFilter && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSlipSearch('');
                                    setSlipStatusFilter('ALL');
                                    setSlipPage(1);
                                  }}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <RotateCcw size={12} /> Xóa lọc
                                </button>
                              )}
                            </div>
                          </div>

                          {filteredSlips.length === 0 ? (
                            <div className="py-14 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                              {refundSlips.length === 0
                                ? 'Chưa có phiếu hoàn cọc nào phát sinh.'
                                : 'Không tìm thấy phiếu hoàn cọc nào khớp bộ lọc hiện tại.'}
                            </div>
                          ) : (
                            <div className="overflow-x-auto rounded-xl border border-slate-200">
                              <table className="w-full text-left text-xs min-w-[820px]">
                                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                                  <tr>
                                    <th className="px-4 py-3.5">Mã Phiếu</th>
                                    <th className="px-4 py-3.5">Gia Sư & Lý Do Hoàn</th>
                                    <th className="px-4 py-3.5">Tài Khoản Ngân Hàng Nhận</th>
                                    <th className="px-4 py-3.5 text-right">Số Tiền Hoàn</th>
                                    <th className="px-4 py-3.5">Trạng Thái</th>
                                    <th className="px-4 py-3.5 text-center">Thao Tác</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {pagedSlips.map((slip) => (
                                    <tr key={slip.id} className="hover:bg-slate-50/70">
                                      <td className="px-4 py-3.5 font-mono font-bold text-indigo-600 whitespace-nowrap">
                                        #{slip.id.substring(0, 8).toUpperCase()}
                                      </td>
                                      <td className="px-4 py-3.5">
                                        <div className="font-bold text-slate-800">{slip.tutor?.fullName || 'Gia sư'}</div>
                                        <div className="text-[11px] text-slate-400">{slip.reasonType || slip.reasonNote || slip.reason || '—'}</div>
                                      </td>
                                      <td className="px-4 py-3.5 font-mono text-slate-700">
                                        {slip.tutor?.tutorBankAccounts?.[0] ? (
                                          <div>
                                            <div className="font-bold text-slate-800">{slip.tutor.tutorBankAccounts[0].bankName}</div>
                                            <div className="text-indigo-600">{slip.tutor.tutorBankAccounts[0].accountNumber}</div>
                                          </div>
                                        ) : <span className="text-slate-400 italic font-sans">Chưa có STK</span>}
                                      </td>
                                      <td className="px-4 py-3.5 text-right font-mono font-bold text-emerald-600 text-sm whitespace-nowrap">
                                        +{Number(slip.amount || 0).toLocaleString('vi-VN')} đ
                                      </td>
                                      <td className="px-4 py-3.5 whitespace-nowrap">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                          slip.status === 'PENDING_TRANSFER' ? 'bg-amber-100 text-amber-800' :
                                          slip.status === 'TRANSFERRED' ? 'bg-cyan-100 text-cyan-800' :
                                          slip.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                                          'bg-rose-100 text-rose-800'
                                        }`}>
                                          {slip.status === 'PENDING_TRANSFER' ? 'Chờ Admin chuyển' :
                                           slip.status === 'TRANSFERRED' ? 'Đã chuyển - Chờ GS xác nhận' :
                                           slip.status === 'COMPLETED' ? 'Hoàn tất' : 'Đang khiếu nại'}
                                        </span>
                                      </td>
                                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                                        <div className="flex flex-col items-center gap-1">
                                          {slip.status === 'PENDING_TRANSFER' && (
                                            <button
                                              type="button"
                                              onClick={() => setTransferModal({ isOpen: true, slip, transferRefCode: '', receiptUrl: '' })}
                                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                                            >
                                              Xác Nhận Chuyển Tiền
                                            </button>
                                          )}
                                          {slip.status === 'DISPUTED' && (
                                            <button
                                              type="button"
                                              onClick={() => setDisputeModal({ isOpen: true, slip, resolutionNote: '', action: 'RESOLVED_SUCCESS' })}
                                              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                                            >
                                              Xử Lý Khiếu Nại
                                            </button>
                                          )}
                                          {slip.status === 'COMPLETED' && (
                                            <span className="text-[11px] text-emerald-600 font-semibold inline-flex items-center gap-1">
                                              <CheckCircle2 size={13} /> Hoàn tất
                                            </span>
                                          )}
                                          {slip.status === 'TRANSFERRED' && (
                                            <span className="text-[11px] text-cyan-700 font-semibold">Chờ GS bấm nhận</span>
                                          )}
                                          {slip.receiptUrl && (
                                            <button
                                              type="button"
                                              onClick={() => setPreviewImage({ url: slip.receiptUrl, title: `Biên lai phiếu #${String(slip.id || '').slice(0, 8).toUpperCase()}` })}
                                              className="text-[11px] font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                                            >
                                              <Eye size={11} /> Xem biên lai
                                            </button>
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                          {renderPagination(safeSlipPage, totalSlipPages, filteredSlips.length, setSlipPage)}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* TAB 4: QUẢN LÝ LỚP HỌC (UC-ADM-14..15) */}
                {activeTab === 'classes' && (() => {
                  const CLASS_STATUS_LABELS: Record<string, string> = {
                    DEPOSIT: 'Chờ nộp cọc',
                    TRIAL: 'Đang dạy thử',
                    TEACHING: 'Đang giảng dạy',
                    CLOSED: 'Đã kết thúc',
                  };
                  const statusCards = [
                    { status: 'DEPOSIT', label: 'Chờ nộp cọc', count: classes.filter((c) => c.status === 'DEPOSIT').length, activeCls: 'border-amber-400 bg-amber-50', numCls: 'text-amber-700' },
                    { status: 'TRIAL', label: 'Đang dạy thử', count: classes.filter((c) => c.status === 'TRIAL').length, activeCls: 'border-indigo-400 bg-indigo-50', numCls: 'text-indigo-700' },
                    { status: 'TEACHING', label: 'Đang giảng dạy', count: classes.filter((c) => c.status === 'TEACHING').length, activeCls: 'border-emerald-400 bg-emerald-50', numCls: 'text-emerald-700' },
                    { status: 'CLOSED', label: 'Đã kết thúc / Hủy', count: classes.filter((c) => c.status === 'CLOSED').length, activeCls: 'border-slate-400 bg-slate-100', numCls: 'text-slate-700' },
                  ];
                  const hasClassFilter = classStatusFilter !== 'ALL' || searchQuery.trim() !== '';

                  return (
                    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4 text-left">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100">
                        <div>
                          <h3 className="text-lg font-bold text-slate-800">Quản Lý & Tra Cứu Lớp Học</h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Theo dõi chi tiết lịch học, điểm danh, nhật ký học tập và đối soát cọc toàn hệ thống
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => fetchClasses()}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới
                          </button>
                          <button
                            type="button"
                            onClick={() => setClassViewMode(classViewMode === 'kanban' ? 'table' : 'kanban')}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5"
                          >
                            {classViewMode === 'kanban' ? <List size={14} /> : <LayoutGrid size={14} />}
                            <span>{classViewMode === 'kanban' ? 'Dạng Bảng' : 'Dạng Kanban'}</span>
                          </button>
                        </div>
                      </div>

                      {/* 4 thẻ lọc nhanh theo trạng thái */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {statusCards.map((card) => {
                          const isSelected = classStatusFilter === card.status;
                          return (
                            <button
                              key={card.status}
                              type="button"
                              onClick={() => {
                                setClassStatusFilter(isSelected ? 'ALL' : card.status);
                                setClassPage(1);
                              }}
                              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                                isSelected ? card.activeCls + ' ring-1 ring-inset ring-current/10' : 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-100/80'
                              }`}
                            >
                              <div className="text-[11px] font-semibold text-slate-500">{card.label}</div>
                              <div className={`text-xl font-black font-mono mt-0.5 ${card.numCls}`}>{card.count}</div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Thanh lọc & tìm kiếm */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
                        <span className="text-slate-500">
                          Tìm thấy <strong className="text-slate-700">{filteredClasses.length}</strong> lớp học
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="relative flex-1 min-w-[190px] sm:w-56">
                            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              placeholder="Tìm mã lớp, HS, GS, môn..."
                              value={searchQuery}
                              onChange={(e) => handleSearchChange(e.target.value)}
                              className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
                            />
                          </div>
                          <select
                            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
                            value={classStatusFilter}
                            onChange={(e) => { setClassStatusFilter(e.target.value); setClassPage(1); }}
                          >
                            <option value="ALL">Tất cả trạng thái</option>
                            <option value="TEACHING">Đang giảng dạy</option>
                            <option value="TRIAL">Đang dạy thử</option>
                            <option value="DEPOSIT">Chờ nộp cọc</option>
                            <option value="CLOSED">Đã kết thúc / Hủy</option>
                          </select>
                          {hasClassFilter && (
                            <button
                              type="button"
                              onClick={() => {
                                setClassStatusFilter('ALL');
                                handleSearchChange('');
                              }}
                              className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw size={12} /> Xóa lọc
                            </button>
                          )}
                        </div>
                      </div>

                      {classViewMode === 'kanban' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                          {[
                            { status: 'DEPOSIT', title: 'Chờ nộp cọc', badgeCls: 'bg-amber-100 text-amber-800', borderCls: 'border-amber-200' },
                            { status: 'TRIAL', title: 'Đang dạy thử', badgeCls: 'bg-indigo-100 text-indigo-800', borderCls: 'border-indigo-200' },
                            { status: 'TEACHING', title: 'Đang giảng dạy', badgeCls: 'bg-emerald-100 text-emerald-800', borderCls: 'border-emerald-200' },
                            { status: 'CLOSED', title: 'Đã kết thúc / Hủy', badgeCls: 'bg-slate-200 text-slate-700', borderCls: 'border-slate-200' },
                          ].map((col) => {
                            const colItems = filteredClasses.filter((c) => c.status === col.status);
                            return (
                              <div key={col.status} className={`bg-slate-50/90 rounded-2xl border ${col.borderCls} p-3 space-y-3`}>
                                <div className="flex items-center justify-between px-1">
                                  <span className="text-xs font-extrabold text-slate-800">{col.title}</span>
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${col.badgeCls}`}>
                                    {colItems.length}
                                  </span>
                                </div>
                                <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-0.5">
                                  {colItems.length === 0 ? (
                                    <div className="p-4 text-center text-[11px] text-slate-400 bg-white/70 rounded-xl border border-dashed border-slate-200">
                                      Chưa có lớp
                                    </div>
                                  ) : (
                                    colItems.map((cls) => (
                                      <div key={cls.id} className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs space-y-2 hover:border-indigo-300 transition-colors">
                                        <div className="flex items-start justify-between gap-2">
                                          <div className="font-bold text-xs text-slate-800">
                                            {cls.tutorRequest?.subject || 'Lớp'} • {cls.tutorRequest?.grade || cls.student?.grade}
                                          </div>
                                          <span className="font-mono text-[10px] text-slate-400">#{cls.id.slice(0, 6)}</span>
                                        </div>
                                        <div className="text-[11px] text-slate-600 space-y-0.5">
                                          <div>HS: <strong className="text-slate-800">{cls.student?.fullName || '—'}</strong></div>
                                          <div>GS: <strong className="text-indigo-700">{cls.tutor?.fullName || 'Chưa phân công'}</strong></div>
                                        </div>
                                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                                          <span className="font-mono font-bold text-emerald-600">
                                            {Number(cls.tutorWageRate || cls.hourlyRate || 0).toLocaleString('vi-VN')}đ/b
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => handleOpenClassDetail(cls.id)}
                                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg font-bold cursor-pointer inline-flex items-center gap-1"
                                          >
                                            <Eye size={12} /> 360°
                                          </button>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : filteredClasses.length === 0 ? (
                        <div className="py-14 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                          {classes.length === 0
                            ? 'Chưa có lớp học nào trên hệ thống.'
                            : 'Không tìm thấy lớp học nào khớp bộ lọc hiện tại.'}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="overflow-x-auto rounded-xl border border-slate-200">
                            <table className="w-full text-left text-xs min-w-[820px]">
                              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                                <tr>
                                  <th className="px-5 py-3.5">Mã Lớp / Môn</th>
                                  <th className="px-4 py-3.5">Học Sinh</th>
                                  <th className="px-4 py-3.5">Gia Sư Đảm Nhiệm</th>
                                  <th className="px-4 py-3.5 text-right">Thù Lao / Buổi</th>
                                  <th className="px-4 py-3.5 text-center">Trạng Thái</th>
                                  <th className="px-4 py-3.5 text-center">Buổi Đã Dạy</th>
                                  <th className="px-5 py-3.5 text-center">Thao Tác</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {paginatedClasses.map((cls) => (
                                  <tr key={cls.id} className="hover:bg-slate-50/70">
                                    <td className="px-5 py-3.5">
                                      <div className="font-bold text-slate-800">
                                        {cls.tutorRequest?.subject || 'Lớp học'} - {cls.tutorRequest?.grade || cls.student?.grade}
                                      </div>
                                      <div className="font-mono text-[10px] text-indigo-600">#{cls.id.slice(0, 8)}</div>
                                    </td>
                                    <td className="px-4 py-3.5">
                                      <div className="font-bold text-slate-800">{cls.student?.fullName || 'Chưa rõ'}</div>
                                      <div className="text-[11px] text-slate-400">PH: {cls.parent?.fullName}</div>
                                    </td>
                                    <td className="px-4 py-3.5">
                                      <div className="font-bold text-slate-800">{cls.tutor?.fullName || 'Chưa phân công'}</div>
                                    </td>
                                    <td className="px-4 py-3.5 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                                      {Number(cls.tutorWageRate || cls.hourlyRate || 0).toLocaleString('vi-VN')} đ/b
                                    </td>
                                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                        cls.status === 'TEACHING' ? 'bg-emerald-100 text-emerald-800' :
                                        cls.status === 'TRIAL' ? 'bg-indigo-100 text-indigo-800' :
                                        cls.status === 'DEPOSIT' ? 'bg-amber-100 text-amber-800' :
                                        'bg-slate-100 text-slate-600'
                                      }`}>
                                        {CLASS_STATUS_LABELS[cls.status] || cls.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3.5 text-center font-bold text-slate-700 whitespace-nowrap">
                                      {cls._count?.sessions || 0} buổi
                                    </td>
                                    <td className="px-5 py-3.5 text-center whitespace-nowrap">
                                      <button
                                        type="button"
                                        onClick={() => handleOpenClassDetail(cls.id)}
                                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                                      >
                                        <Eye size={13} /> Chi Tiết 360°
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {renderPagination(classPage, totalClassPages, filteredClasses.length, setClassPage)}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* ⭐ TAB 5: QUẢN LÝ ĐÁNH GIÁ (UC-ADM-16) */}
                {activeTab === 'disputes' && (
                  <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">Đánh Giá, Khiếu Nại & Bảo Hành</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Theo dõi chất lượng dạy học thực tế, giải quyết khiếu nại ca dạy và xử lý đổi gia sư</p>
                      </div>

                      <div className="flex items-center gap-2 max-w-full flex-wrap">
                        <button
                          type="button"
                          onClick={() => fetchDisputesAndReviews()}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới
                        </button>
                        <div className="flex overflow-x-auto bg-slate-100 p-1 rounded-xl border border-slate-200/80 max-w-full gap-1">
                        <button
                          onClick={() => setDisputeSubTab('reviews')}
                          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                            disputeSubTab === 'reviews' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-800'
                          }`}
                        >
                          <Star size={13} /> Đánh Giá Phụ Huynh ({reviewsList.length})
                        </button>
                        <button
                          onClick={() => setDisputeSubTab('disputes')}
                          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                            disputeSubTab === 'disputes' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-800'
                          }`}
                        >
                          <AlertTriangle size={13} /> Khiếu Nại Ca Dạy ({disputesList.length})
                        </button>
                        <button
                          onClick={() => setDisputeSubTab('warranty')}
                          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                            disputeSubTab === 'warranty' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-800'
                          }`}
                        >
                          <RefreshCw size={13} /> Bảo Hành / Đổi Gia Sư ({warrantyRequests.length})
                        </button>
                        </div>
                      </div>
                    </div>

                    {/* Kiểm duyệt đánh giá (UC-ADM-16) — tối ưu cho 100+ đánh giá */}
                    {disputeSubTab === 'reviews' && (() => {
                      const q = (reviewSearch || searchQuery).trim().toLowerCase();
                      const starCounts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
                      let ratingSum = 0;
                      let hiddenCount = 0;
                      let unrepliedCount = 0;
                      reviewsList.forEach((r) => {
                        const s = Math.max(1, Math.min(5, Math.round(Number(r.rating || 5))));
                        starCounts[s] += 1;
                        ratingSum += Number(r.rating || 5);
                        if (r.status === 'HIDDEN') hiddenCount += 1;
                        if (!r.adminResponse) unrepliedCount += 1;
                      });
                      const avgRating = reviewsList.length > 0 ? (ratingSum / reviewsList.length).toFixed(1) : '0.0';
                      const positivePct = reviewsList.length > 0
                        ? Math.round(((starCounts[5] + starCounts[4]) / reviewsList.length) * 100)
                        : 0;

                      const filteredReviews = reviewsList
                        .filter((rev) => {
                          const rating = Number(rev.rating || 5);
                          const matchStar =
                            reviewStarFilter === 'ALL' ||
                            (reviewStarFilter === 'LOW' ? rating <= 2 : Math.round(rating) === Number(reviewStarFilter));
                          const matchStatus =
                            reviewStatusFilter === 'ALL' ||
                            (reviewStatusFilter === 'VISIBLE' && rev.status !== 'HIDDEN') ||
                            (reviewStatusFilter === 'HIDDEN' && rev.status === 'HIDDEN') ||
                            (reviewStatusFilter === 'UNREPLIED' && !rev.adminResponse) ||
                            (reviewStatusFilter === 'REPLIED' && Boolean(rev.adminResponse));
                          const matchSearch =
                            !q ||
                            (rev.parent?.fullName || '').toLowerCase().includes(q) ||
                            (rev.class?.student?.fullName || '').toLowerCase().includes(q) ||
                            (rev.class?.tutor?.fullName || rev.tutor?.fullName || '').toLowerCase().includes(q) ||
                            (rev.class?.tutorRequest?.subject || '').toLowerCase().includes(q) ||
                            (rev.comment || '').toLowerCase().includes(q);
                          return matchStar && matchStatus && matchSearch;
                        })
                        .sort((a, b) => {
                          const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                          const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                          const rA = Number(a.rating || 5);
                          const rB = Number(b.rating || 5);
                          if (reviewSortBy === 'OLDEST') return tA - tB;
                          if (reviewSortBy === 'LOWEST') return rA - rB || tB - tA;
                          if (reviewSortBy === 'HIGHEST') return rB - rA || tB - tA;
                          return tB - tA;
                        });

                      const totalReviewPages = Math.max(1, Math.ceil(filteredReviews.length / pageSize));
                      const safeReviewPage = Math.min(reviewPage, totalReviewPages);
                      const pagedReviews = filteredReviews.slice((safeReviewPage - 1) * pageSize, safeReviewPage * pageSize);
                      const hasReviewFilter =
                        reviewStarFilter !== 'ALL' ||
                        reviewStatusFilter !== 'ALL' ||
                        reviewSortBy !== 'NEWEST' ||
                        reviewSearch.trim() !== '';

                      return (
                        <div className="space-y-4">
                          {/* Tổng quan & biểu đồ thanh 5→1 sao (bấm để lọc nhanh) */}
                          {reviewsList.length > 0 && (
                            <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center gap-5">
                              <div className="flex items-center gap-4 lg:pr-5 lg:border-r border-slate-200 shrink-0">
                                <div className="text-center min-w-[82px]">
                                  <div className="text-3xl font-black text-slate-900 font-mono leading-none">{avgRating}</div>
                                  <div className="flex items-center justify-center gap-0.5 mt-1.5">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                      <Star
                                        key={i}
                                        size={12}
                                        className={i <= Math.round(Number(avgRating)) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}
                                      />
                                    ))}
                                  </div>
                                  <div className="text-[10px] font-semibold text-slate-500 mt-1">{reviewsList.length} đánh giá</div>
                                </div>
                                <div className="space-y-1 text-[11px] text-slate-600">
                                  <div>Hài lòng (4–5★): <strong className="text-emerald-700">{positivePct}%</strong></div>
                                  <div>Cần chú ý (1–2★): <strong className="text-rose-600">{starCounts[1] + starCounts[2]}</strong></div>
                                  <div>Chưa phản hồi: <strong className="text-amber-700">{unrepliedCount}</strong></div>
                                  <div>Đang ẩn: <strong className="text-slate-800">{hiddenCount}</strong></div>
                                </div>
                              </div>

                              <div className="flex-1 space-y-1 min-w-0">
                                {[5, 4, 3, 2, 1].map((star) => {
                                  const count = starCounts[star] || 0;
                                  const pct = reviewsList.length > 0 ? Math.round((count / reviewsList.length) * 100) : 0;
                                  const key: '5' | '4' | '3' | 'LOW' = star <= 2 ? 'LOW' : (String(star) as '5' | '4' | '3');
                                  const isActive = reviewStarFilter === key && (star > 2 || reviewStarFilter === 'LOW');
                                  return (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => {
                                        setReviewStarFilter((prev) => (prev === key ? 'ALL' : key));
                                        setReviewPage(1);
                                      }}
                                      className={`w-full flex items-center gap-2 px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                                        isActive ? 'bg-amber-100/80 ring-1 ring-amber-300' : 'hover:bg-white'
                                      }`}
                                    >
                                      <span className="text-[11px] font-bold text-slate-600 w-8 flex items-center gap-0.5 shrink-0">
                                        {star} <Star size={10} className="fill-amber-400 text-amber-400" />
                                      </span>
                                      <div className="flex-1 h-2 bg-slate-200/80 rounded-full overflow-hidden">
                                        <div
                                          className={`h-full rounded-full ${star >= 4 ? 'bg-amber-400' : star === 3 ? 'bg-sky-400' : 'bg-rose-400'}`}
                                          style={{ width: `${pct}%` }}
                                        />
                                      </div>
                                      <span className="text-[11px] font-mono text-slate-500 w-16 text-right shrink-0">
                                        {count} ({pct}%)
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Thanh lọc đa tiêu chí + chuyển đổi Bảng / Thẻ */}
                          {reviewsList.length > 0 && (
                            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
                              <div className="relative flex-1 min-w-[200px] xl:max-w-sm">
                                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                  type="text"
                                  value={reviewSearch}
                                  onChange={(e) => {
                                    setReviewSearch(e.target.value);
                                    setReviewPage(1);
                                  }}
                                  placeholder="Tìm phụ huynh, gia sư, môn học, nội dung..."
                                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                                />
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <select
                                  value={reviewStarFilter}
                                  onChange={(e) => {
                                    setReviewStarFilter(e.target.value as any);
                                    setReviewPage(1);
                                  }}
                                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
                                >
                                  <option value="ALL">Mọi số sao</option>
                                  <option value="5">5 sao ({starCounts[5]})</option>
                                  <option value="4">4 sao ({starCounts[4]})</option>
                                  <option value="3">3 sao ({starCounts[3]})</option>
                                  <option value="LOW">1–2 sao ({starCounts[1] + starCounts[2]})</option>
                                </select>

                                <select
                                  value={reviewStatusFilter}
                                  onChange={(e) => {
                                    setReviewStatusFilter(e.target.value as any);
                                    setReviewPage(1);
                                  }}
                                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
                                >
                                  <option value="ALL">Mọi trạng thái</option>
                                  <option value="VISIBLE">Đang hiển thị</option>
                                  <option value="HIDDEN">Đã ẩn ({hiddenCount})</option>
                                  <option value="UNREPLIED">Chưa phản hồi ({unrepliedCount})</option>
                                  <option value="REPLIED">Đã phản hồi</option>
                                </select>

                                <select
                                  value={reviewSortBy}
                                  onChange={(e) => {
                                    setReviewSortBy(e.target.value as any);
                                    setReviewPage(1);
                                  }}
                                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
                                >
                                  <option value="NEWEST">Mới nhất</option>
                                  <option value="OLDEST">Cũ nhất</option>
                                  <option value="LOWEST">Sao thấp → cao</option>
                                  <option value="HIGHEST">Sao cao → thấp</option>
                                </select>

                                {hasReviewFilter && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReviewStarFilter('ALL');
                                      setReviewStatusFilter('ALL');
                                      setReviewSortBy('NEWEST');
                                      setReviewSearch('');
                                      setReviewPage(1);
                                    }}
                                    className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <RotateCcw size={12} /> Xóa lọc
                                  </button>
                                )}

                                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                                  <button
                                    type="button"
                                    onClick={() => setReviewViewMode('table')}
                                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                                      reviewViewMode === 'table' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
                                    }`}
                                  >
                                    <List size={12} /> Bảng
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setReviewViewMode('cards')}
                                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                                      reviewViewMode === 'cards' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
                                    }`}
                                  >
                                    <LayoutGrid size={12} /> Thẻ
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Nội dung danh sách */}
                          {reviewsList.length === 0 ? (
                            <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                              <Star size={36} className="mx-auto text-amber-400 mb-2 opacity-60" />
                              <h4 className="text-sm font-bold text-slate-700">Chưa có đánh giá nào từ phụ huynh!</h4>
                              <p className="text-xs text-slate-400">Các đánh giá sau buổi học sẽ hiển thị tại đây.</p>
                            </div>
                          ) : pagedReviews.length === 0 ? (
                            <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                              Không tìm thấy đánh giá nào phù hợp bộ lọc hiện tại.
                            </div>
                          ) : reviewViewMode === 'table' ? (
                            <div className="space-y-3">
                              <div className="overflow-x-auto rounded-xl border border-slate-200">
                                <table className="w-full text-left text-xs min-w-[820px]">
                                  <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                                    <tr>
                                      <th className="px-4 py-3">Phụ Huynh / Lớp</th>
                                      <th className="px-3 py-3">Gia Sư</th>
                                      <th className="px-3 py-3 text-center">Số Sao</th>
                                      <th className="px-3 py-3">Nhận Xét</th>
                                      <th className="px-3 py-3 text-center">Trạng Thái</th>
                                      <th className="px-4 py-3 text-right">Thao Tác</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {pagedReviews.map((rev) => {
                                      const rating = Number(rev.rating || 5);
                                      const isLow = rating <= 2;
                                      return (
                                        <tr
                                          key={rev.id}
                                          onClick={() => setReviewDetail(rev)}
                                          className={`cursor-pointer transition-colors ${isLow ? 'bg-rose-50/35 hover:bg-rose-50/70' : 'hover:bg-slate-50/80'}`}
                                        >
                                          <td className="px-4 py-2.5">
                                            <div className="font-bold text-slate-800 truncate max-w-[160px]">
                                              {rev.parent?.fullName || 'Phụ huynh'}
                                            </div>
                                            <div className="text-[11px] text-slate-400 truncate max-w-[160px]">
                                              {rev.class?.tutorRequest?.subject || 'Lớp'}
                                              {rev.class?.student?.fullName ? ` • ${rev.class.student.fullName}` : ''}
                                            </div>
                                          </td>
                                          <td className="px-3 py-2.5">
                                            <div className="font-semibold text-indigo-700 truncate max-w-[140px]">
                                              {rev.class?.tutor?.fullName || rev.tutor?.fullName || '—'}
                                            </div>
                                            <div className="text-[10px] text-slate-400">
                                              {rev.createdAt ? formatDate(rev.createdAt) : ''}
                                            </div>
                                          </td>
                                          <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                            <span
                                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                                                rating >= 4
                                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                  : rating === 3
                                                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                                              }`}
                                            >
                                              {rating.toFixed(1)} <Star size={11} className="fill-current" />
                                            </span>
                                          </td>
                                          <td className="px-3 py-2.5 max-w-[260px]">
                                            <p className="text-slate-600 line-clamp-1" title={rev.comment || ''}>
                                              {rev.comment || <span className="italic text-slate-400">Không có nhận xét</span>}
                                            </p>
                                            {rev.adminResponse && (
                                              <span className="inline-block mt-0.5 text-[10px] font-semibold text-indigo-600">
                                                Đã có phản hồi Admin
                                              </span>
                                            )}
                                          </td>
                                          <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                            <span
                                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                rev.status !== 'HIDDEN'
                                                  ? 'bg-emerald-100 text-emerald-800'
                                                  : 'bg-rose-100 text-rose-800'
                                              }`}
                                            >
                                              {rev.status !== 'HIDDEN' ? 'Hiển thị' : 'Đã ẩn'}
                                            </span>
                                          </td>
                                          <td className="px-4 py-2.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                            <div className="inline-flex items-center gap-1.5">
                                              <button
                                                type="button"
                                                onClick={() => setReviewDetail(rev)}
                                                className="px-2 py-1 bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 rounded-lg text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
                                              >
                                                <Eye size={11} /> Xem
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => handleToggleReviewVisibility(rev.id)}
                                                className="px-2 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-[11px] font-semibold cursor-pointer"
                                              >
                                                {rev.status !== 'HIDDEN' ? 'Ẩn' : 'Hiện'}
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => setReviewReplyModal({ isOpen: true, reviewId: rev.id, parentName: rev.parent?.fullName, response: rev.adminResponse || '' })}
                                                className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[11px] font-bold cursor-pointer"
                                              >
                                                Phản hồi
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                              {renderPagination(safeReviewPage, totalReviewPages, filteredReviews.length, setReviewPage)}
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {pagedReviews.map((rev) => (
                                  <div key={rev.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <div className="text-xs font-bold text-slate-800">{rev.parent?.fullName || 'Phụ huynh'}</div>
                                        <div className="text-[11px] text-slate-400">Gia sư: <strong>{rev.class?.tutor?.fullName || rev.tutor?.fullName}</strong></div>
                                      </div>
                                      <div className="flex text-amber-400">
                                        {[...Array(5)].map((_, i) => (
                                          <Star key={i} size={13} className={i < (rev.rating || 5) ? 'fill-amber-400' : 'text-slate-200'} />
                                        ))}
                                      </div>
                                    </div>
                                    <p className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-100 italic">
                                      "{rev.comment || 'Không có nhận xét'}"
                                    </p>
                                    {rev.adminResponse && (
                                      <div className="text-[11px] bg-indigo-50 border border-indigo-100 p-2.5 rounded-xl text-indigo-900">
                                        <strong>Phản hồi từ Admin:</strong> {rev.adminResponse}
                                      </div>
                                    )}
                                    <div className="flex justify-between items-center pt-1 border-t border-slate-200">
                                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${rev.status !== 'HIDDEN' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                                        {rev.status !== 'HIDDEN' ? 'Đang hiển thị' : 'Đã ẩn'}
                                      </span>
                                      <div className="flex gap-2">
                                        <button
                                          type="button"
                                          onClick={() => handleToggleReviewVisibility(rev.id)}
                                          className="text-xs text-slate-600 hover:text-indigo-600 font-semibold cursor-pointer"
                                        >
                                          {rev.status !== 'HIDDEN' ? 'Ẩn đánh giá' : 'Hiện đánh giá'}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setReviewReplyModal({ isOpen: true, reviewId: rev.id, parentName: rev.parent?.fullName, response: rev.adminResponse || '' })}
                                          className="text-xs text-indigo-600 font-bold hover:underline cursor-pointer"
                                        >
                                          Phản hồi từ Admin
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              {renderPagination(safeReviewPage, totalReviewPages, filteredReviews.length, setReviewPage)}
                            </div>
                          )}

                          {/* Modal chi tiết đánh giá căn giữa */}
                          {reviewDetail && (
                            <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                              <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden text-left">
                                <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-start justify-between gap-3">
                                  <div>
                                    <h4 className="text-base font-extrabold text-slate-800">
                                      Chi tiết đánh giá từ {reviewDetail.parent?.fullName || 'Phụ huynh'}
                                    </h4>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                      Gia sư: <strong>{reviewDetail.class?.tutor?.fullName || reviewDetail.tutor?.fullName || '—'}</strong>
                                      {reviewDetail.class?.student?.fullName ? ` • HS: ${reviewDetail.class.student.fullName}` : ''}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setReviewDetail(null)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                                  >
                                    <X size={18} />
                                  </button>
                                </div>
                                <div className="p-6 space-y-4 text-xs">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1">
                                      {[1, 2, 3, 4, 5].map((i) => (
                                        <Star
                                          key={i}
                                          size={16}
                                          className={i <= Math.round(Number(reviewDetail.rating || 5)) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
                                        />
                                      ))}
                                      <span className="ml-1.5 font-black text-slate-800 font-mono">
                                        {Number(reviewDetail.rating || 5).toFixed(1)} / 5.0
                                      </span>
                                    </div>
                                    <span className="text-[11px] text-slate-400">
                                      {reviewDetail.createdAt ? formatDate(reviewDetail.createdAt) : ''}
                                    </span>
                                  </div>

                                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 leading-relaxed whitespace-pre-line">
                                    {reviewDetail.comment || 'Phụ huynh không để lại nhận xét chi tiết.'}
                                  </div>

                                  {reviewDetail.adminResponse && (
                                    <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-900 space-y-1">
                                      <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Phản hồi từ Admin</div>
                                      <p className="leading-relaxed whitespace-pre-line">{reviewDetail.adminResponse}</p>
                                    </div>
                                  )}
                                </div>
                                <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleToggleReviewVisibility(reviewDetail.id);
                                      setReviewDetail(null);
                                    }}
                                    className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                                  >
                                    {reviewDetail.status !== 'HIDDEN' ? 'Ẩn đánh giá' : 'Hiện đánh giá'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const target = reviewDetail;
                                      setReviewDetail(null);
                                      setReviewReplyModal({ isOpen: true, reviewId: target.id, parentName: target.parent?.fullName, response: target.adminResponse || '' });
                                    }}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                                  >
                                    Phản hồi Admin
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setReviewDetail(null)}
                                    className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer"
                                  >
                                    Đóng
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Khiếu nại buổi dạy */}
                    {disputeSubTab === 'disputes' && (() => {
                      const q = searchQuery.trim().toLowerCase();
                      const filteredDisputes = disputesList.filter((dis) => {
                        if (!q) return true;
                        return (
                          (dis.reason || '').toLowerCase().includes(q) ||
                          (dis.session?.class?.student?.fullName || '').toLowerCase().includes(q) ||
                          (dis.session?.class?.tutorRequest?.subject || '').toLowerCase().includes(q)
                        );
                      });
                      const totalDisputePages = Math.max(1, Math.ceil(filteredDisputes.length / pageSize));
                      const safeDisputePage = Math.min(disputeListPage, totalDisputePages);
                      const pagedDisputes = filteredDisputes.slice((safeDisputePage - 1) * pageSize, safeDisputePage * pageSize);

                      return (
                        <div className="space-y-4">
                          {disputesList.length === 0 ? (
                            <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                              <CheckCircle2 size={36} className="mx-auto text-emerald-500 mb-2 opacity-60" />
                              <h4 className="text-sm font-bold text-slate-700">Không có khiếu nại buổi dạy nào!</h4>
                              <p className="text-xs text-slate-400">Tất cả các ca dạy đều diễn ra bình thường.</p>
                            </div>
                          ) : pagedDisputes.length === 0 ? (
                            <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                              Không tìm thấy khiếu nại nào khớp từ khóa tìm kiếm.
                            </div>
                          ) : (
                            <>
                              <div className="grid grid-cols-1 gap-4">
                                {pagedDisputes.map((dis) => (
                                  <div key={dis.id} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                                    <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-slate-200">
                                      <div className="font-bold text-sm text-slate-800">
                                        Lớp: {dis.session?.class?.student?.fullName || 'Học sinh'} ({dis.session?.class?.tutorRequest?.subject || 'Môn học'})
                                      </div>
                                      <span className="text-xs text-slate-400">
                                        {formatDate(dis.createdAt)}
                                      </span>
                                    </div>
                                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                                      <strong>Lý do khiếu nại từ Phụ huynh:</strong> {dis.reason}
                                    </div>
                                    <div className="flex flex-wrap justify-end gap-2 pt-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmModal({
                                            isOpen: true,
                                            title: 'Xác nhận hủy ca dạy',
                                            message: `Hủy buổi học của học sinh ${dis.session?.class?.student?.fullName || ''} (sẽ không tính vào đối soát học phí tháng giữa Phụ huynh và Gia sư)?`,
                                            isDestructive: true,
                                            onConfirm: () => handleResolveSessionDispute(dis.id, 'RESOLVED_CANCEL'),
                                          })
                                        }
                                        className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                      >
                                        Hủy Ca Dạy (Không tính buổi)
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmModal({
                                            isOpen: true,
                                            title: 'Xác nhận buổi học hợp lệ',
                                            message: `Công nhận buổi học của học sinh ${dis.session?.class?.student?.fullName || ''} là hợp lệ và tính vào đối soát tháng?`,
                                            isDestructive: false,
                                            onConfirm: () => handleResolveSessionDispute(dis.id, 'RESOLVED_CONFIRM'),
                                          })
                                        }
                                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                      >
                                        Công Nhận Buổi Học Hợp Lệ
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              {renderPagination(safeDisputePage, totalDisputePages, filteredDisputes.length, setDisputeListPage)}
                            </>
                          )}
                        </div>
                      );
                    })()}

                    {/* Bảo hành / Đổi gia sư */}
                    {disputeSubTab === 'warranty' && (() => {
                      const q = searchQuery.trim().toLowerCase();
                      const filteredWarranty = warrantyRequests.filter((cls) => {
                        if (!q) return true;
                        return (
                          (cls.student?.fullName || '').toLowerCase().includes(q) ||
                          (cls.parent?.fullName || '').toLowerCase().includes(q) ||
                          (cls.tutor?.fullName || '').toLowerCase().includes(q) ||
                          (cls.tutorRequest?.subject || '').toLowerCase().includes(q) ||
                          (cls.cancelReason || '').toLowerCase().includes(q)
                        );
                      });
                      const totalWarrantyPages = Math.max(1, Math.ceil(filteredWarranty.length / pageSize));
                      const safeWarrantyPage = Math.min(warrantyPage, totalWarrantyPages);
                      const pagedWarranty = filteredWarranty.slice((safeWarrantyPage - 1) * pageSize, safeWarrantyPage * pageSize);

                      return (
                        <div className="space-y-4">
                          {warrantyRequests.length === 0 ? (
                            <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                              <CheckCircle2 size={36} className="mx-auto text-emerald-500 mb-2 opacity-60" />
                              <h4 className="text-sm font-bold text-slate-700">Không có yêu cầu đổi gia sư / dừng lớp nào!</h4>
                              <p className="text-xs text-slate-400">Các lớp học chính thức đang vận hành ổn định.</p>
                            </div>
                          ) : pagedWarranty.length === 0 ? (
                            <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                              Không tìm thấy yêu cầu bảo hành nào khớp từ khóa tìm kiếm.
                            </div>
                          ) : (
                            <>
                              <div className="grid grid-cols-1 gap-4">
                                {pagedWarranty.map((cls) => (
                                  <div key={cls.id} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                                    <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-slate-200">
                                      <div>
                                        <div className="font-bold text-sm text-slate-800">
                                          {cls.tutorRequest?.subject || 'Môn học'} ({cls.tutorRequest?.grade || cls.student?.grade}) — HS: {cls.student?.fullName}
                                        </div>
                                        <div className="text-xs text-slate-500 mt-0.5">
                                          Phụ huynh: <strong>{cls.parent?.fullName}</strong> • Gia sư hiện tại: <strong>{cls.tutor?.fullName || 'Chưa rõ'}</strong>
                                        </div>
                                      </div>
                                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                                        Chờ xử lý đổi gia sư
                                      </span>
                                    </div>
                                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
                                      <strong>Lý do yêu cầu:</strong> {cls.cancelReason || 'Phụ huynh yêu cầu đổi gia sư'}
                                    </div>
                                    <div className="flex flex-wrap justify-end gap-2 pt-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmModal({
                                            isOpen: true,
                                            title: 'Từ chối yêu cầu đổi gia sư',
                                            message: `Bạn muốn từ chối yêu cầu đổi gia sư cho lớp ${cls.tutorRequest?.subject || ''} (HS: ${cls.student?.fullName || ''}) và giữ nguyên lớp tiếp tục?`,
                                            isDestructive: false,
                                            onConfirm: () => handleResolveWarranty(cls.id, 'DISMISS'),
                                          })
                                        }
                                        className="px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                      >
                                        Từ chối (Tiếp tục lớp)
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmModal({
                                            isOpen: true,
                                            title: 'Chấp nhận đổi gia sư mới',
                                            message: `Chấp nhận bảo hành và mở lại yêu cầu ghép gia sư mới cho lớp ${cls.tutorRequest?.subject || ''} (HS: ${cls.student?.fullName || ''})?`,
                                            isDestructive: true,
                                            onConfirm: () => handleResolveWarranty(cls.id, 'REPLACE_TUTOR'),
                                          })
                                        }
                                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                      >
                                        Chấp nhận Đổi Gia Sư Mới
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              {renderPagination(safeWarrantyPage, totalWarrantyPages, filteredWarranty.length, setWarrantyPage)}
                            </>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* 📈 TAB 6: BÁO CÁO THỐNG KÊ (UC-ADM-17..18) */}
                {activeTab === 'reports' && (
                  <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-800">Báo Cáo Thống Kê & Dòng Tiền Ký Quỹ</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Bảng đối soát chi tiết dòng tiền cọc ký quỹ và doanh thu dịch vụ trung tâm</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 print:hidden">
                        <button
                          type="button"
                          onClick={() => {
                            fetchStats();
                            fetchClasses();
                            fetchTutors();
                            fetchParents();
                          }}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-colors"
                        >
                          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors"
                        >
                          <Printer size={14} /> In / Xuất PDF
                        </button>
                        <button
                          onClick={handleExportCSV}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-2 transition-colors"
                        >
                          <Download size={14} /> Xuất Báo Cáo Excel (.CSV)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-5 bg-amber-50/60 border border-amber-200 rounded-2xl space-y-1">
                        <span className="text-[11px] font-bold text-amber-800 uppercase block">Tổng Cọc Đã Tiếp Nhận (Escrow)</span>
                        <div className="text-2xl font-black text-amber-600 font-mono">
                          {Number(escrowStats?.totalDepositCollected ?? escrowStats?.totalHeldDeposit ?? 0).toLocaleString('vi-VN')} đ
                        </div>
                        <p className="text-[11px] text-slate-500">Tổng tiền cọc cam kết các lớp đã nộp qua hệ thống</p>
                      </div>

                      <div className="p-5 bg-indigo-50/60 border border-indigo-200 rounded-2xl space-y-1">
                        <span className="text-[11px] font-bold text-indigo-800 uppercase block">Doanh Thu Trung Tâm (Phí & Phạt Cọc)</span>
                        <div className="text-2xl font-black text-indigo-600 font-mono">
                          {Number(escrowStats?.totalCenterRevenue ?? escrowStats?.netEscrowRevenue ?? escrowStats?.totalForfeitedDeposit ?? 0).toLocaleString('vi-VN')} đ
                        </div>
                        <p className="text-[11px] text-slate-500">Thu nhập trung tâm từ phí kết nối & cọc giữ lại</p>
                      </div>

                      <div className="p-5 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-1">
                        <span className="text-[11px] font-bold text-emerald-800 uppercase block">Cọc Đã Hoàn Cho Gia Sư</span>
                        <div className="text-2xl font-black text-emerald-600 font-mono">
                          {Number(escrowStats?.totalDepositRefunded ?? escrowStats?.totalRefundedDeposit ?? 0).toLocaleString('vi-VN')} đ
                        </div>
                        <p className="text-[11px] text-slate-500">Hoàn trả 100% hoặc hoàn chênh lệch giảm buổi</p>
                      </div>
                    </div>

                    {/* BIỂU ĐỒ TRỰC QUAN */}
                    {(() => {
                      const totalCollected = Number(escrowStats?.totalDepositCollected ?? escrowStats?.totalHeldDeposit ?? 0);
                      const totalRevenue = Number(escrowStats?.totalCenterRevenue ?? escrowStats?.netEscrowRevenue ?? escrowStats?.totalForfeitedDeposit ?? 0);
                      const totalRefunded = Number(escrowStats?.totalDepositRefunded ?? escrowStats?.totalRefundedDeposit ?? 0);
                      const maxMoney = Math.max(totalCollected, totalRevenue + totalRefunded, 1);

                      const reqNew = tutorRequests.filter((r) => r.status === 'NEW').length;
                      const reqConsulting = tutorRequests.filter((r) => r.status === 'CONSULTING').length;
                      const reqMatched = tutorRequests.filter((r) => r.status === 'MATCHED').length;
                      const clsTeaching = classes.filter((c) => c.status === 'TEACHING').length;
                      const clsClosed = classes.filter((c) => c.status === 'CLOSED').length;
                      const maxCount = Math.max(reqNew, reqConsulting, reqMatched, clsTeaching, clsClosed, 1);

                      const statusBars = [
                        { label: 'Yêu cầu mới', value: reqNew, color: 'bg-sky-500' },
                        { label: 'Đang ghép / Dạy thử', value: reqConsulting, color: 'bg-amber-500' },
                        { label: 'Đã khớp thành lớp', value: reqMatched, color: 'bg-indigo-600' },
                        { label: 'Lớp đang giảng dạy', value: clsTeaching, color: 'bg-emerald-500' },
                        { label: 'Lớp đã kết thúc', value: clsClosed, color: 'bg-slate-400' },
                      ];

                      return (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
                          {/* Chart 1: Trạng thái Yêu cầu & Lớp học */}
                          <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/40 space-y-4">
                            <div>
                              <h4 className="text-sm font-bold text-slate-800">Phân bố Trạng thái Yêu cầu & Lớp học</h4>
                              <p className="text-[11px] text-slate-400">Số lượng hồ sơ theo từng giai đoạn vận hành</p>
                            </div>
                            <div className="space-y-3">
                              {statusBars.map((b) => (
                                <div key={b.label} className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                    <span className="font-semibold text-slate-700">{b.label}</span>
                                    <span className="font-bold text-slate-900">{b.value}</span>
                                  </div>
                                  <div className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all duration-500 ${b.color}`}
                                      style={{ width: `${Math.max(4, Math.round((b.value / maxCount) * 100))}%` }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Chart 2: Cơ cấu Dòng tiền Ký quỹ */}
                          <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/40 space-y-4">
                            <div>
                              <h4 className="text-sm font-bold text-slate-800">Cơ cấu Dòng tiền Ký quỹ (Escrow)</h4>
                              <p className="text-[11px] text-slate-400">So sánh tỷ trọng cọc tiếp nhận, doanh thu giữ lại và hoàn trả</p>
                            </div>
                            <div className="space-y-3.5">
                              {[
                                { label: 'Tổng cọc đã tiếp nhận', val: totalCollected, color: 'bg-amber-500' },
                                { label: 'Doanh thu phí & phạt cọc', val: totalRevenue, color: 'bg-indigo-600' },
                                { label: 'Đã hoàn trả cho gia sư', val: totalRefunded, color: 'bg-emerald-500' },
                              ].map((m) => (
                                <div key={m.label} className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                    <span className="font-semibold text-slate-700">{m.label}</span>
                                    <span className="font-mono font-bold text-slate-900">{m.val.toLocaleString('vi-VN')} đ</span>
                                  </div>
                                  <div className="w-full h-3 bg-slate-200/80 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all duration-500 ${m.color}`}
                                      style={{ width: `${Math.max(m.val > 0 ? 6 : 0, Math.round((m.val / maxMoney) * 100))}%` }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Bảng đối soát tổng hợp dòng tiền ký quỹ */}
                    {(() => {
                      const totalCollected = Number(escrowStats?.totalDepositCollected ?? escrowStats?.totalHeldDeposit ?? 0);
                      const totalRevenue = Number(escrowStats?.totalCenterRevenue ?? escrowStats?.netEscrowRevenue ?? escrowStats?.totalForfeitedDeposit ?? 0);
                      const totalRefunded = Number(escrowStats?.totalDepositRefunded ?? escrowStats?.totalRefundedDeposit ?? 0);
                      const totalHolding = Math.max(0, totalCollected - totalRevenue - totalRefunded);
                      const pendingRefundAmt = refundSlips
                        .filter((s) => s.status === 'PENDING_TRANSFER' || s.status === 'TRANSFERRED' || s.status === 'DISPUTED')
                        .reduce((sum, s) => sum + Number(s.amount || 0), 0);
                      const rows = [
                        { label: 'Tổng tiền cọc đã tiếp nhận (Escrow)', note: 'Toàn bộ khoản cọc gia sư đã nộp nhận lớp', value: totalCollected, cls: 'text-amber-700' },
                        { label: 'Doanh thu trung tâm (Phí kết nối & phạt cọc)', note: 'Phí môi giới thu 1 lần theo quy chế nhận lớp', value: totalRevenue, cls: 'text-indigo-700' },
                        { label: 'Tiền cọc đã hoàn trả cho gia sư', note: 'Hoàn 100% hoặc hoàn chênh lệch giảm buổi', value: totalRefunded, cls: 'text-emerald-700' },
                        { label: 'Quỹ cọc đang tạm giữ', note: 'Chờ kết thúc giai đoạn dạy thử / đối soát', value: totalHolding, cls: 'text-slate-800' },
                        { label: 'Giá trị phiếu hoàn đang chờ xử lý', note: 'Bao gồm chờ chuyển, chờ GS xác nhận & khiếu nại', value: pendingRefundAmt, cls: 'text-rose-600' },
                      ];
                      return (
                        <div className="rounded-2xl border border-slate-200 overflow-hidden">
                          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Bảng đối soát dòng tiền ký quỹ</h4>
                            <span className="text-[11px] text-slate-400">Học phí tháng do PH trả trực tiếp cho GS</span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-slate-50/70 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-100">
                                <tr>
                                  <th className="px-5 py-2.5">Hạng mục</th>
                                  <th className="px-5 py-2.5">Diễn giải</th>
                                  <th className="px-5 py-2.5 text-right">Số tiền (VNĐ)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {rows.map((r) => (
                                  <tr key={r.label} className="hover:bg-slate-50/60">
                                    <td className="px-5 py-3 font-semibold text-slate-800">{r.label}</td>
                                    <td className="px-5 py-3 text-slate-500">{r.note}</td>
                                    <td className={`px-5 py-3 text-right font-mono font-bold whitespace-nowrap ${r.cls}`}>
                                      {r.value.toLocaleString('vi-VN')} đ
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* TAB 7: NHẬT KÝ HỆ THỐNG (AUDIT LOG) */}
                {activeTab === 'audit-logs' && <AuditLogTab />}
              </>
            ) : (
              <Outlet />
            )}

          </div>
        </main>

        <footer className="py-2.5 px-6 border-t border-slate-200/80 bg-white text-center text-[11px] text-slate-400 shrink-0">
          © 2026 DATN CRM Gia Sư — Hệ thống Quản lý Gia Sư
        </footer>
      </div>

      {/* MODAL 1: THÊM TÀI KHOẢN MỚI (UC-ADM-03) */}
      {addUserModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h4 className="text-base font-bold text-slate-800">
                Thêm Tài Khoản Mới
              </h4>
              <button onClick={() => setAddUserModal(prev => ({ ...prev, isOpen: false }))} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Vai Trò Người Dùng *</label>
                <select
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm(prev => ({ ...prev, role: e.target.value as any }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                >
                  <option value="TUTOR">Gia Sư (TUTOR)</option>
                  <option value="PARENT">Phụ Huynh (PARENT)</option>
                  <option value="ADMIN">Quản Trị Viên (ADMIN)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Họ và Tên *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={newUserForm.fullName}
                  onChange={(e) => setNewUserForm(prev => ({ ...prev, fullName: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Số Điện Thoại (Tài khoản) *</label>
                <input
                  type="tel"
                  required
                  placeholder="0912345678"
                  value={newUserForm.phone}
                  onChange={(e) => setNewUserForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  placeholder="user@example.com"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mật Khẩu Khởi Tạo *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Tối thiểu 6 ký tự"
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAddUserModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isAddingUser}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  {isAddingUser ? 'Đang tạo...' : 'Tạo Tài Khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: SỬA TÀI KHOẢN (UC-ADM-04) */}
      {editUserModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h4 className="text-base font-bold text-slate-800">
                Sửa Thông Tin Tài Khoản
              </h4>
              <button onClick={() => setEditUserModal(prev => ({ ...prev, isOpen: false }))} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditUserSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Họ và Tên *</label>
                <input
                  type="text"
                  required
                  value={editUserModal.fullName}
                  onChange={(e) => setEditUserModal(prev => ({ ...prev, fullName: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Số Điện Thoại *</label>
                <input
                  type="tel"
                  required
                  value={editUserModal.phone}
                  onChange={(e) => setEditUserModal(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editUserModal.email}
                  onChange={(e) => setEditUserModal(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Vai Trò</label>
                  <select
                    value={editUserModal.role}
                    onChange={(e) => setEditUserModal(prev => ({ ...prev, role: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                  >
                    <option value="TUTOR">TUTOR (Gia sư)</option>
                    <option value="PARENT">PARENT (Phụ huynh)</option>
                    <option value="ADMIN">ADMIN (Quản trị viên)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Trạng Thái</label>
                  <select
                    value={editUserModal.isActive ? 'ACTIVE' : 'BLOCKED'}
                    onChange={(e) => setEditUserModal(prev => ({ ...prev, isActive: e.target.value === 'ACTIVE' }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                  >
                    <option value="ACTIVE">Hoạt động</option>
                    <option value="BLOCKED">Bị khóa</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditUserModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isEditingUser}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  {isEditingUser ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: KHÓA TÀI KHOẢN (BR-ADM-01 / UC-ADM-05) */}
      {lockModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
                <Lock size={18} />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-800">Khóa Tài Khoản: {lockModal.userName}</h4>
                <p className="text-xs text-rose-600 font-semibold">Quy tắc BR-ADM-01: Bắt buộc nhập lý do</p>
              </div>
            </div>

            <form onSubmit={handleConfirmLock} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Lý do khóa tài khoản <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Ví dụ: Tự ý bỏ ca dạy không báo trước, có khiếu nại nghiêm trọng..."
                  value={lockModal.reason}
                  onChange={(e) => setLockModal(prev => ({ ...prev, reason: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setLockModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  Xác Nhận Khóa Tài Khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: XEM CHI TIẾT HỒ SƠ GIA SƯ (UC-ADM-07) */}
      {tutorDetailModal.isOpen && tutorDetailModal.tutor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-800">{tutorDetailModal.tutor.fullName}</h4>
                  <p className="text-xs text-slate-400">CCCD: {tutorDetailModal.tutor.identityNumber || 'Chưa cập nhật'}</p>
                </div>
              </div>
              <button onClick={() => setTutorDetailModal({ isOpen: false, tutor: null })} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div><strong>Số điện thoại:</strong> {tutorDetailModal.tutor.user?.phone || '—'}</div>
              <div><strong>Email:</strong> {tutorDetailModal.tutor.user?.email || '—'}</div>
              <div><strong>Phân loại:</strong> {tutorDetailModal.tutor.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}</div>
              <div><strong>Trình độ:</strong> {tutorDetailModal.tutor.qualification || '—'}</div>
              <div><strong>Nghề nghiệp:</strong> {tutorDetailModal.tutor.occupation || '—'}</div>
              <div><strong>Trường / Nơi công tác:</strong> {tutorDetailModal.tutor.publicProfile?.university || '—'}</div>
              <div><strong>Chuyên ngành:</strong> {tutorDetailModal.tutor.publicProfile?.major || '—'}</div>
              <div><strong>Kinh nghiệm:</strong> {tutorDetailModal.tutor.publicProfile?.experienceYears ? `${tutorDetailModal.tutor.publicProfile.experienceYears} năm` : '—'}</div>
              <div><strong>Trạng thái KYC:</strong> <span className="font-bold text-indigo-600">{tutorDetailModal.tutor.approvalStatus}</span></div>
              <div><strong>Điểm tín nhiệm Karma:</strong> <span className="font-mono font-bold text-emerald-600">{tutorDetailModal.tutor.karmaScore ?? 100} điểm</span></div>
              {tutorDetailModal.tutor.publicProfile?.achievements && (
                <div className="col-span-2"><strong>Thành tích:</strong> {tutorDetailModal.tutor.publicProfile.achievements}</div>
              )}
              {tutorDetailModal.tutor.publicProfile?.bio && (
                <div className="col-span-2"><strong>Giới thiệu & Phương pháp:</strong> {tutorDetailModal.tutor.publicProfile.bio}</div>
              )}
              {tutorDetailModal.tutor.publicProfile?.teachingAreas?.length > 0 && (
                <div className="col-span-2"><strong>Khu vực dạy:</strong> {tutorDetailModal.tutor.publicProfile.teachingAreas.join(', ')}</div>
              )}
            </div>

            {/* Môn đăng ký dạy */}
            <div>
              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Môn Học Đăng Ký Giảng Dạy:</h5>
              <div className="flex flex-wrap gap-2">
                {tutorDetailModal.tutor.tutorSubjects?.map((sub: any) => (
                  <span key={sub.id} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-100">
                    {sub.subject} - {sub.grade}
                  </span>
                )) || <span className="text-xs text-slate-400">Chưa đăng ký môn</span>}
              </div>
            </div>

            {/* Tài liệu KYC */}
            <div>
              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Tài Liệu Chứng Minh Năng Lực & KYC:</h5>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { key: 'idFront', label: 'CCCD Trước' },
                  { key: 'idBack', label: 'CCCD Sau' },
                  { key: 'selfieWithId', label: 'Selfie Cầm CCCD' },
                  { key: 'degree', label: 'Bằng cấp / Thẻ SV' },
                ].map(({ key, label }) => {
                  const url = tutorDetailModal.tutor.certificatesJson?.[key];
                  return (
                    <div key={key} className="p-2 border border-slate-200 rounded-xl text-center bg-white">
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">{label}</span>
                      {url ? (
                        <div className="h-24 bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center cursor-pointer" onClick={() => setPreviewImage({ url, title: label })}>
                          <SecureImage src={url} alt={label} className="max-h-full object-contain" />
                        </div>
                      ) : (
                        <div className="h-24 flex items-center justify-center text-slate-300 text-xs italic">Chưa tải ảnh</div>
                      )}
                    </div>
                  );
                })}
              </div>
              {Array.isArray(tutorDetailModal.tutor.certificatesJson?.extraDocs) &&
                tutorDetailModal.tutor.certificatesJson.extraDocs.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tutorDetailModal.tutor.certificatesJson.extraDocs.map((ed: any, idx: number) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPreviewImage({ url: ed.url, title: ed.title || 'Chứng chỉ' })}
                        className="px-3 py-1 bg-indigo-50 border border-indigo-200 rounded-lg text-[11px] font-semibold text-indigo-700 cursor-pointer"
                      >
                        <FileText size={12} className="inline mr-1" /> {ed.title || `Chứng chỉ #${idx + 1}`}
                      </button>
                    ))}
                  </div>
                )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  const t = tutorDetailModal.tutor;
                  setTutorDetailModal({ isOpen: false, tutor: null });
                  setReviewTutorModal({ isOpen: true, tutor: t, status: 'APPROVED', reason: '' });
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
              >
                ✓ Phê Duyệt Hồ Sơ
              </button>
              <button
                onClick={() => {
                  const t = tutorDetailModal.tutor;
                  setTutorDetailModal({ isOpen: false, tutor: null });
                  setReviewTutorModal({ isOpen: true, tutor: t, status: 'NEED_UPDATE', reason: '' });
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold"
              >
                Yêu Cầu Bổ Sung
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: DUYỆT / TỪ CHỐI / BỔ SUNG HỒ SƠ GIA SƯ (UC-ADM-08..10) */}
      {reviewTutorModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4">
            <h4 className="text-base font-bold text-slate-800">
              {reviewTutorModal.status === 'APPROVED' ? 'Phê Duyệt Hồ Sơ Gia Sư' : 
               reviewTutorModal.status === 'NEED_UPDATE' ? 'Yêu Cầu Bổ Sung Tài Liệu KYC' : 'Từ Chối Hồ Sơ Gia Sư'}
            </h4>
            <p className="text-xs text-slate-500">
              Gia sư: <strong>{reviewTutorModal.tutor?.fullName}</strong>
            </p>

            <form onSubmit={handleSubmitReviewTutor} className="space-y-4">
              {reviewTutorModal.status !== 'APPROVED' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {reviewTutorModal.status === 'NEED_UPDATE' ? 'Nội dung chi tiết cần bổ sung *' : 'Lý do từ chối hồ sơ *'}
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder={reviewTutorModal.status === 'NEED_UPDATE' 
                      ? 'Ví dụ: Ảnh mặt sau CCCD bị mờ góc, vui lòng chụp lại rõ ràng...' 
                      : 'Ví dụ: Thông tin không trùng khớp với cơ sở dữ liệu xác thực...'}
                    value={reviewTutorModal.reason}
                    onChange={(e) => setReviewTutorModal(prev => ({ ...prev, reason: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                  />
                </div>
              )}

              {reviewTutorModal.status === 'APPROVED' && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-800">
                  Phê duyệt hồ sơ sẽ kích hoạt tài khoản gia sư thành <strong>ACTIVE</strong> và cấp huy hiệu xác minh năng lực để nhận lớp.
                </div>
              )}

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setReviewTutorModal(prev => ({ ...prev, isOpen: false, tutor: null }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer ${
                    reviewTutorModal.status === 'APPROVED' ? 'bg-emerald-600 hover:bg-emerald-700' :
                    reviewTutorModal.status === 'NEED_UPDATE' ? 'bg-amber-600 hover:bg-amber-700' :
                    'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  Xác Nhận Thẩm Định
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: GỢI Ý & ĐỀ XUẤT GIA SƯ GHÉP LỚP (UC-ADM-12) */}
      {suggestModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-base font-bold text-slate-800">Điều Phối Ghép Lớp - Đề Xuất Gia Sư</h4>
                <p className="text-xs text-slate-400">
                  Lớp: {suggestModal.request?.subject} ({suggestModal.request?.grade}) - Học sinh: {suggestModal.request?.student?.fullName}
                </p>
              </div>
              <button onClick={() => setSuggestModal(prev => ({ ...prev, isOpen: false, request: null }))} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            {suggestModal.loading ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <RefreshCw size={24} className="animate-spin mx-auto text-indigo-600" />
                <p className="text-xs">Đang tìm kiếm gia sư phù hợp theo chuyên môn và lịch rảnh...</p>
              </div>
            ) : suggestModal.candidates.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <AlertCircle size={28} className="mx-auto text-amber-500" />
                <p className="text-xs font-semibold">Chưa tìm thấy gia sư phù hợp với môn học này</p>
              </div>
            ) : (
              <div className="space-y-3">
                {suggestModal.candidates.map((cand: any) => {
                  const candName = cand.tutorName || cand.fullName || cand.tutor?.fullName || 'Gia sư';
                  const candId = cand.tutorId || cand.id;
                  const score = Number(cand.matchScore ?? 0);
                  const scoreCls =
                    score >= 85
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : score >= 70
                        ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                        : score >= 50
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : 'bg-rose-100 text-rose-800 border-rose-200';
                  const levelLabel =
                    cand.matchLevel === 'EXCELLENT'
                      ? 'Rất phù hợp'
                      : cand.matchLevel === 'GOOD'
                        ? 'Phù hợp'
                        : cand.matchLevel === 'FAIR'
                          ? 'Cân nhắc'
                          : 'Ít phù hợp';
                  return (
                    <div
                      key={candId}
                      className={`p-4 border rounded-2xl space-y-3 ${
                        cand.hasApplied
                          ? 'bg-emerald-50/40 border-emerald-300 ring-1 ring-emerald-200'
                          : cand.hasScheduleConflict
                            ? 'bg-rose-50/30 border-rose-200'
                            : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-800 text-sm">{candName}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-black border ${scoreCls}`}>
                              {score}/100 • {levelLabel}
                            </span>
                            {cand.hasApplied && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold border border-emerald-200 inline-flex items-center gap-1">
                                <CheckCircle2 size={11} /> Đã ứng tuyển
                              </span>
                            )}
                            {cand.isVerifiedBadge && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold border border-amber-200 inline-flex items-center gap-1">
                                <Award size={11} /> Gia sư Uy tín
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                            <span>{cand.qualification || cand.occupation || 'Gia sư đã duyệt'}</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                              <Star size={11} className="fill-amber-400 text-amber-400" /> {Number(cand.ratingAvg || 5).toFixed(1)}
                            </span>
                            <span>•</span>
                            <span>Karma <strong className="text-slate-700">{cand.karmaScore ?? 100}</strong></span>
                            {cand.trialPassRate !== null && cand.trialPassRate !== undefined && (
                              <span> • Đậu dạy thử {cand.trialPassRate}%</span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleProposeTutorSubmit(candId, candName)}
                          disabled={suggestModal.proposingId === candId}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0"
                        >
                          {suggestModal.proposingId === candId ? 'Đang gửi...' : 'Đề Xuất Cho PH Duyệt'}
                        </button>
                      </div>

                      {/* Thanh giải thích điểm phù hợp 5 tiêu chí (USP 1) */}
                      {Array.isArray(cand.scoreBreakdown) && cand.scoreBreakdown.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200/70">
                          {cand.scoreBreakdown.map((item: any) => {
                            const pct = item.maxScore > 0 ? Math.round((item.score / item.maxScore) * 100) : 0;
                            const barCls =
                              pct >= 80
                                ? 'bg-emerald-500'
                                : pct >= 50
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500';
                            return (
                              <div key={item.key} className="bg-white rounded-xl px-3 py-2 border border-slate-100">
                                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                                  <span>{item.label}</span>
                                  <span className="font-mono font-bold text-slate-900">
                                    {item.score}/{item.maxScore}
                                  </span>
                                </div>
                                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                                  <div className={`h-full rounded-full ${barCls}`} style={{ width: `${pct}%` }} />
                                </div>
                                <div className="text-[10px] text-slate-400 mt-1 truncate" title={item.note}>
                                  {item.note}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Cảnh báo xung đột / lệch tiêu chí */}
                      {Array.isArray(cand.warnings) && cand.warnings.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {cand.warnings.map((w: string, i: number) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-semibold"
                            >
                              ⚠️ {w}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 7: CHI TIẾT LỚP HỌC 360° (UC-ADM-15) */}
      {classDetailModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <BookOpen size={16} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-800">
                    Kho Dữ Liệu Lớp Học 360°
                  </h4>
                  <p className="text-xs text-slate-400 font-mono">Mã lớp: #{classDetailModal.classData?.id?.slice(0, 8)}</p>
                </div>
              </div>
              <button onClick={handleCloseClassDetail} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            {classDetailModal.loading ? (
              <div className="py-16 text-center text-slate-400 space-y-2">
                <RefreshCw size={24} className="animate-spin mx-auto text-indigo-600" />
                <p className="text-xs">Đang nạp hồ sơ lớp học 360 độ...</p>
              </div>
            ) : classDetailModal.classData && (
              <div className="space-y-4 text-xs">
                {/* 1. Thông tin chung */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Học sinh:</span>
                    <strong className="text-slate-800">{classDetailModal.classData.student?.fullName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Phụ huynh:</span>
                    <strong className="text-slate-800">{classDetailModal.classData.parent?.fullName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Gia sư đảm nhiệm:</span>
                    <strong className="text-slate-800">{classDetailModal.classData.tutor?.fullName || 'Chưa phân công'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Thù lao buổi:</span>
                    <strong className="text-emerald-600 font-mono font-bold">
                      {Number(classDetailModal.classData.tutorWageRate || classDetailModal.classData.hourlyRate || 0).toLocaleString()} đ
                    </strong>
                  </div>
                </div>

                {/* 2. Lịch học cố định */}
                <div>
                  <h5 className="font-bold text-slate-700 uppercase tracking-wider mb-2">Lịch Học Cố Định Trong Tuần:</h5>
                  <div className="flex flex-wrap gap-2">
                    {classDetailModal.classData.classSchedules?.map((sch: any) => (
                      <span key={sch.id} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-bold border border-indigo-100">
                        {sch.dayOfWeek === 8 || sch.dayOfWeek === 0 ? 'Chủ Nhật' : `Thứ ${sch.dayOfWeek}`} ({sch.slotStart} - {sch.slotEnd})
                      </span>
                    )) || <span className="text-slate-400">Chưa có lịch cố định</span>}
                  </div>
                </div>

                {/* 3. Lịch sử buổi học (Sessions Diary) */}
                <div>
                  <h5 className="font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Nhật Ký Tất Cả Buổi Học ({classDetailModal.classData.sessions?.length || 0} buổi):
                  </h5>
                  <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                    {classDetailModal.classData.sessions?.map((s: any, idx: number) => (
                      <div key={s.id} className="p-3 bg-white flex items-center justify-between">
                        <div>
                          <div className="font-bold text-slate-800">
                            Buổi #{idx + 1} — {formatDate(s.scheduledTime)}
                          </div>
                          <div className="text-[11px] text-slate-500 italic mt-0.5">
                            Ghi chú: {s.tutorNotes || s.curriculumNote || 'Chưa có nhật ký'}
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-800' :
                          s.status === 'ATTENDED' ? 'bg-blue-100 text-blue-800' :
                          s.status === 'SCHEDULED' ? 'bg-amber-100 text-amber-800' :
                          'bg-rose-100 text-rose-800'
                        }`}>
                          {s.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 8: XÁC NHẬN CHUYỂN KHOẢN HOÀN CỌC (UC-ADM-13) */}
      {transferModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4">
            <h4 className="text-base font-bold text-slate-800">Xác Nhận Chuyển Khoản Hoàn Cọc</h4>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div>Gia sư: <strong>{transferModal.slip?.tutor?.fullName}</strong></div>
              <div>Số tiền hoàn: <strong className="text-emerald-600 font-mono text-sm">+{Number(transferModal.slip?.amount || 0).toLocaleString()} đ</strong></div>
              {transferModal.slip?.tutor?.tutorBankAccounts?.[0] && (
                <div className="pt-2 flex flex-col items-center">
                  {(() => {
                    const bankAcc = transferModal.slip.tutor.tutorBankAccounts[0];
                    const qrUrl = buildVietQrUrl({
                      bankName: bankAcc.bankName,
                      accountNumber: bankAcc.accountNumber,
                      accountHolder: bankAcc.accountHolder,
                      amount: Number(transferModal.slip.amount || 0),
                      addInfo: `HOANCOC-${String(transferModal.slip.id || '').slice(0, 8)}`,
                    });
                    return qrUrl ? (
                      <>
                        <img
                          src={qrUrl}
                          alt="VietQR hoàn cọc"
                          className="w-44 h-44 object-contain rounded-xl border border-slate-200 bg-white p-1"
                        />
                        <span className="text-[10px] text-slate-500 mt-1">
                          {bankAcc.bankName} • {bankAcc.accountNumber} ({bankAcc.accountHolder})
                        </span>
                      </>
                    ) : null;
                  })()}
                </div>
              )}
            </div>

            <form onSubmit={handleConfirmTransferSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Mã Giao Dịch Ngân Hàng *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: FT24082298765432..."
                  value={transferModal.transferRefCode}
                  onChange={(e) => setTransferModal(prev => ({ ...prev, transferRefCode: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Ảnh Biên Lai Chuyển Khoản (Tải ảnh hoặc dán URL)</label>
                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold cursor-pointer">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleUploadReceiptFile(e.target.files[0])}
                    />
                    <Upload size={13} /> Tải ảnh biên lai (JPG/PNG/WEBP ≤ 5MB)
                  </label>
                  <input
                    type="text"
                    placeholder="/api/v1/uploads/receipts/... hoặc https://..."
                    value={transferModal.receiptUrl}
                    onChange={(e) => setTransferModal(prev => ({ ...prev, receiptUrl: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setTransferModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  Xác Nhận Đã Chuyển
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 9: GIẢI QUYẾT KHIẾU NẠI HOÀN CỌC (UC-ADM-13) */}
      {disputeModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4">
            <h4 className="text-base font-bold text-slate-800">Xử Lý Khiếu Nại Hoàn Cọc</h4>
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
              <strong>Lý do khiếu nại từ Gia sư:</strong> {disputeModal.slip?.disputeNote || 'Chưa nhận được tiền chuyển khoản'}
            </div>

            <form onSubmit={handleResolveDisputeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Kết Quả Phân Xử *</label>
                <select
                  value={disputeModal.action}
                  onChange={(e) => setDisputeModal(prev => ({ ...prev, action: e.target.value as any }))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                >
                  <option value="RESOLVED_SUCCESS">Hoàn tất hoàn cọc thành công</option>
                  <option value="CANCELLED">Hủy phiếu hoàn cọc (Từ chối hoàn)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Biên Bản / Ghi Chú Xử Lý *</label>
                <textarea
                  required
                  rows={3}
                  value={disputeModal.resolutionNote}
                  onChange={(e) => setDisputeModal(prev => ({ ...prev, resolutionNote: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                  placeholder="Ghi nhận đối soát sao kê ngân hàng thành công..."
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDisputeModal(prev => ({ ...prev, isOpen: false, slip: null }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  Chốt Xử Lý Khiếu Nại
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 10: PHẢN HỒI ĐÁNH GIÁ TỪ ADMIN (UC-ADM-16) */}
      {reviewReplyModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-left shadow-2xl border border-slate-100 space-y-4">
            <h4 className="text-base font-bold text-slate-800">Phản Hồi Đánh Giá</h4>
            <p className="text-xs text-slate-500">Phụ huynh: <strong>{reviewReplyModal.parentName || 'Phụ huynh'}</strong></p>

            <form onSubmit={handleReplyReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Nội dung phản hồi chính thức từ Trung Tâm *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Cảm ơn quý phụ huynh đã tin tưởng và đánh giá dịch vụ gia sư..."
                  value={reviewReplyModal.response}
                  onChange={(e) => setReviewReplyModal(prev => ({ ...prev, response: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setReviewReplyModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  Gửi Phản Hồi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 11: XEM PHÓNG TO ẢNH CCCD / BẰNG CẤP */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-5 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-800">{previewImage.title}</h4>
              <button
                onClick={() => setPreviewImage(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto flex items-center justify-center bg-slate-50 p-2 rounded-xl">
              <SecureImage src={previewImage.url} alt={previewImage.title} className="max-w-full max-h-[60vh] object-contain rounded-lg" />
            </div>
          </div>
        </div>
      )}

      {/* MODAL 12: PHÂN XỬ DẠY THỬ KHÔNG ĐẠT & XỬ LÝ CỌC */}
      {verdictModal.isOpen && verdictModal.request && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="text-base font-bold text-slate-800">Phân Xử Kết Quả Dạy Thử</h4>
              <button
                onClick={() => setVerdictModal((prev) => ({ ...prev, isOpen: false }))}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <div><strong>Lớp:</strong> {verdictModal.request.subject} ({verdictModal.request.grade})</div>
              <div><strong>Phản hồi PH:</strong> {verdictModal.request.clientTrialFeedback || 'Không đạt'}</div>
              {verdictModal.request.tutorTrialNotes && (
                <div><strong>Nhận xét GS:</strong> {verdictModal.request.tutorTrialNotes}</div>
              )}
            </div>

            <form onSubmit={handleVerdictTrialSubmit} className="space-y-4 text-xs">
              <div className="space-y-2">
                <label className="block font-bold text-slate-700">Kết luận xử lý cọc *</label>
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-emerald-50/40">
                  <input
                    type="radio"
                    name="verdict"
                    checked={verdictModal.verdict === 'FAILED_NO_FAULT'}
                    onChange={() => setVerdictModal((prev) => ({ ...prev, verdict: 'FAILED_NO_FAULT' }))}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="font-bold text-emerald-700">Không do lỗi gia sư (Hoàn cọc 100%)</div>
                    <div className="text-slate-500 text-[11px]">Hệ thống tự sinh phiếu hoàn cọc cho gia sư.</div>
                  </div>
                </label>
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-rose-50/40">
                  <input
                    type="radio"
                    name="verdict"
                    checked={verdictModal.verdict === 'FAILED_TUTOR_FAULT'}
                    onChange={() => setVerdictModal((prev) => ({ ...prev, verdict: 'FAILED_TUTOR_FAULT' }))}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="font-bold text-rose-700">Do lỗi gia sư (Trung tâm giữ cọc)</div>
                    <div className="text-slate-500 text-[11px]">Không hoàn tiền cọc do gia sư vi phạm cam kết.</div>
                  </div>
                </label>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Lý do phân xử *</label>
                <textarea
                  rows={3}
                  required
                  value={verdictModal.note}
                  onChange={(e) => setVerdictModal((prev) => ({ ...prev, note: e.target.value }))}
                  placeholder="Nhập căn cứ phân xử..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setVerdictModal((prev) => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingVerdict}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold cursor-pointer disabled:opacity-50"
                >
                  {submittingVerdict ? 'Đang lưu...' : 'Xác Nhận Phân Xử'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 13: ĐỔI MẬT KHẨU ADMIN */}
      {changePwdModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="text-base font-bold text-slate-800">Đổi Mật Khẩu Tài Khoản</h4>
              <button
                onClick={() => setChangePwdModal((prev) => ({ ...prev, isOpen: false }))}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleChangeAdminPassword} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mật khẩu hiện tại *</label>
                <input
                  type="password"
                  required
                  value={changePwdModal.currentPassword}
                  onChange={(e) => setChangePwdModal((prev) => ({ ...prev, currentPassword: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mật khẩu mới (≥ 6 ký tự) *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={changePwdModal.newPassword}
                  onChange={(e) => setChangePwdModal((prev) => ({ ...prev, newPassword: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Xác nhận mật khẩu mới *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={changePwdModal.confirmPassword}
                  onChange={(e) => setChangePwdModal((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setChangePwdModal((prev) => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={changePwdModal.loading}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold cursor-pointer disabled:opacity-50"
                >
                  {changePwdModal.loading ? 'Đang lưu...' : 'Đổi mật khẩu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
