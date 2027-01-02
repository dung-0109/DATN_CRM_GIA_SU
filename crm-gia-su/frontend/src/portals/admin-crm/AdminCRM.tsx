import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, Outlet, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { 
  TrendingUp, Users, BookOpen, Wallet, RefreshCw, 
  ShieldAlert, LogOut, Search, Bell, Menu, User, LayoutGrid, List,
  FileCheck, CheckCircle2, XCircle, AlertTriangle, ExternalLink, Lock, Unlock,
  DollarSign, ArrowDownRight, ShieldCheck, Check, Star, MessageSquareQuote, 
  Download, Eye, Clock, Sparkles, Plus, AlertCircle, X, ChevronRight, ChevronLeft, HelpCircle,
  Edit, Filter, ArrowRight, UserCheck, Calendar, MapPin, Award, Phone, Mail, GraduationCap,
  Building2, ClipboardList, Layers, Upload, FileText, RotateCcw, Hand, EyeOff, ChevronDown, ChevronUp, History, Pin
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/ConfirmModal';
import AnimatedStudyBackground from '../../components/AnimatedStudyBackground';
import ThemeToggle from '../../components/ThemeToggle';
import SecureImage from '../../components/SecureImage';
import MonthInput from '../../components/MonthInput';
import AuditLogTab from './tabs/AuditLogTab';
import OverviewDashboard from './tabs/OverviewDashboard';
import UsersTab from './tabs/UsersTab';
import KycTab from './tabs/KycTab';
import MatchingTab from './tabs/MatchingTab';
import ClassesTab from './tabs/ClassesTab';
import DisputesTab from './tabs/DisputesTab';
import FinanceTab from './tabs/FinanceTab';
import AdminTutorDetail from './AdminTutorDetail';
import AdminRequestDetail from './AdminRequestDetail';
import AdminRequestCandidates from './AdminRequestCandidates';
import { formatDate, formatDateTime, toLocalDateKey } from '../../utils/date';
import {
  VIETNAM_BANKS,
  DEFAULT_DEPOSIT_BANK_CONFIG,
  buildVietQrUrl,
  type DepositBankConfig,
} from '../../utils/vietqr';
import { calculateDepositAmount } from '../../utils/deposit';
import { KYC_SECTIONS } from '../../utils/kycSections';

export default function AdminCRM() {
  const location = useLocation();
  const navigate = useNavigate();
  const { tutorId: routeTutorId, requestId: routeRequestId } = useParams<{ tutorId?: string; requestId?: string }>();
  const isCandidatesRoute = Boolean(routeRequestId && location.pathname.endsWith('/candidates'));
  const [searchParams, setSearchParams] = useSearchParams();
  const isDashboard =
    !routeTutorId &&
    !routeRequestId &&
    (location.pathname === '/admin' ||
      location.pathname === '/admin/' ||
      location.pathname === '/admin-crm' ||
      location.pathname === '/admin-crm/');

  const { user, activeProfile, logout } = useAuth();

  // 1 Dashboard + Core Subsystems + Audit Log (đồng bộ ?tab=...&sub=...&classId=...)
  const validAdminTabs = ['overview', 'users', 'pending-tutors', 'matching', 'classes', 'disputes', 'reports', 'audit-logs'] as const;
  type AdminTab = (typeof validAdminTabs)[number];
  const resolveAdminTab = (t: string | null): AdminTab =>
    t && (validAdminTabs as readonly string[]).includes(t) ? (t as AdminTab) : 'overview';

  const queryAdminTab = searchParams.get('tab');
  const queryAdminSub = searchParams.get('sub');
  const queryAdminClassId = searchParams.get('classId');

  const [activeTab, setActiveTabState] = useState<AdminTab>(() =>
    routeTutorId ? 'pending-tutors' : routeRequestId ? 'matching' : resolveAdminTab(queryAdminTab),
  );

  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab);
    if (!isDashboard) {
      navigate(tab !== 'overview' ? `/admin?tab=${tab}` : '/admin');
      return;
    }
    const next = new URLSearchParams(searchParams);
    if (tab !== 'overview') next.set('tab', tab);
    else next.delete('tab');
    next.delete('sub');
    setSearchParams(next);
  };

  useEffect(() => {
    if (routeTutorId) {
      setActiveTabState('pending-tutors');
    } else if (routeRequestId) {
      setActiveTabState('matching');
    } else {
      setActiveTabState(resolveAdminTab(queryAdminTab));
    }
  }, [queryAdminTab, routeTutorId, routeRequestId]);

  // Sub-tabs for modules
  const [userSubTab, setUserSubTabState] = useState<'all' | 'tutors' | 'parents' | 'staff'>(() =>
    queryAdminTab === 'users' && (queryAdminSub === 'tutors' || queryAdminSub === 'parents' || queryAdminSub === 'staff')
      ? queryAdminSub
      : 'all',
  );
  const [classSubTab, setClassSubTabState] = useState<'list' | 'requests'>(() =>
    queryAdminTab === 'classes' && queryAdminSub === 'requests' ? 'requests' : 'list',
  );
  const [classesMenuOpen, setClassesMenuOpen] = useState<boolean>(() => queryAdminTab === 'classes');
  const [disputeSubTab, setDisputeSubTabState] = useState<'reviews' | 'disputes'>(() =>
    queryAdminTab === 'disputes' && (queryAdminSub === 'disputes' || queryAdminSub === 'session-disputes')
      ? 'disputes'
      : 'reviews',
  );
  const [disputesMenuOpen, setDisputesMenuOpen] = useState<boolean>(() => queryAdminTab === 'disputes');
  const [financeSubTab, setFinanceSubTabState] = useState<'overview' | 'refund-slips'>(() =>
    (queryAdminTab === 'reports' || queryAdminTab === 'matching') && queryAdminSub === 'refund-slips'
      ? 'refund-slips'
      : 'overview',
  );
  const [financeMenuOpen, setFinanceMenuOpen] = useState<boolean>(() => queryAdminTab === 'reports');

  // Đồng bộ toàn bộ sub-tab & trạng thái mở submenu khi URL (?tab=...&sub=...) thay đổi
  useEffect(() => {
    if (routeTutorId || routeRequestId) return;
    const resolvedTab = resolveAdminTab(queryAdminTab);
    if (resolvedTab === 'users') {
      setUserSubTabState(
        queryAdminSub === 'tutors' || queryAdminSub === 'parents' || queryAdminSub === 'staff'
          ? queryAdminSub
          : 'all',
      );
    } else if (resolvedTab === 'classes') {
      setClassSubTabState(queryAdminSub === 'requests' ? 'requests' : 'list');
      setClassesMenuOpen(true);
    } else if (resolvedTab === 'disputes') {
      setDisputeSubTabState(
        queryAdminSub === 'disputes' || queryAdminSub === 'session-disputes' ? 'disputes' : 'reviews',
      );
      setDisputesMenuOpen(true);
    } else if (resolvedTab === 'reports') {
      setFinanceSubTabState(queryAdminSub === 'refund-slips' ? 'refund-slips' : 'overview');
      setFinanceMenuOpen(true);
    }
  }, [queryAdminTab, queryAdminSub, routeTutorId, routeRequestId]);

  const setUserSubTab = (sub: 'all' | 'tutors' | 'parents' | 'staff') => {
    setUserSubTabState(sub);
    if (!isDashboard) {
      navigate(sub !== 'all' ? `/admin?tab=users&sub=${sub}` : '/admin?tab=users');
      return;
    }
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'users');
    if (sub !== 'all') next.set('sub', sub);
    else next.delete('sub');
    setSearchParams(next, { replace: true });
  };

  const setClassSubTab = (sub: 'list' | 'requests') => {
    setClassSubTabState(sub);
    if (!isDashboard) {
      navigate(sub !== 'list' ? `/admin?tab=classes&sub=${sub}` : '/admin?tab=classes');
      return;
    }
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'classes');
    if (sub !== 'list') next.set('sub', sub);
    else next.delete('sub');
    setSearchParams(next, { replace: true });
  };

  const setDisputeSubTab = (sub: 'reviews' | 'disputes') => {
    setDisputeSubTabState(sub);
    if (!isDashboard) {
      navigate(sub !== 'reviews' ? `/admin?tab=disputes&sub=${sub}` : '/admin?tab=disputes');
      return;
    }
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'disputes');
    if (sub !== 'reviews') next.set('sub', sub);
    else next.delete('sub');
    setSearchParams(next, { replace: true });
  };

  const setFinanceSubTab = (sub: 'overview' | 'refund-slips') => {
    setFinanceSubTabState(sub);
    if (!isDashboard) {
      navigate(sub !== 'overview' ? `/admin?tab=reports&sub=${sub}` : '/admin?tab=reports');
      return;
    }
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'reports');
    if (sub !== 'overview') next.set('sub', sub);
    else next.delete('sub');
    setSearchParams(next, { replace: true });
  };
  const [warrantyRequests, setWarrantyRequests] = useState<any[]>([]);

  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [tutors, setTutors] = useState<any[]>([]);
  const [pendingTutors, setPendingTutors] = useState<any[]>([]);
  const [overviewPendingTutors, setOverviewPendingTutors] = useState<any[]>([]);
  const [parents, setParents] = useState<any[]>([]);
  const [tutorRequests, setTutorRequests] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [refundSlips, setRefundSlips] = useState<any[]>([]);
  const [disputesList, setDisputesList] = useState<any[]>([]);
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [escrowStats, setEscrowStats] = useState<any>(null);
  const [adminTransactions, setAdminTransactions] = useState<any[]>([]);
  const [depositBankConfig, setDepositBankConfig] = useState<DepositBankConfig>(DEFAULT_DEPOSIT_BANK_CONFIG);
  const [bankConfigModal, setBankConfigModal] = useState<{
    isOpen: boolean;
    bankCode: string;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    saving: boolean;
  }>({
    isOpen: false,
    bankCode: DEFAULT_DEPOSIT_BANK_CONFIG.bankCode,
    bankName: DEFAULT_DEPOSIT_BANK_CONFIG.bankName,
    accountNumber: DEFAULT_DEPOSIT_BANK_CONFIG.accountNumber,
    accountHolder: DEFAULT_DEPOSIT_BANK_CONFIG.accountHolder,
    saving: false,
  });
  const [txnSearch, setTxnSearch] = useState('');
  const [txnTypeFilter, setTxnTypeFilter] = useState<string>('ALL');
  const [txnMonthFilter, setTxnMonthFilter] = useState<string>('');
  const [txnPage, setTxnPage] = useState(1);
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
  const [reviewStatusFilter, setReviewStatusFilter] = useState<'ALL' | 'VISIBLE' | 'HIDDEN' | 'FEATURED' | 'UNREPLIED' | 'REPLIED'>('ALL');
  const [reviewSortBy, setReviewSortBy] = useState<'NEWEST' | 'OLDEST' | 'LOWEST' | 'HIGHEST'>('NEWEST');
  const [reviewViewMode, setReviewViewMode] = useState<'table' | 'cards'>('table');
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewDetail, setReviewDetail] = useState<any | null>(null);
  const [kycPage, setKycPage] = useState(1);
  const [kycTypeFilter, setKycTypeFilter] = useState<'ALL' | 'TEACHER' | 'STUDENT'>('ALL');
  const [kycSearch, setKycSearch] = useState('');
  const [requestPriorityFilter, setRequestPriorityFilter] = useState<'ALL' | 'OVERDUE_NEW' | 'HAS_APPLICANTS' | 'PENDING_VERDICT' | 'OVERDUE_DEPOSIT'>('ALL');
  const [slipPage, setSlipPage] = useState(1);
  const [slipStatusFilter, setSlipStatusFilter] = useState<'ALL' | 'PENDING_TRANSFER' | 'TRANSFERRED' | 'COMPLETED' | 'DISPUTED'>('ALL');
  const [slipReasonFilter, setSlipReasonFilter] = useState<string>('ALL');
  const [slipSearch, setSlipSearch] = useState('');
  const [slipDetailModal, setSlipDetailModal] = useState<{ isOpen: boolean; slip: any | null }>({
    isOpen: false,
    slip: null,
  });
  const [disputeListPage, setDisputeListPage] = useState(1);
  const [disputeSearch, setDisputeSearch] = useState('');
  const [selectedDisputeDetail, setSelectedDisputeDetail] = useState<any | null>(null);
  const [disputeResolveModal, setDisputeResolveModal] = useState<{
    isOpen: boolean;
    dispute: any | null;
    outcome: 'RESOLVED_CONFIRM' | 'RESOLVED_CANCEL';
    note: string;
    submitting: boolean;
  }>({
    isOpen: false,
    dispute: null,
    outcome: 'RESOLVED_CONFIRM',
    note: '',
    submitting: false,
  });
  const [warrantyPage, setWarrantyPage] = useState(1);
  const [warrantySearch, setWarrantySearch] = useState('');
  const [warrantyTypeFilter, setWarrantyTypeFilter] = useState<'ALL' | 'CLOSE_CLASS' | 'REPLACE_TUTOR'>('ALL');
  const [warrantyTutorFilter, setWarrantyTutorFilter] = useState<'ALL' | 'PENDING' | 'AGREED' | 'DISPUTED'>('ALL');
  const [selectedWarrantyDetail, setSelectedWarrantyDetail] = useState<any | null>(null);
  const [verdictClassModal, setVerdictClassModal] = useState<{
    isOpen: boolean;
    cls: any | null;
    action: 'CLOSE_CLASS' | 'REPLACE_TUTOR';
    isDirectClose: boolean;
    reconciliation: any | null;
    faultType: 'NO_TUTOR_FAULT' | 'TUTOR_FAULT';
    karmaPenalty: number;
    createRefundSlip: boolean;
    refundAmount: number;
    note: string;
    overridePendingTutor: boolean;
    loading: boolean;
  }>({
    isOpen: false,
    cls: null,
    action: 'CLOSE_CLASS',
    isDirectClose: false,
    reconciliation: null,
    faultType: 'NO_TUTOR_FAULT',
    karmaPenalty: 0,
    createRefundSlip: false,
    refundAmount: 0,
    note: '',
    overridePendingTutor: false,
    loading: false,
  });
  
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');
  const [kycStatusFilter, setKycStatusFilter] = useState<string>('ALL');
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
    submitting?: boolean;
  }>({
    isOpen: false,
    userId: '',
    userName: '',
    isTutor: true,
    reason: '',
    submitting: false,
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
    sections: string[];
    submitting?: boolean;
  }>({
    isOpen: false,
    tutor: null,
    status: 'APPROVED',
    reason: '',
    sections: [],
    submitting: false,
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
    submitting?: boolean;
    uploading?: boolean;
  }>({
    isOpen: false,
    slip: null,
    transferRefCode: '',
    receiptUrl: '',
    submitting: false,
    uploading: false,
  });

  // Resolve Dispute Modal (UC-ADM-13)
  const [disputeModal, setDisputeModal] = useState<{
    isOpen: boolean;
    slip: any | null;
    resolutionNote: string;
    action: 'RESOLVED_SUCCESS' | 'RETRY';
    submitting?: boolean;
  }>({
    isOpen: false,
    slip: null,
    resolutionNote: '',
    action: 'RESOLVED_SUCCESS',
    submitting: false,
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

  // Reject Request Modal (Admin matching management)
  const [rejectRequestModal, setRejectRequestModal] = useState<{
    isOpen: boolean;
    request: any | null;
    reason: string;
    loading: boolean;
  }>({
    isOpen: false,
    request: null,
    reason: '',
    loading: false,
  });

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
    submitting?: boolean;
  }>({
    isOpen: false,
    reviewId: '',
    parentName: '',
    response: '',
    submitting: false,
  });

  // Image Preview Modal
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // --- FILTERS & COMPUTATIONS ---
  const filteredUsers = allUsers.filter(u => {
    if (u.role === 'ADMIN') return false;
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
    const q = searchQuery.trim().toLowerCase();
    const matchSearch = !q ||
                        (t.fullName || '').toLowerCase().includes(q) ||
                        (t.user?.phone || '').toLowerCase().includes(q) ||
                        (t.user?.email || '').toLowerCase().includes(q) ||
                        (t.identityNumber || '').toLowerCase().includes(q) ||
                        (t.qualification || '').toLowerCase().includes(q);
    const matchStatus = userStatusFilter === 'ALL' || 
                        (userStatusFilter === 'ACTIVE' && t.user?.isActive !== false && t.status !== 'BANNED') || 
                        (userStatusFilter === 'BLOCKED' && (t.user?.isActive === false || t.status === 'BANNED'));
    return matchSearch && matchStatus;
  });

  const filteredParents = parents.filter(p => {
    const q = searchQuery.trim().toLowerCase();
    const matchSearch = !q ||
                        (p.fullName || '').toLowerCase().includes(q) ||
                        (p.user?.phone || '').toLowerCase().includes(q) ||
                        (p.user?.email || '').toLowerCase().includes(q) ||
                        (p.address || '').toLowerCase().includes(q);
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
    const isDepositOver24h =
      Boolean(approvedMs) &&
      !r.depositPaid &&
      !r.depositReceiptUrl &&
      r.status !== 'CANCELLED' &&
      r.status !== 'MATCHED' &&
      nowMs - (approvedMs || nowMs) > 24 * 3600 * 1000;
    const activeAppCount = (r.classApplications || []).filter((a: any) => a.status !== 'REJECTED').length;
    const hasApplicants =
      activeAppCount > 0 &&
      !r.proposedTutorId &&
      r.status !== 'CANCELLED' &&
      r.status !== 'MATCHED';
    const pendingVerdict = Boolean(
      r.depositPaid && (r.clientTrialPassed === false || r.tutorOfficialAccepted === false) && !r.adminTrialVerdict,
    );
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

  // Paginated Data (luôn clamp page theo totalPages để không kẹt trang trắng khi lọc/khóa mục cuối)
  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const totalTutorPages = Math.max(1, Math.ceil(filteredTutors.length / pageSize));
  const totalParentPages = Math.max(1, Math.ceil(filteredParents.length / pageSize));
  const totalRequestPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
  const totalClassPages = Math.max(1, Math.ceil(filteredClasses.length / pageSize));

  const safeUserPage = Math.min(userPage, totalUserPages);
  const safeTutorPage = Math.min(tutorPage, totalTutorPages);
  const safeParentPage = Math.min(parentPage, totalParentPages);
  const safeRequestPage = Math.min(requestPage, totalRequestPages);
  const safeClassPage = Math.min(classPage, totalClassPages);

  const paginatedUsers = filteredUsers.slice((safeUserPage - 1) * pageSize, safeUserPage * pageSize);
  const paginatedTutors = filteredTutors.slice((safeTutorPage - 1) * pageSize, safeTutorPage * pageSize);
  const paginatedParents = filteredParents.slice((safeParentPage - 1) * pageSize, safeParentPage * pageSize);
  const paginatedRequests = filteredRequests.slice((safeRequestPage - 1) * pageSize, safeRequestPage * pageSize);
  const paginatedClasses = filteredClasses.slice((safeClassPage - 1) * pageSize, safeClassPage * pageSize);

  const handleTabClick = (tab: typeof activeTab) => {
    handleSearchChange('');
    setActiveTab(tab);
  };

  // --- DATA FETCHING METHODS ---
  const fetchStats = async () => {
    try {
      const [statsRes, escrowRes, txnsRes, bankCfgRes] = await Promise.all([
        api.get('/api/v1/crm/stats').catch(() => ({ data: null })),
        api.get('/api/v1/crm/stats/escrow-revenue').catch(() => ({ data: null })),
        api.get('/api/v1/crm/transactions').catch(() => ({ data: [] })),
        api.get('/api/v1/crm/deposit-bank-config').catch(() => ({ data: null })),
      ]);
      setStats(statsRes.data);
      setEscrowStats(escrowRes.data);
      setAdminTransactions(Array.isArray(txnsRes.data) ? txnsRes.data : []);
      if (bankCfgRes.data) {
        setDepositBankConfig(bankCfgRes.data);
      }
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
        api.get('/api/v1/crm/tutors/pending?status=PENDING_REVIEW').then((r) => {
          const list = r.data || [];
          setOverviewPendingTutors(list);
          setPendingTutors(list);
        }).catch(() => {}),
        api.get('/api/v1/crm/parents').then((r) => setParents(r.data || [])).catch(() => {}),
        api.get('/api/v1/matching/requests').then((r) => setTutorRequests(r.data || [])).catch(() => {}),
        api.get('/api/v1/crm/classes').then((r) => setClasses(r.data || [])).catch(() => {}),
        api.get('/api/v1/finance/refund-slips').then((r) => setRefundSlips(r.data || [])).catch(() => {}),
        api.get('/api/v1/sessions/disputes').then((r) => setDisputesList(r.data || [])).catch(() => {}),
        api.get('/api/v1/crm/reviews').then((r) => setReviewsList(r.data || [])).catch(() => {}),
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

  const fetchOverviewPendingTutors = async () => {
    try {
      const res = await api.get('/api/v1/crm/tutors/pending?status=PENDING_REVIEW');
      setOverviewPendingTutors(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách hồ sơ chờ duyệt KYC', err);
    }
  };

  const fetchPendingTutors = async (status = kycStatusFilter) => {
    setLoading(true);
    try {
      const res = await api.get(`/api/v1/crm/tutors/pending?status=${status}`);
      setPendingTutors(res.data || []);
      if (status === 'PENDING_REVIEW') {
        setOverviewPendingTutors(res.data || []);
      }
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
      const [dispRes, revRes, warRes] = await Promise.allSettled([
        api.get('/api/v1/sessions/disputes'),
        api.get('/api/v1/crm/reviews'),
        api.get('/api/v1/finance/warranty-requests'),
      ]);
      let hadError = false;
      if (dispRes.status === 'fulfilled') setDisputesList(dispRes.value.data || []);
      else hadError = true;
      if (revRes.status === 'fulfilled') setReviewsList(revRes.value.data || []);
      else hadError = true;
      if (warRes.status === 'fulfilled') setWarrantyRequests(warRes.value.data || []);
      else hadError = true;
      if (hadError) {
        toast.error('Không thể tải đầy đủ dữ liệu khiếu nại / đánh giá từ máy chủ');
      }
    } catch (err) {
      console.error('Lỗi tải khiếu nại & đánh giá', err);
      toast.error('Lỗi kết nối khi tải khiếu nại & đánh giá');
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
      fetchDisputesAndReviews();
    } else if (activeTab === 'disputes') {
      fetchDisputesAndReviews();
    } else if (activeTab === 'reports') {
      fetchStats();
      fetchClasses();
      fetchTutors();
      fetchParents();
      fetchRefundSlips();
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

  const handleOpenEditUser = (user: any, fallbackRole: string = 'PARENT') => {
    setEditUserModal({
      isOpen: true,
      user,
      fullName: user.fullName || '',
      phone: user.phone || user.user?.phone || '',
      email: user.email || user.user?.email || '',
      role: user.role || fallbackRole,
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
        email: editUserModal.email.trim(),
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
    if (lockModal.submitting) return;
    if (!lockModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do khóa tài khoản!');
      return;
    }
    setLockModal(prev => ({ ...prev, submitting: true }));
    try {
      await api.post(`/api/v1/crm/users/${lockModal.userId}/lock`, {
        lockReason: lockModal.reason.trim(),
      });
      toast.success(`Đã khóa tài khoản ${lockModal.userName} thành công!`);
      setLockModal({ isOpen: false, userId: '', userName: '', isTutor: true, reason: '', submitting: false });
      fetchUsers();
      fetchTutors();
      fetchParents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Khóa tài khoản thất bại');
      setLockModal(prev => ({ ...prev, submitting: false }));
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
    if (!reviewTutorModal.tutor || reviewTutorModal.submitting) return;
    if (reviewTutorModal.status === 'REJECTED' && !reviewTutorModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do từ chối hồ sơ!');
      return;
    }
    if (
      reviewTutorModal.status === 'NEED_UPDATE' &&
      reviewTutorModal.sections.length === 0 &&
      !reviewTutorModal.reason.trim()
    ) {
      toast.error('Vui lòng chọn ít nhất 1 mục cần bổ sung hoặc nhập ghi chú chi tiết!');
      return;
    }
    setReviewTutorModal(prev => ({ ...prev, submitting: true }));
    try {
      await api.post(`/api/v1/crm/tutors/${reviewTutorModal.tutor.id}/review`, {
        status: reviewTutorModal.status,
        notes: reviewTutorModal.reason.trim() || undefined,
        sections: reviewTutorModal.status === 'NEED_UPDATE' ? reviewTutorModal.sections : undefined,
      });
      toast.success(
        reviewTutorModal.status === 'APPROVED' 
          ? 'Đã phê duyệt hồ sơ và cấp huy hiệu xác thực cho gia sư!' 
          : reviewTutorModal.status === 'NEED_UPDATE'
          ? 'Đã gửi yêu cầu bổ sung tài liệu cho gia sư!'
          : 'Đã từ chối hồ sơ gia sư!'
      );
      setReviewTutorModal({ isOpen: false, tutor: null, status: 'APPROVED', reason: '', sections: [], submitting: false });
      fetchPendingTutors();
      fetchOverviewPendingTutors();
      fetchTutors();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thao tác duyệt hồ sơ thất bại');
      setReviewTutorModal(prev => ({ ...prev, submitting: false }));
    }
  };

  // --- ACTIONS: DEPOSIT BANK CONFIG ---
  const handleOpenBankConfigModal = () => {
    setBankConfigModal({
      isOpen: true,
      bankCode: depositBankConfig.bankCode || 'MB',
      bankName: depositBankConfig.bankName || 'MB Bank (Quân Đội)',
      accountNumber: depositBankConfig.accountNumber || '',
      accountHolder: depositBankConfig.accountHolder || '',
      saving: false,
    });
  };

  const handleSaveBankConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAcc = bankConfigModal.accountNumber.replace(/\s+/g, '').trim();
    const cleanHolder = bankConfigModal.accountHolder.trim().toUpperCase();
    if (!cleanAcc || !cleanHolder) {
      toast.error('Vui lòng nhập đầy đủ số tài khoản và tên chủ tài khoản!');
      return;
    }
    setBankConfigModal((prev) => ({ ...prev, saving: true }));
    try {
      const res = await api.put('/api/v1/crm/deposit-bank-config', {
        bankCode: bankConfigModal.bankCode,
        bankName: bankConfigModal.bankName,
        accountNumber: cleanAcc,
        accountHolder: cleanHolder,
      });
      if (res.data) setDepositBankConfig(res.data);
      toast.success('Đã cập nhật tài khoản nhận cọc trung tâm!');
      setBankConfigModal((prev) => ({ ...prev, isOpen: false, saving: false }));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể lưu cấu hình tài khoản nhận cọc');
      setBankConfigModal((prev) => ({ ...prev, saving: false }));
    }
  };

  // --- ACTIONS: REFUND SLIPS (UC-ADM-13) ---
  const handleConfirmTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferModal.slip || transferModal.submitting || transferModal.uploading) return;
    if (!transferModal.receiptUrl.trim() && !transferModal.transferRefCode.trim()) {
      toast.error('Vui lòng nhập mã giao dịch ngân hàng hoặc tải lên ảnh biên lai chuyển khoản!');
      return;
    }
    setTransferModal((prev) => ({ ...prev, submitting: true }));
    try {
      await api.post(`/api/v1/finance/refund-slips/${transferModal.slip.id}/transfer`, {
        transferTxCode: transferModal.transferRefCode.trim() || undefined,
        receiptImageUrl: transferModal.receiptUrl.trim() || undefined,
      });
      toast.success('Đã xác nhận chuyển tiền! Phiếu chuyển sang chờ gia sư xác nhận.');
      setTransferModal({ isOpen: false, slip: null, transferRefCode: '', receiptUrl: '', submitting: false, uploading: false });
      fetchRefundSlips();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật chuyển khoản thất bại');
      setTransferModal((prev) => ({ ...prev, submitting: false }));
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
    setTransferModal((prev) => ({ ...prev, uploading: true }));
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/api/v1/uploads/receipt', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setTransferModal((prev) => ({ ...prev, receiptUrl: res.data.url, uploading: false }));
      toast.success('Đã tải lên ảnh biên lai chuyển khoản!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Tải lên ảnh biên lai thất bại');
      setTransferModal((prev) => ({ ...prev, uploading: false }));
    }
  };

  const handleResolveDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeModal.slip || disputeModal.submitting) return;
    if (!disputeModal.resolutionNote.trim()) {
      toast.error('Vui lòng nhập biên bản xử lý khiếu nại!');
      return;
    }
    setDisputeModal((prev) => ({ ...prev, submitting: true }));
    try {
      await api.post(`/api/v1/finance/refund-slips/${disputeModal.slip.id}/resolve-dispute`, {
        resolution: disputeModal.action === 'RESOLVED_SUCCESS' ? 'RESOLVED' : 'RETRY',
        note: disputeModal.resolutionNote.trim(),
      });
      toast.success('Đã giải quyết khiếu nại phiếu hoàn cọc!');
      setDisputeModal({ isOpen: false, slip: null, resolutionNote: '', action: 'RESOLVED_SUCCESS', submitting: false });
      fetchRefundSlips();
      fetchStats();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xử lý khiếu nại thất bại');
      setDisputeModal((prev) => ({ ...prev, submitting: false }));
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

  const handleToggleReviewFeatured = async (reviewId: string) => {
    try {
      const res = await api.post(`/api/v1/crm/reviews/${reviewId}/toggle-featured`);
      const nextFeatured = Boolean(res.data?.isFeatured);
      toast.success(
        nextFeatured
          ? 'Đã ghim đánh giá lên Trang chủ!'
          : 'Đã bỏ ghim đánh giá khỏi Trang chủ!',
      );
      setReviewDetail((prev: any) =>
        prev && prev.id === reviewId ? { ...prev, isFeatured: nextFeatured } : prev,
      );
      fetchDisputesAndReviews();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Thao tác thất bại');
    }
  };

  const handleReplyReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewReplyModal.submitting) return;
    if (!reviewReplyModal.response.trim()) return;
    setReviewReplyModal(prev => ({ ...prev, submitting: true }));
    try {
      await api.post(`/api/v1/crm/reviews/${reviewReplyModal.reviewId}/respond`, {
        response: reviewReplyModal.response.trim(),
      });
      toast.success('Đã gửi phản hồi chính thức từ trung tâm tới phụ huynh!');
      setReviewReplyModal({ isOpen: false, reviewId: '', parentName: '', response: '', submitting: false });
      fetchDisputesAndReviews();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gửi phản hồi thất bại');
      setReviewReplyModal(prev => ({ ...prev, submitting: false }));
    }
  };

  const handleResolveSessionDispute = async (
    disputeId: string,
    outcome: 'RESOLVED_CONFIRM' | 'RESOLVED_CANCEL',
    customNote?: string,
  ) => {
    try {
      const fallbackNote =
        outcome === 'RESOLVED_CONFIRM'
          ? 'Admin xác minh: Công nhận buổi học hợp lệ (tính vào đối soát tháng)'
          : 'Admin xác minh: Hủy ca dạy, không tính vào đối soát học phí tháng';
      const res = await api.post(`/api/v1/sessions/disputes/${disputeId}/resolve`, {
        outcome,
        note: customNote?.trim() || fallbackNote,
      });
      toast.success(res.data.message || 'Đã giải quyết khiếu nại ca dạy!');
      setSelectedDisputeDetail(null);
      setDisputeResolveModal({
        isOpen: false,
        dispute: null,
        outcome: 'RESOLVED_CONFIRM',
        note: '',
        submitting: false,
      });
      fetchDisputesAndReviews();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xử lý thất bại');
      setDisputeResolveModal((prev) => ({ ...prev, submitting: false }));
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

  const confirmRematchRequest = (req: any) => {
    setConfirmModal({
      isOpen: true,
      title: 'Xác nhận ghép lại gia sư (Rematch)',
      message: `Mở lại quy trình ghép gia sư mới cho yêu cầu ${req.subject || ''} ${req.grade || ''} của học sinh ${req.student?.fullName || ''}? Gia sư hiện tại sẽ được gỡ khỏi yêu cầu này.`,
      isDestructive: true,
      onConfirm: () => {
        handleRematchRequest(req.id);
      },
    });
  };

  const handlePublishRequest = async (requestId: string) => {
    setRematchingId(requestId);
    try {
      const res = await api.post(`/api/v1/matching/requests/${requestId}/publish`);
      toast.success(res.data?.message || 'Đã duyệt đăng yêu cầu lên Bảng tin lớp tuyển!');
      await fetchTutorRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể duyệt đăng bảng tin');
    } finally {
      setRematchingId(null);
    }
  };

  const confirmPublishRequest = (req: any) => {
    const classLabel = `${req.subject || ''} ${req.student?.grade || req.grade || ''}`.trim();
    const studentName = req.student?.fullName ? ` (HS: ${req.student.fullName})` : '';
    setConfirmModal({
      isOpen: true,
      title: 'Xác nhận duyệt đăng bảng tin',
      message: `Duyệt đăng yêu cầu ${classLabel}${studentName} lên Danh sách lớp tuyển để gia sư tự ứng tuyển?`,
      isDestructive: false,
      onConfirm: () => {
        handlePublishRequest(req.id);
      },
    });
  };

  const handleRejectRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectRequestModal.request) return;
    const reason = rejectRequestModal.reason.trim();
    if (!reason) {
      toast.error('Vui lòng nhập lý do từ chối yêu cầu');
      return;
    }
    setRejectRequestModal((prev) => ({ ...prev, loading: true }));
    try {
      const res = await api.post(`/api/v1/matching/requests/${rejectRequestModal.request.id}/reject`, {
        reason,
      });
      toast.success(res.data?.message || 'Đã từ chối yêu cầu tìm gia sư.');
      setRejectRequestModal({ isOpen: false, request: null, reason: '', loading: false });
      await Promise.all([fetchTutorRequests(), fetchRefundSlips()]);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể từ chối yêu cầu');
      setRejectRequestModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const openClassVerdictModal = async (
    cls: any,
    action: 'CLOSE_CLASS' | 'REPLACE_TUTOR',
    isDirectClose = false,
  ) => {
    const initialRecon = cls.reconciliation || null;
    setVerdictClassModal({
      isOpen: true,
      cls,
      action,
      isDirectClose,
      reconciliation: initialRecon,
      faultType: 'NO_TUTOR_FAULT',
      karmaPenalty: 0,
      createRefundSlip: false,
      refundAmount: Number(initialRecon?.suggestedRefundAmount || 0),
      note: '',
      overridePendingTutor: false,
      loading: false,
    });
    if (!initialRecon && cls?.id) {
      try {
        const res = await api.get(`/api/v1/finance/class/${cls.id}/close-request-status`);
        const recon = res.data?.reconciliation || null;
        setVerdictClassModal((prev) =>
          prev.isOpen && prev.cls?.id === cls.id
            ? {
                ...prev,
                reconciliation: recon,
                refundAmount: Number(recon?.suggestedRefundAmount || 0),
              }
            : prev,
        );
      } catch {
        // ignore
      }
    }
  };

  const handleResolveWarranty = async (classId: string, action: 'REPLACE_TUTOR' | 'DISMISS' | 'CLOSE_CLASS') => {
    try {
      const note =
        action === 'REPLACE_TUTOR'
          ? 'Admin duyệt đổi gia sư mới'
          : action === 'CLOSE_CLASS'
            ? 'Admin duyệt kết thúc lớp học'
            : 'Admin từ chối yêu cầu';
      const res = await api.post(`/api/v1/finance/class/${classId}/resolve-warranty`, {
        action,
        note,
      });
      toast.success(res.data?.message || 'Đã xử lý yêu cầu!');
      await Promise.all([fetchDisputesAndReviews(), fetchClasses(), fetchTutorRequests(), fetchRefundSlips()]);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xử lý yêu cầu thất bại');
    }
  };

  const handleSubmitClassVerdict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verdictClassModal.cls) return;
    const {
      cls,
      action,
      isDirectClose,
      faultType,
      karmaPenalty,
      createRefundSlip,
      refundAmount,
      note,
      overridePendingTutor,
    } = verdictClassModal;
    const isPendingTutor = !isDirectClose && (cls.tutorDecision === 'PENDING' || !cls.tutorDecision);
    if (isPendingTutor) {
      if (!overridePendingTutor) {
        toast.error('Vui lòng tích xác nhận đã liên hệ xác minh / gia sư không phản hồi trước khi chốt');
        return;
      }
      if (!note.trim()) {
        toast.error('Vui lòng nhập ghi chú xác minh khi xử lý lúc gia sư chưa phản hồi');
        return;
      }
    }
    if (faultType === 'NO_TUTOR_FAULT' && createRefundSlip) {
      const cleanRefund = Math.round(Number(refundAmount || 0));
      const baseDeposit = Number(verdictClassModal.reconciliation?.baseDeposit ?? cls.reconciliation?.baseDeposit ?? 0);
      if (cleanRefund <= 0) {
        toast.error('Số tiền hoàn cọc phải lớn hơn 0 đ (hoặc bỏ tích nếu không hoàn cọc)');
        return;
      }
      if (baseDeposit > 0 && cleanRefund > baseDeposit) {
        toast.error(`Số tiền hoàn cọc không được vượt quá tiền cọc gốc (${baseDeposit.toLocaleString('vi-VN')} đ)`);
        return;
      }
    }
    setVerdictClassModal((prev) => ({ ...prev, loading: true }));
    try {
      const endpoint = isDirectClose
        ? `/api/v1/finance/class/${cls.id}/close`
        : `/api/v1/finance/class/${cls.id}/resolve-warranty`;
      const trimmedNote = note.trim();
      const finalNote = isPendingTutor
        ? `[Xử lý khi GS chưa phản hồi] ${trimmedNote}`
        : trimmedNote || (action === 'REPLACE_TUTOR' ? 'Admin duyệt đổi gia sư mới' : 'Admin duyệt đóng lớp');
      const payload: any = isDirectClose
        ? {
            reason: trimmedNote || 'Admin kết thúc lớp học',
            faultType,
            karmaPenalty: faultType === 'TUTOR_FAULT' ? karmaPenalty : 0,
            createRefundSlip: faultType === 'NO_TUTOR_FAULT' && createRefundSlip,
            refundAmount: faultType === 'NO_TUTOR_FAULT' && createRefundSlip ? Number(refundAmount || 0) : 0,
          }
        : {
            action,
            note: finalNote,
            faultType,
            karmaPenalty: faultType === 'TUTOR_FAULT' ? karmaPenalty : 0,
            createRefundSlip: faultType === 'NO_TUTOR_FAULT' && createRefundSlip,
            refundAmount: faultType === 'NO_TUTOR_FAULT' && createRefundSlip ? Number(refundAmount || 0) : 0,
          };
      const res = await api.post(endpoint, payload);
      toast.success(res.data?.message || 'Đã xử lý thành công!');
      setVerdictClassModal((prev) => ({ ...prev, isOpen: false, cls: null, loading: false }));
      await Promise.all([fetchDisputesAndReviews(), fetchClasses(), fetchTutorRequests(), fetchRefundSlips()]);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể xử lý yêu cầu');
      setVerdictClassModal((prev) => ({ ...prev, loading: false }));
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
    const escapeCsv = (val: any) => {
      let s = String(val ?? '');
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const totalCollected = Number(escrowStats?.totalDepositCollected || 0);
    const totalCenterRev = Number(escrowStats?.totalCenterRevenue ?? stats?.totalRevenue ?? 0);
    const totalRefunded = Number(escrowStats?.totalDepositRefunded || 0);
    const totalHolding =
      escrowStats?.totalHoldingDeposit !== undefined && escrowStats?.totalHoldingDeposit !== null
        ? Math.max(0, Number(escrowStats.totalHoldingDeposit))
        : Math.max(0, totalCollected - totalCenterRev - totalRefunded);

    const csvRows = [
      ['BÁO CÁO THỐNG KÊ TỔNG HỢP HỆ THỐNG CRM GIA SƯ', ''],
      ['Ngày xuất báo cáo', formatDate(new Date())],
      ['Người xuất', activeProfile?.name || 'Administrator'],
      ['', ''],
      ['1. CHỈ SỐ DOANH THU & DÒNG TIỀN KÝ QUỸ', 'GIÁ TRỊ (VNĐ)'],
      ['Tổng cọc gia sư đã thu', `${totalCollected.toLocaleString('vi-VN')} đ`],
      ['Doanh thu trung tâm (Phí môi giới + Cọc giữ lại)', `${totalCenterRev.toLocaleString('vi-VN')} đ`],
      ['Tiền cọc đang tạm giữ tại trung tâm', `${totalHolding.toLocaleString('vi-VN')} đ`],
      ['Tổng tiền cọc đã hoàn trả cho gia sư', `${totalRefunded.toLocaleString('vi-VN')} đ`],
      ['', ''],
      ['2. CHỈ SỐ VẬN HÀNH & ĐIỀU PHỐI LỚP', 'SỐ LƯỢNG'],
      ['Số lớp học đang hoạt động chính thức', stats?.activeClasses || classes.filter(c => c.status === 'TEACHING').length],
      ['Tổng số gia sư trong hệ thống', tutors.length],
      ['Tổng số phụ huynh trong hệ thống', parents.length],
      ['Tổng số yêu cầu tìm gia sư', tutorRequests.length],
      ['Tổng số phiếu hoàn cọc phát sinh', refundSlips.length],
    ];

    const csvString = '\uFEFF' + csvRows.map((row) => row.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Bao_Cao_CRM_Gia_Su_${toLocalDateKey(new Date())}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Đã xuất báo cáo thống kê Excel (.CSV chuẩn UTF-8) thành công!');
  };

  // --- SIDEBAR NAVIGATION (CHUẨN HÓA 6 PHÂN HỆ CỐT LÕI) ---
  // Thống nhất nguồn đếm hồ sơ KYC chờ duyệt (gồm cả hồ sơ mới chờ duyệt & Maker-Checker của gia sư đã duyệt)
  const kycWaitingCount = overviewPendingTutors.length;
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
        {
          id: 'classes',
          label: 'Quản lý lớp học',
          icon: BookOpen,
          badge: warrantyRequests.length,
          badgeCls: 'bg-rose-500 text-white',
        },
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
        { id: 'reports', label: 'Tài chính & Ký quỹ', icon: DollarSign, badge: 0, badgeCls: '' },
        { id: 'audit-logs', label: 'Nhật ký hệ thống', icon: ShieldCheck, badge: 0, badgeCls: '' },
      ],
    },
  ];

  const activeNavLabel =
    activeTab === 'classes'
      ? classSubTab === 'requests'
        ? 'Yêu cầu Hủy / Đổi GS'
        : 'Danh sách lớp học'
      : activeTab === 'disputes'
        ? disputeSubTab === 'disputes'
          ? 'Khiếu nại ca dạy'
          : 'Đánh giá phụ huynh'
        : activeTab === 'reports'
          ? financeSubTab === 'refund-slips'
            ? 'Phiếu hoàn cọc'
            : 'Báo cáo & Ký quỹ'
          : navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Tổng quan điều hành';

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
                  Quản trị viên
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
              E
            </div>
            {sidebarOpen && (
              <div className="flex flex-col min-w-0">
                <span className="text-base font-bold text-slate-800 tracking-tight leading-none truncate">
                  EduMatch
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
                const submenuConfig: Record<
                  string,
                  {
                    isOpen: boolean;
                    toggle: () => void;
                    children: Array<{
                      key: string;
                      label: string;
                      active: boolean;
                      onClick: () => void;
                    }>;
                  }
                > = {
                  classes: {
                    isOpen: classesMenuOpen,
                    toggle: () => setClassesMenuOpen((prev) => !prev),
                    children: [
                      {
                        key: 'list',
                        label: 'Danh sách lớp học',
                        active: isActive && classSubTab === 'list',
                        onClick: () => {
                          setActiveTabState('classes');
                          handleSearchChange('');
                          setClassSubTab('list');
                          setMobileMenuOpen(false);
                        },
                      },
                      {
                        key: 'requests',
                        label: 'Yêu cầu Hủy / Đổi GS',
                        active: isActive && classSubTab === 'requests',
                        onClick: () => {
                          setActiveTabState('classes');
                          handleSearchChange('');
                          setClassSubTab('requests');
                          setMobileMenuOpen(false);
                        },
                      },
                    ],
                  },
                  disputes: {
                    isOpen: disputesMenuOpen,
                    toggle: () => setDisputesMenuOpen((prev) => !prev),
                    children: [
                      {
                        key: 'reviews',
                        label: 'Đánh giá phụ huynh',
                        active: isActive && disputeSubTab === 'reviews',
                        onClick: () => {
                          setActiveTabState('disputes');
                          handleSearchChange('');
                          setDisputeSubTab('reviews');
                          setMobileMenuOpen(false);
                        },
                      },
                      {
                        key: 'disputes',
                        label: 'Khiếu nại ca dạy',
                        active: isActive && disputeSubTab === 'disputes',
                        onClick: () => {
                          setActiveTabState('disputes');
                          handleSearchChange('');
                          setDisputeSubTab('disputes');
                          setMobileMenuOpen(false);
                        },
                      },
                    ],
                  },
                  reports: {
                    isOpen: financeMenuOpen,
                    toggle: () => setFinanceMenuOpen((prev) => !prev),
                    children: [
                      {
                        key: 'overview',
                        label: 'Báo cáo & Ký quỹ',
                        active: isActive && financeSubTab === 'overview',
                        onClick: () => {
                          setActiveTabState('reports');
                          handleSearchChange('');
                          setFinanceSubTab('overview');
                          setMobileMenuOpen(false);
                        },
                      },
                      {
                        key: 'refund-slips',
                        label: 'Phiếu hoàn cọc',
                        active: isActive && financeSubTab === 'refund-slips',
                        onClick: () => {
                          setActiveTabState('reports');
                          setSlipPage(1);
                          handleSearchChange('');
                          setFinanceSubTab('refund-slips');
                          setMobileMenuOpen(false);
                        },
                      },
                    ],
                  },
                };

                const submenu = submenuConfig[item.id];
                if (submenu) {
                  return (
                    <div key={item.id} className="space-y-1">
                      <button
                        type="button"
                        title={!sidebarOpen ? item.label : undefined}
                        onClick={() => {
                          if (!sidebarOpen) {
                            submenu.children[0].onClick();
                            return;
                          }
                          submenu.toggle();
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all group cursor-pointer ${
                          isActive
                            ? 'bg-indigo-50 text-indigo-700 font-semibold'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        } ${!sidebarOpen ? 'justify-center px-0' : ''}`}
                      >
                        <Icon
                          size={17}
                          className={`shrink-0 ${
                            isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
                          }`}
                        />
                        {sidebarOpen && <span className="truncate flex-1 text-left">{item.label}</span>}
                        {sidebarOpen && (
                          submenu.isOpen ? (
                            <ChevronUp size={14} className="shrink-0 text-slate-400" />
                          ) : (
                            <ChevronDown size={14} className="shrink-0 text-slate-400" />
                          )
                        )}
                      </button>

                      {sidebarOpen && submenu.isOpen && (
                        <div className="ml-5 pl-2.5 border-l border-slate-200 space-y-1">
                          {submenu.children.map((child) => (
                            <button
                              key={child.key}
                              type="button"
                              onClick={child.onClick}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-all cursor-pointer ${
                                child.active
                                  ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                              }`}
                            >
                              <span className="truncate">{child.label}</span>
                              {child.active && <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }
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
                    {sidebarOpen && isActive && (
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
            <span className="truncate">EduMatch • Quản trị vận hành</span>
          ) : (
            <span className="font-semibold text-slate-400">EM</span>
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
                <h1 className="text-base font-semibold text-slate-800 leading-tight truncate">
                  Cổng Quản Trị Hệ Thống
                </h1>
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
              if (overviewPendingTutors.length > 0) {
                adminNotifs.push({
                  id: 'kyc',
                  title: `${overviewPendingTutors.length} hồ sơ gia sư chờ duyệt KYC`,
                  desc: 'Kiểm tra ảnh CCCD/bằng cấp hoặc yêu cầu chỉnh sửa và phê duyệt',
                  onClick: () => { setActiveTab('pending-tutors'); setAdminNotifOpen(false); },
                });
              }
              const newReqsCount = tutorRequests.filter((r) => r.status === 'NEW' && !r.proposedTutorId).length;
              if (newReqsCount > 0) {
                adminNotifs.push({
                  id: 'new-req',
                  title: `${newReqsCount} yêu cầu mới chờ duyệt đăng`,
                  desc: 'Vào Điều phối ghép lớp để duyệt đăng bảng tin',
                  onClick: () => { setActiveTab('matching'); setAdminNotifOpen(false); },
                });
              }
              const pendingDepositBillsCount = tutorRequests.filter(
                (r) => !r.depositPaid && Boolean(r.depositReceiptUrl) && r.status === 'CONSULTING',
              ).length;
              if (pendingDepositBillsCount > 0) {
                adminNotifs.push({
                  id: 'deposit-bill',
                  title: `${pendingDepositBillsCount} biên lai nộp cọc chờ đối soát`,
                  desc: 'Xác nhận tiền cọc để mở khóa liên hệ phụ huynh cho gia sư',
                  onClick: () => { setActiveTab('matching'); setAdminNotifOpen(false); },
                });
              }
              const failedTrialsCount = tutorRequests.filter(
                (r) => r.depositPaid && (r.clientTrialPassed === false || r.tutorOfficialAccepted === false) && !r.adminTrialVerdict,
              ).length;
              if (failedTrialsCount > 0) {
                adminNotifs.push({
                  id: 'trial-fail',
                  title: `${failedTrialsCount} ca dạy thử / chốt lớp chờ phân xử cọc`,
                  desc: 'Xác định lỗi để hoàn cọc hoặc giữ cọc & cập nhật Karma',
                  onClick: () => { setActiveTab('matching'); setAdminNotifOpen(false); },
                });
              }
              if (pendingRefundsCount > 0) {
                adminNotifs.push({
                  id: 'refund',
                  title: `${pendingRefundsCount} phiếu hoàn cọc chờ chuyển / khiếu nại`,
                  desc: 'Xử lý chuyển khoản hoàn cọc cho gia sư',
                  onClick: () => { setFinanceMenuOpen(true); setActiveTab('reports'); setFinanceSubTab('refund-slips'); setAdminNotifOpen(false); },
                });
              }
              if (disputesList.length > 0) {
                adminNotifs.push({
                  id: 'dispute',
                  title: `${disputesList.length} khiếu nại buổi dạy`,
                  desc: 'Đối soát và phân xử tranh chấp ca học',
                  onClick: () => { setDisputesMenuOpen(true); setActiveTab('disputes'); setDisputeSubTab('disputes'); setAdminNotifOpen(false); },
                });
              }
              if (warrantyRequests.length > 0) {
                adminNotifs.push({
                  id: 'warranty',
                  title: `${warrantyRequests.length} yêu cầu hủy lớp / đổi gia sư`,
                  desc: 'Đối soát buổi học và phân xử đóng lớp hoặc đổi gia sư mới',
                  onClick: () => { setClassesMenuOpen(true); setActiveTab('classes'); setClassSubTab('requests'); setAdminNotifOpen(false); },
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
            
            {routeTutorId ? (
              <AdminTutorDetail
                tutorId={routeTutorId}
                embedded
                onBack={() => navigate('/admin?tab=pending-tutors')}
                onChanged={() => {
                  fetchPendingTutors(kycStatusFilter);
                  fetchOverviewPendingTutors();
                  fetchTutors();
                }}
              />
            ) : routeRequestId ? (
              isCandidatesRoute ? (
                <AdminRequestCandidates
                  requestId={routeRequestId}
                  onBack={() => navigate('/admin?tab=matching')}
                  onChanged={() => fetchTutorRequests()}
                />
              ) : (
                <AdminRequestDetail
                  requestId={routeRequestId}
                  onBack={() => navigate('/admin?tab=matching')}
                  onChanged={() => {
                    fetchTutorRequests();
                    fetchRefundSlips();
                    fetchStats();
                  }}
                />
              )
            ) : isDashboard ? (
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
                    pendingTutors={overviewPendingTutors}
                    reviewsList={reviewsList}
                    disputesList={disputesList}
                    warrantyRequests={warrantyRequests}
                    refundSlips={refundSlips}
                    kycWaitingCount={kycWaitingCount}
                    newRequestsCount={newRequestsCount}
                    onNavigateTab={handleTabClick}
                    onOpenRefundSlips={() => {
                      setFinanceMenuOpen(true);
                      setActiveTab('reports');
                      setFinanceSubTab('refund-slips');
                    }}
                    onOpenWarrantyRequests={() => {
                      setClassesMenuOpen(true);
                      setActiveTab('classes');
                      setClassSubTab('requests');
                    }}
                    onOpenSessionDisputes={() => {
                      setDisputesMenuOpen(true);
                      setActiveTab('disputes');
                      setDisputeSubTab('disputes');
                    }}
                    onOpenRequestDetail={(reqId) => navigate(`/admin/requests/${reqId}`)}
                    onOpenClassDetail={handleOpenClassDetail}
                    onOpenTutorDetail={(t) => navigate(`/admin/tutors/${t.id}`)}
                    onOpenSuggestModal={(req) => navigate(`/admin/requests/${req.id}/candidates`)}
                  />
                )}

                {/* TAB 1: QUẢN LÝ NGƯỜI DÙNG (UC-ADM-01..05) */}
                {activeTab === 'users' && (
                  <UsersTab
                    loading={loading}
                    userSubTab={userSubTab}
                    setUserSubTab={setUserSubTab}
                    searchQuery={searchQuery}
                    handleSearchChange={handleSearchChange}
                    userStatusFilter={userStatusFilter}
                    setUserStatusFilter={setUserStatusFilter}
                    filteredUsers={filteredUsers}
                    paginatedUsers={paginatedUsers}
                    userPage={userPage}
                    totalUserPages={totalUserPages}
                    setUserPage={setUserPage}
                    filteredTutors={filteredTutors}
                    paginatedTutors={paginatedTutors}
                    tutorPage={tutorPage}
                    totalTutorPages={totalTutorPages}
                    setTutorPage={setTutorPage}
                    filteredParents={filteredParents}
                    paginatedParents={paginatedParents}
                    parentPage={parentPage}
                    totalParentPages={totalParentPages}
                    setParentPage={setParentPage}
                    fetchUsers={fetchUsers}
                    fetchTutors={fetchTutors}
                    fetchParents={fetchParents}
                    handleOpenAddUser={handleOpenAddUser}
                    handleOpenEditUser={handleOpenEditUser}
                    handleOpenLockModal={handleOpenLockModal}
                    handleUnlockUser={handleUnlockUser}
                    onNavigateTutor={(tutorId) => navigate(`/admin/tutors/${tutorId}`)}
                    renderPagination={renderPagination}
                  />
                )}

                {/* TAB 2: DUYỆT HỒ SƠ GIA SƯ (UC-ADM-06..10) */}
                {activeTab === 'pending-tutors' && (
                  <KycTab
                    loading={loading}
                    tutors={tutors}
                    pendingTutors={pendingTutors}
                    searchQuery={searchQuery}
                    kycSearch={kycSearch}
                    setKycSearch={setKycSearch}
                    kycTypeFilter={kycTypeFilter}
                    setKycTypeFilter={setKycTypeFilter}
                    kycStatusFilter={kycStatusFilter}
                    handleFilterKycStatus={handleFilterKycStatus}
                    kycPage={kycPage}
                    setKycPage={setKycPage}
                    pageSize={pageSize}
                    fetchPendingTutors={fetchPendingTutors}
                    fetchTutors={fetchTutors}
                    onNavigateTutor={(tutorId) => navigate(`/admin/tutors/${tutorId}`)}
                    onOpenReviewModal={(tutor, status) =>
                      setReviewTutorModal({ isOpen: true, tutor, status, reason: '', sections: [] })
                    }
                    renderPagination={renderPagination}
                  />
                )}

                {/* TAB 3: ĐIỀU PHỐI GHÉP LỚP (UC-ADM-11..12) */}
                {activeTab === 'matching' && (
                  <MatchingTab
                    loading={loading}
                    searchQuery={searchQuery}
                    handleSearchChange={handleSearchChange}
                    requestPriorityFilter={requestPriorityFilter}
                    setRequestPriorityFilter={setRequestPriorityFilter}
                    requestStatusFilter={requestStatusFilter}
                    setRequestStatusFilter={setRequestStatusFilter}
                    filteredRequests={filteredRequests}
                    paginatedRequests={paginatedRequests}
                    requestPage={requestPage}
                    totalRequestPages={totalRequestPages}
                    setRequestPage={setRequestPage}
                    rematchingId={rematchingId}
                    fetchTutorRequests={fetchTutorRequests}
                    fetchTutors={fetchTutors}
                    onNavigateRequest={(reqId) => navigate(`/admin/requests/${reqId}`)}
                    onNavigateCandidates={(reqId) => navigate(`/admin/requests/${reqId}/candidates`)}
                    confirmPublishRequest={confirmPublishRequest}
                    confirmRematchRequest={confirmRematchRequest}
                    onOpenVerdictModal={(req) =>
                      setVerdictModal({ isOpen: true, request: req, verdict: 'FAILED_NO_FAULT', note: '' })
                    }
                    onOpenRejectModal={(req) =>
                      setRejectRequestModal({ isOpen: true, request: req, reason: '', loading: false })
                    }
                    renderPagination={renderPagination}
                  />
                )}

                {/* TAB 4: QUẢN LÝ LỚP HỌC (UC-ADM-14..15) */}
                {activeTab === 'classes' && (
                  <ClassesTab
                    loading={loading}
                    classSubTab={classSubTab}
                    searchQuery={searchQuery}
                    handleSearchChange={handleSearchChange}
                    classStatusFilter={classStatusFilter}
                    setClassStatusFilter={setClassStatusFilter}
                    classes={classes}
                    filteredClasses={filteredClasses}
                    paginatedClasses={paginatedClasses}
                    classPage={classPage}
                    totalClassPages={totalClassPages}
                    setClassPage={setClassPage}
                    warrantyRequests={warrantyRequests}
                    warrantySearch={warrantySearch}
                    setWarrantySearch={setWarrantySearch}
                    warrantyTypeFilter={warrantyTypeFilter}
                    setWarrantyTypeFilter={setWarrantyTypeFilter}
                    warrantyTutorFilter={warrantyTutorFilter}
                    setWarrantyTutorFilter={setWarrantyTutorFilter}
                    warrantyPage={warrantyPage}
                    setWarrantyPage={setWarrantyPage}
                    pageSize={pageSize}
                    fetchClasses={fetchClasses}
                    fetchDisputesAndReviews={fetchDisputesAndReviews}
                    handleOpenClassDetail={handleOpenClassDetail}
                    setSelectedWarrantyDetail={setSelectedWarrantyDetail}
                    onConfirmDismissWarranty={(cls) => {
                      const isCloseReq = cls.requestType === 'CLOSE_CLASS';
                      setConfirmModal({
                        isOpen: true,
                        title: isCloseReq ? 'Từ chối yêu cầu hủy lớp' : 'Từ chối yêu cầu đổi gia sư',
                        message: `Bạn muốn từ chối yêu cầu cho lớp ${cls.tutorRequest?.subject || ''} (HS: ${cls.student?.fullName || ''}) và giữ nguyên lớp tiếp tục?`,
                        isDestructive: false,
                        onConfirm: () => handleResolveWarranty(cls.id, 'DISMISS'),
                      });
                    }}
                    openClassVerdictModal={openClassVerdictModal}
                    renderPagination={renderPagination}
                  />
                )}

                {/* TAB 5: ĐÁNH GIÁ & KHIẾU NẠI */}
                {activeTab === 'disputes' && (
                  <DisputesTab
                    loading={loading}
                    disputeSubTab={disputeSubTab}
                    searchQuery={searchQuery}
                    pageSize={pageSize}
                    reviewsList={reviewsList}
                    reviewSearch={reviewSearch}
                    setReviewSearch={setReviewSearch}
                    reviewStarFilter={reviewStarFilter}
                    setReviewStarFilter={setReviewStarFilter}
                    reviewStatusFilter={reviewStatusFilter}
                    setReviewStatusFilter={setReviewStatusFilter}
                    reviewSortBy={reviewSortBy}
                    setReviewSortBy={setReviewSortBy}
                    reviewPage={reviewPage}
                    setReviewPage={setReviewPage}
                    reviewDetail={reviewDetail}
                    setReviewDetail={setReviewDetail}
                    disputesList={disputesList}
                    disputeSearch={disputeSearch}
                    setDisputeSearch={setDisputeSearch}
                    disputeListPage={disputeListPage}
                    setDisputeListPage={setDisputeListPage}
                    selectedDisputeDetail={selectedDisputeDetail}
                    setSelectedDisputeDetail={setSelectedDisputeDetail}
                    disputeResolveModal={disputeResolveModal}
                    setDisputeResolveModal={setDisputeResolveModal}
                    fetchDisputesAndReviews={fetchDisputesAndReviews}
                    handleToggleReviewFeatured={handleToggleReviewFeatured}
                    handleToggleReviewVisibility={handleToggleReviewVisibility}
                    onOpenReviewReply={(rev) =>
                      setReviewReplyModal({
                        isOpen: true,
                        reviewId: rev.id,
                        parentName: rev.parent?.fullName,
                        response: rev.adminResponse || '',
                      })
                    }
                    handleResolveSessionDispute={handleResolveSessionDispute}
                    renderPagination={renderPagination}
                  />
                )}

                {/* TAB 6: TÀI CHÍNH & KÝ QUỸ */}
                {activeTab === 'reports' && (
                  <FinanceTab
                    loading={loading}
                    financeSubTab={financeSubTab}
                    setFinanceSubTab={setFinanceSubTab}
                    searchQuery={searchQuery}
                    pageSize={pageSize}
                    refundSlips={refundSlips}
                    slipSearch={slipSearch}
                    setSlipSearch={setSlipSearch}
                    slipStatusFilter={slipStatusFilter}
                    setSlipStatusFilter={setSlipStatusFilter}
                    slipReasonFilter={slipReasonFilter}
                    setSlipReasonFilter={setSlipReasonFilter}
                    slipPage={slipPage}
                    setSlipPage={setSlipPage}
                    escrowStats={escrowStats}
                    adminTransactions={adminTransactions}
                    txnSearch={txnSearch}
                    setTxnSearch={setTxnSearch}
                    txnTypeFilter={txnTypeFilter}
                    setTxnTypeFilter={setTxnTypeFilter}
                    txnMonthFilter={txnMonthFilter}
                    setTxnMonthFilter={setTxnMonthFilter}
                    txnPage={txnPage}
                    setTxnPage={setTxnPage}
                    fetchStats={fetchStats}
                    fetchRefundSlips={fetchRefundSlips}
                    handleOpenBankConfigModal={handleOpenBankConfigModal}
                    handleExportCSV={handleExportCSV}
                    onOpenSlipDetail={(slip) => setSlipDetailModal({ isOpen: true, slip })}
                    onOpenTransferModal={(slip) =>
                      setTransferModal({ isOpen: true, slip, transferRefCode: '', receiptUrl: '' })
                    }
                    onOpenDisputeModal={(slip) =>
                      setDisputeModal({ isOpen: true, slip, resolutionNote: '', action: 'RESOLVED_SUCCESS' })
                    }
                    renderPagination={renderPagination}
                  />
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
                  <option value="TUTOR">Gia sư</option>
                  <option value="PARENT">Phụ huynh</option>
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
                <p className="text-xs text-rose-600 font-semibold">Bắt buộc nhập lý do khóa tài khoản</p>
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
                  disabled={Boolean(lockModal.submitting)}
                  onClick={() => setLockModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={Boolean(lockModal.submitting)}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  {lockModal.submitting ? 'Đang xử lý...' : 'Xác Nhận Khóa Tài Khoản'}
                </button>
              </div>
            </form>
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
              {reviewTutorModal.status === 'NEED_UPDATE' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Chọn các mục cần gia sư sửa / bổ sung
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {KYC_SECTIONS.map((sec) => {
                      const checked = reviewTutorModal.sections.includes(sec.key);
                      return (
                        <label
                          key={sec.key}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors ${
                            checked
                              ? 'bg-orange-50 border-orange-300 text-orange-800'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setReviewTutorModal((prev) => ({
                                ...prev,
                                sections: checked
                                  ? prev.sections.filter((k) => k !== sec.key)
                                  : [...prev.sections, sec.key],
                              }))
                            }
                            className="accent-orange-500 rounded"
                          />
                          <span className="truncate">{sec.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {reviewTutorModal.status !== 'APPROVED' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {reviewTutorModal.status === 'NEED_UPDATE'
                      ? 'Ghi chú chi tiết thêm (tùy chọn nếu đã chọn mục)'
                      : 'Lý do từ chối hồ sơ *'}
                  </label>
                  <textarea
                    required={reviewTutorModal.status === 'REJECTED'}
                    rows={3}
                    placeholder={reviewTutorModal.status === 'NEED_UPDATE' 
                      ? 'Ví dụ: Ảnh mặt trước CCCD bị mờ góc phải, vui lòng chụp lại rõ số...' 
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
                  disabled={Boolean(reviewTutorModal.submitting)}
                  onClick={() => setReviewTutorModal(prev => ({ ...prev, isOpen: false, tutor: null }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={Boolean(reviewTutorModal.submitting)}
                  className={`px-5 py-2 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 ${
                    reviewTutorModal.status === 'APPROVED' ? 'bg-emerald-600 hover:bg-emerald-700' :
                    reviewTutorModal.status === 'NEED_UPDATE' ? 'bg-amber-600 hover:bg-amber-700' :
                    'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {reviewTutorModal.submitting ? 'Đang xử lý...' : 'Xác Nhận Thẩm Định'}
                </button>
              </div>
            </form>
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
                    Chi Tiết Lớp Học
                  </h4>
                  <p className="text-xs text-slate-400 font-mono">
                    Mã lớp: #{classDetailModal.classData?.id?.slice(0, 8)}
                    {classDetailModal.classData?.tutorRequest?.subject
                      ? ` • ${classDetailModal.classData.tutorRequest.subject}${classDetailModal.classData.tutorRequest.grade ? ` (${classDetailModal.classData.tutorRequest.grade})` : ''}`
                      : ''}
                  </p>
                </div>
              </div>
              <button onClick={handleCloseClassDetail} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            {classDetailModal.loading ? (
              <div className="py-16 text-center text-slate-400 space-y-2">
                <RefreshCw size={24} className="animate-spin mx-auto text-indigo-600" />
                <p className="text-xs">Đang tải thông tin chi tiết lớp học...</p>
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
                      {Number(classDetailModal.classData.tutorWageRate || classDetailModal.classData.hourlyRate || 0).toLocaleString('vi-VN')} đ
                    </strong>
                  </div>
                </div>

                {/* 2. Lịch học cố định */}
                <div>
                  <h5 className="font-bold text-slate-700 uppercase tracking-wider mb-2">Lịch Học Cố Định Trong Tuần:</h5>
                  <div className="flex flex-wrap gap-2">
                    {classDetailModal.classData.classSchedules?.length > 0 ? (
                      classDetailModal.classData.classSchedules.map((sch: any) => (
                        <span key={sch.id} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-bold border border-indigo-100">
                          {sch.dayOfWeek === 8 || sch.dayOfWeek === 0 ? 'Chủ Nhật' : `Thứ ${sch.dayOfWeek}`} ({sch.slotStart} - {sch.slotEnd})
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400">Chưa có lịch cố định</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 7B: CHI TIẾT PHIẾU HOÀN CỌC */}
      {slipDetailModal.isOpen && slipDetailModal.slip && (() => {
        const slip = slipDetailModal.slip;
        const shortCode = String(slip.id || '').slice(0, 8).toUpperCase();
        const defAcc = slip.tutor?.tutorBankAccounts?.[0];
        const bankName = defAcc?.bankName || slip.bankName || '';
        const accountNumber = defAcc?.accountNumber || slip.accountNumber || '';
        const accountHolder = defAcc?.accountHolder || slip.accountHolder || '';
        const reqObj = slip.tutorRequest || slip.class?.tutorRequest || null;
        const subject = reqObj?.subject || '';
        const grade = reqObj?.grade || slip.class?.student?.grade || '';
        const student = slip.tutorRequest?.student?.fullName || slip.class?.student?.fullName || '';
        const parentName = slip.tutorRequest?.parent?.fullName || slip.class?.parent?.fullName || '';
        const parentPhone = slip.tutorRequest?.parent?.user?.phone || slip.class?.parent?.user?.phone || '';
        const origDeposit = Number(reqObj?.depositAmount || 0);
        const refundAmt = Number(slip.amount || 0);
        const refundPct = origDeposit > 0 ? Math.min(100, Math.round((refundAmt / origDeposit) * 100)) : null;
        const receiptSrc = slip.receiptImageUrl || slip.receiptUrl || '';
        const transferMemo = `HOANCOC-${shortCode}`;

        const reasonLabels: Record<string, { label: string; desc: string; badge: string }> = {
          TRIAL_FAIL_NO_FAULT: {
            label: 'Dạy thử không đạt',
            desc: 'Hoàn 100% cọc do buổi dạy thử không đạt và không phải lỗi gia sư',
            badge: 'bg-violet-50 text-violet-700 border-violet-200',
          },
          OFFICIAL_REJECT_NO_FAULT: {
            label: 'GS từ chối chốt lớp',
            desc: 'Hoàn 100% cọc do gia sư không thể tiếp nhận lớp chính thức (không lỗi gia sư)',
            badge: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
          },
          REDUCE_SESSIONS: {
            label: 'Giảm số buổi/tuần',
            desc: 'Hoàn phần cọc chênh lệch khi phụ huynh chốt ít buổi hơn ban đầu',
            badge: 'bg-sky-50 text-sky-700 border-sky-200',
          },
          PARENT_CANCELLED_AFTER_DEPOSIT: {
            label: 'Phụ huynh hủy yêu cầu',
            desc: 'Hoàn 100% cọc vì phụ huynh hủy yêu cầu sau khi gia sư đã nộp cọc',
            badge: 'bg-orange-50 text-orange-700 border-orange-200',
          },
          EARLY_CLASS_END_NO_FAULT: {
            label: 'Hủy lớp / Đổi GS sớm',
            desc: 'Hoàn cọc theo tỷ lệ số buổi chưa dạy trong tháng đầu (không lỗi gia sư)',
            badge: 'bg-rose-50 text-rose-700 border-rose-200',
          },
          ADMIN_REMATCH_AFTER_DEPOSIT: {
            label: 'Ghép lại gia sư khác',
            desc: 'Hoàn 100% cọc cho gia sư cũ khi trung tâm mở ghép gia sư mới',
            badge: 'bg-amber-50 text-amber-800 border-amber-200',
          },
          ADMIN_REJECTED_REQUEST: {
            label: 'Admin từ chối yêu cầu',
            desc: 'Hoàn 100% cọc vì trung tâm đóng/từ chối yêu cầu sau khi gia sư đã cọc',
            badge: 'bg-slate-100 text-slate-700 border-slate-200',
          },
        };
        const rMeta = reasonLabels[String(slip.reasonType || '')] || {
          label: 'Hoàn cọc khác',
          desc: 'Phiếu hoàn tiền cọc theo đối soát của trung tâm',
          badge: 'bg-slate-100 text-slate-600 border-slate-200',
        };
        const statusCfg =
          slip.status === 'PENDING_TRANSFER'
            ? { label: 'Chờ Admin chuyển khoản', cls: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' }
            : slip.status === 'TRANSFERRED'
              ? { label: 'Đã chuyển — Chờ GS xác nhận', cls: 'bg-sky-50 text-sky-800 border-sky-200', dot: 'bg-sky-500' }
              : slip.status === 'COMPLETED'
                ? { label: 'Đã hoàn tất', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' }
                : { label: 'Đang khiếu nại', cls: 'bg-rose-50 text-rose-800 border-rose-200', dot: 'bg-rose-500' };

        const noteLines = String(slip.reasonNote || '')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 text-left">
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-200/80 bg-slate-50/90 flex items-start justify-between gap-3 shrink-0">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-extrabold text-slate-900">
                      Chi Tiết Phiếu Hoàn Cọc #{shortCode}
                    </h4>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusCfg.cls}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                      {statusCfg.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Ngày tạo phiếu: <strong className="text-slate-700">{slip.createdAt ? formatDateTime(slip.createdAt) : '—'}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSlipDetailModal({ isOpen: false, slip: null })}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-xs">
                {/* 1. Tóm tắt số tiền & loại hoàn cọc */}
                <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Số tiền hoàn trả cho gia sư</div>
                    <div className="flex items-baseline gap-2.5 mt-1">
                      <span className="text-2xl font-black font-mono text-emerald-700">
                        {refundAmt.toLocaleString('vi-VN')} đ
                      </span>
                      {origDeposit > 0 && (
                        <span className="text-xs font-semibold text-emerald-800/80">
                          ({refundPct}% trên cọc gốc {origDeposit.toLocaleString('vi-VN')} đ)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold border ${rMeta.badge}`}>
                      {rMeta.label}
                    </span>
                    <div className="text-[11px] text-slate-600 mt-1 max-w-[260px]">{rMeta.desc}</div>
                  </div>
                </div>

                {/* 2. Khiếu nại (nếu có — đưa lên đầu để Admin thấy ngay) */}
                {slip.disputeNote && (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1">
                    <div className="font-extrabold flex items-center gap-1.5 text-rose-800">
                      <AlertTriangle size={15} className="shrink-0" />
                      Gia sư báo khiếu nại chưa nhận được tiền
                      {slip.disputedAt && (
                        <span className="text-[11px] font-normal text-rose-700 ml-auto">
                          {formatDateTime(slip.disputedAt)}
                        </span>
                      )}
                    </div>
                    <p className="leading-relaxed text-rose-900/90">{slip.disputeNote}</p>
                  </div>
                )}

                {/* 3. Thông tin đối soát 2 cột rõ ràng */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Cột trái: Hồ sơ & lớp học */}
                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Thông tin gia sư &amp; lớp học
                    </div>
                    <div className="p-4 space-y-2.5">
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500 shrink-0">Gia sư nhận hoàn</span>
                        <span className="font-bold text-slate-900 text-right">{slip.tutor?.fullName || 'Gia sư'}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500 shrink-0">SĐT gia sư</span>
                        <span className="font-mono font-semibold text-slate-800 text-right">{slip.tutor?.user?.phone || '—'}</span>
                      </div>
                      <div className="border-t border-slate-100 pt-2.5 flex justify-between gap-3">
                        <span className="text-slate-500 shrink-0">Môn học / Khối</span>
                        <span className="font-bold text-slate-800 text-right">
                          {subject ? `${subject}${grade ? ` (${grade})` : ''}` : '—'}
                        </span>
                      </div>
                      {student && (
                        <div className="flex justify-between gap-3">
                          <span className="text-slate-500 shrink-0">Học sinh</span>
                          <span className="font-semibold text-slate-800 text-right">{student}</span>
                        </div>
                      )}
                      {parentName && (
                        <div className="flex justify-between gap-3">
                          <span className="text-slate-500 shrink-0">Phụ huynh</span>
                          <span className="font-semibold text-slate-800 text-right">
                            {parentName}{parentPhone ? ` • ${parentPhone}` : ''}
                          </span>
                        </div>
                      )}
                      {(slip.classId || slip.tutorRequestId) && (
                        <div className="border-t border-slate-100 pt-2.5 flex justify-between items-center gap-3">
                          <span className="text-slate-500 shrink-0">Nguồn phát sinh</span>
                          <span className="font-mono font-semibold text-indigo-600 text-right">
                            {slip.classId
                              ? `Lớp #${String(slip.classId).slice(0, 8).toUpperCase()}`
                              : `Yêu cầu #${String(slip.tutorRequestId).slice(0, 8).toUpperCase()}`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Cột phải: Tài khoản ngân hàng nhận */}
                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Tài khoản nhận chuyển khoản
                    </div>
                    <div className="p-4 space-y-2.5">
                      {bankName && accountNumber ? (
                        <>
                          <div className="flex justify-between gap-3">
                            <span className="text-slate-500 shrink-0">Ngân hàng</span>
                            <span className="font-bold text-slate-900 text-right">{bankName}</span>
                          </div>
                          <div className="flex justify-between items-center gap-3">
                            <span className="text-slate-500 shrink-0">Số tài khoản</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(accountNumber);
                                toast.success('Đã sao chép số tài khoản!');
                              }}
                              title="Bấm để sao chép STK"
                              className="font-mono font-extrabold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200 cursor-pointer"
                            >
                              {accountNumber}
                            </button>
                          </div>
                          <div className="flex justify-between gap-3">
                            <span className="text-slate-500 shrink-0">Chủ tài khoản</span>
                            <span className="font-bold text-slate-800 uppercase text-right">{accountHolder || '—'}</span>
                          </div>
                          <div className="border-t border-slate-100 pt-2.5 flex justify-between items-center gap-3">
                            <span className="text-slate-500 shrink-0">Nội dung CK</span>
                            <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                              {transferMemo}
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="py-6 text-center text-amber-700 bg-amber-50/60 rounded-lg border border-amber-200/80 px-3">
                          Gia sư chưa cập nhật tài khoản ngân hàng nhận tiền.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4. Diễn giải lý do hoàn cọc */}
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Diễn giải &amp; lịch sử ghi chú
                  </div>
                  <div className="p-4">
                    {noteLines.length > 0 ? (
                      <ul className="space-y-1.5 text-slate-700 leading-relaxed">
                        {noteLines.map((line, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-slate-400 italic">Không có ghi chú bổ sung.</span>
                    )}
                  </div>
                </div>

                {/* 5. Tiến trình xử lý 3 mốc rõ ràng */}
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Tiến trình xử lý phiếu
                  </div>
                  <div className="p-4 divide-y divide-slate-100">
                    <div className="pb-3 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-slate-800">Bước 1: Khởi tạo phiếu hoàn cọc</div>
                          <div className="text-[11px] text-slate-500">Hệ thống ghi nhận số tiền cần hoàn trả cho gia sư</div>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-slate-600 shrink-0">
                        {slip.createdAt ? formatDateTime(slip.createdAt) : '—'}
                      </span>
                    </div>

                    <div className="py-3 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        {slip.transferredAt ? (
                          <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Clock size={16} className="text-amber-500 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="font-bold text-slate-800">Bước 2: Admin chuyển khoản hoàn tiền</div>
                          <div className="text-[11px] text-slate-500">
                            {slip.transferredAt
                              ? 'Admin đã xác nhận chuyển khoản hoàn cọc'
                              : 'Đang chờ Admin chuyển tiền và xác nhận'}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-slate-600 shrink-0">
                        {slip.transferredAt ? formatDateTime(slip.transferredAt) : 'Chờ xử lý'}
                      </span>
                    </div>

                    <div className="pt-3 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        {slip.status === 'COMPLETED' ? (
                          <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        ) : slip.status === 'DISPUTED' ? (
                          <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                        ) : (
                          <Clock size={16} className="text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="font-bold text-slate-800">Bước 3: Gia sư xác nhận đã nhận tiền</div>
                          <div className="text-[11px] text-slate-500">
                            {slip.status === 'COMPLETED'
                              ? 'Phiếu hoàn cọc đã chốt hoàn tất'
                              : slip.status === 'DISPUTED'
                                ? 'Gia sư báo chưa nhận được tiền — chờ Admin tra soát'
                                : slip.autoCompleteDeadline
                                  ? `Chờ gia sư xác nhận (tự động hoàn tất sau ${formatDateTime(slip.autoCompleteDeadline)})`
                                  : 'Chưa tới bước này'}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-slate-600 shrink-0">
                        {slip.confirmedAt
                          ? formatDateTime(slip.confirmedAt)
                          : slip.disputedAt
                            ? formatDateTime(slip.disputedAt)
                            : '—'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 6. Ảnh biên lai & Mã giao dịch chuyển khoản */}
                {(receiptSrc || slip.transferredAt || slip.transferTxCode) && (
                  <div className="rounded-xl border border-indigo-200/80 overflow-hidden">
                    <div className="px-4 py-2.5 bg-indigo-50/60 border-b border-indigo-200/70 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-800">Biên lai chuyển khoản</span>
                      {slip.transferredAt && (
                        <span className="text-[11px] font-semibold text-indigo-700">
                          Chuyển lúc {formatDateTime(slip.transferredAt)}
                        </span>
                      )}
                    </div>
                    <div className="p-4 bg-white space-y-3">
                      {slip.transferTxCode && (
                        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
                          <span className="text-slate-500">Mã giao dịch (FT / Ref)</span>
                          <strong className="font-mono text-indigo-700">{slip.transferTxCode}</strong>
                        </div>
                      )}
                      {receiptSrc ? (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewImage({
                              url: receiptSrc,
                              title: `Biên lai hoàn cọc #${shortCode}`,
                            })
                          }
                          className="block w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50 hover:border-indigo-400 transition-colors cursor-pointer"
                          title="Bấm để phóng to biên lai"
                        >
                          <SecureImage src={receiptSrc} alt="Biên lai chuyển khoản hoàn cọc" className="w-full max-h-64 object-contain" />
                        </button>
                      ) : (
                        <div className="text-slate-400 italic text-center py-2">
                          {slip.transferTxCode ? 'Đã ghi nhận mã giao dịch (không đính kèm ảnh biên lai).' : 'Chưa đính kèm ảnh biên lai chuyển khoản.'}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-3.5 border-t border-slate-200/80 bg-slate-50/80 flex flex-wrap items-center justify-end gap-2 shrink-0">
                {slip.status === 'PENDING_TRANSFER' && (
                  <button
                    type="button"
                    onClick={() => {
                      setSlipDetailModal({ isOpen: false, slip: null });
                      setTransferModal({ isOpen: true, slip, transferRefCode: '', receiptUrl: '' });
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <DollarSign size={14} /> Xác nhận chuyển khoản
                  </button>
                )}
                {slip.status === 'DISPUTED' && (
                  <button
                    type="button"
                    onClick={() => {
                      setSlipDetailModal({ isOpen: false, slip: null });
                      setDisputeModal({ isOpen: true, slip, resolutionNote: '', action: 'RESOLVED_SUCCESS' });
                    }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldAlert size={14} /> Xử lý khiếu nại
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSlipDetailModal({ isOpen: false, slip: null })}
                  className="px-4 py-2 bg-slate-200/80 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL 8: XÁC NHẬN CHUYỂN KHOẢN HOÀN CỌC (UC-ADM-13) */}
      {transferModal.isOpen && transferModal.slip && (() => {
        const slip = transferModal.slip;
        const shortCode = String(slip.id || '').slice(0, 8).toUpperCase();
        const defAcc = slip.tutor?.tutorBankAccounts?.[0];
        const bankName = defAcc?.bankName || slip.bankName || '';
        const accountNumber = defAcc?.accountNumber || slip.accountNumber || '';
        const accountHolder = defAcc?.accountHolder || slip.accountHolder || '';
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden text-left shadow-2xl border border-slate-200">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between shrink-0">
                <div>
                  <h4 className="text-base font-bold text-slate-800">Xác Nhận Chuyển Khoản Hoàn Cọc</h4>
                  <p className="text-[11px] text-slate-500">Phiếu #{shortCode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTransferModal((prev) => ({ ...prev, isOpen: false }))}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleConfirmTransferSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Gia sư nhận hoàn:</span>
                    <strong className="text-slate-900">{slip.tutor?.fullName || 'Gia sư'}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Số tiền hoàn:</span>
                    <strong className="text-emerald-600 font-mono text-sm">
                      {Number(slip.amount || 0).toLocaleString('vi-VN')} đ
                    </strong>
                  </div>
                  {bankName && accountNumber ? (
                    <div className="pt-2.5 border-t border-slate-200/80 space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Ngân hàng:</span>
                        <strong className="text-slate-800">{bankName}</strong>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-slate-500">Số tài khoản:</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(accountNumber);
                            toast.success('Đã sao chép số tài khoản!');
                          }}
                          title="Bấm để sao chép STK"
                          className="font-mono font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200 cursor-pointer"
                        >
                          {accountNumber}
                        </button>
                      </div>
                      {accountHolder && (
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-500">Chủ tài khoản:</span>
                          <strong className="text-slate-800 uppercase">{accountHolder}</strong>
                        </div>
                      )}
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Nội dung CK:</span>
                        <span className="font-mono font-bold text-slate-700">HOANCOC-{shortCode}</span>
                      </div>
                      {(() => {
                        const refundQrUrl = buildVietQrUrl({
                          bankName,
                          accountNumber,
                          accountHolder,
                          amount: Number(slip.amount || 0),
                          addInfo: `HOANCOC-${shortCode}`,
                        });
                        if (refundQrUrl) {
                          return (
                            <div className="pt-2 text-center">
                              <img
                                src={refundQrUrl}
                                alt="VietQR hoàn cọc"
                                className="mx-auto w-40 h-40 object-contain rounded-lg border border-slate-200 bg-white p-1"
                              />
                              <p className="text-[10px] text-slate-500 mt-1">
                                Quét VietQR để chuyển hoàn đúng số tiền &amp; nội dung
                              </p>
                            </div>
                          );
                        }
                        return (
                          <p className="text-[11px] text-amber-700 pt-1">
                            Ngân hàng "{bankName}" chưa hỗ trợ tự sinh mã VietQR — vui lòng sao chép STK chuyển thủ công.
                          </p>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-slate-200/80 text-amber-700 font-semibold">
                      Gia sư chưa cập nhật tài khoản ngân hàng nhận tiền.
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Mã giao dịch ngân hàng (FT / Ref code)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="VD: FT261227001234"
                    value={transferModal.transferRefCode}
                    onChange={(e) => setTransferModal((prev) => ({ ...prev, transferRefCode: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Ảnh Biên Lai Chuyển Khoản</label>
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className={`inline-flex items-center gap-2 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold cursor-pointer ${transferModal.uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={Boolean(transferModal.uploading || transferModal.submitting)}
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (f) handleUploadReceiptFile(f);
                          }}
                        />
                        <Upload size={13} /> {transferModal.uploading ? 'Đang tải ảnh...' : 'Tải ảnh biên lai (JPG/PNG/WEBP ≤ 5MB)'}
                      </label>
                      {transferModal.receiptUrl && (
                        <button
                          type="button"
                          disabled={Boolean(transferModal.submitting)}
                          onClick={() => setTransferModal((prev) => ({ ...prev, receiptUrl: '' }))}
                          className="px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer disabled:opacity-50"
                        >
                          Xóa ảnh
                        </button>
                      )}
                    </div>
                    {transferModal.receiptUrl && (
                      <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 p-1.5">
                        <SecureImage
                          src={transferModal.receiptUrl}
                          alt="Xem trước biên lai"
                          className="w-full max-h-44 object-contain rounded-lg"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={Boolean(transferModal.submitting || transferModal.uploading)}
                    onClick={() => setTransferModal((prev) => ({ ...prev, isOpen: false }))}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={Boolean(transferModal.submitting || transferModal.uploading)}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {transferModal.submitting ? 'Đang xử lý...' : 'Xác Nhận Đã Chuyển'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* MODAL 9: GIẢI QUYẾT KHIẾU NẠI HOÀN CỌC (UC-ADM-13) */}
      {disputeModal.isOpen && disputeModal.slip && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-left shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-base font-bold text-slate-800">Xử Lý Khiếu Nại Hoàn Cọc</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Phiếu #{String(disputeModal.slip.id || '').slice(0, 8).toUpperCase()} • {disputeModal.slip.tutor?.fullName || 'Gia sư'} •{' '}
                  <strong className="font-mono text-emerald-700">{Number(disputeModal.slip.amount || 0).toLocaleString('vi-VN')} đ</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDisputeModal((prev) => ({ ...prev, isOpen: false, slip: null }))}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
              <strong>Lý do khiếu nại từ Gia sư:</strong> {disputeModal.slip?.disputeNote || 'Chưa nhận được tiền chuyển khoản'}
            </div>

            <form onSubmit={handleResolveDisputeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Hướng Xử Lý *</label>
                <select
                  value={disputeModal.action}
                  onChange={(e) => setDisputeModal((prev) => ({ ...prev, action: e.target.value as any }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-indigo-500"
                >
                  <option value="RESOLVED_SUCCESS">Đối soát đã chuyển thành công (Chốt Hoàn tất)</option>
                  <option value="RETRY">Lỗi chuyển khoản / Chưa nhận được (Trả về Chờ chuyển lại)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Biên Bản / Ghi Chú Đối Soát *</label>
                <textarea
                  required
                  rows={3}
                  value={disputeModal.resolutionNote}
                  onChange={(e) => setDisputeModal((prev) => ({ ...prev, resolutionNote: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-indigo-500"
                  placeholder="Ghi nhận kết quả tra soát sao kê ngân hàng..."
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  disabled={Boolean(disputeModal.submitting)}
                  onClick={() => setDisputeModal((prev) => ({ ...prev, isOpen: false, slip: null }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={Boolean(disputeModal.submitting)}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {disputeModal.submitting ? 'Đang xử lý...' : 'Chốt Xử Lý Khiếu Nại'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 9B: CẤU HÌNH TÀI KHOẢN NGÂN HÀNG NHẬN CỌC TRUNG TÂM */}
      {bankConfigModal.isOpen && (() => {
        const previewQr = buildVietQrUrl({
          bankCode: bankConfigModal.bankCode,
          bankName: bankConfigModal.bankName,
          accountNumber: bankConfigModal.accountNumber,
          accountHolder: bankConfigModal.accountHolder,
          amount: 0,
          addInfo: '',
        });
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 text-left">
              <div className="px-6 py-4 border-b border-slate-200/80 bg-slate-50/90 flex items-start justify-between gap-3 shrink-0">
                <div>
                  <h4 className="text-base font-extrabold text-slate-900">Cấu Hình Tài Khoản Nhận Cọc Trung Tâm</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Mã VietQR và thông tin chuyển khoản này sẽ hiển thị trực tiếp khi gia sư nộp cọc nhận lớp
                  </p>
                </div>
                <button
                  type="button"
                  disabled={bankConfigModal.saving}
                  onClick={() => setBankConfigModal((prev) => ({ ...prev, isOpen: false }))}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveBankConfig} className="flex-1 overflow-y-auto p-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  {/* Cột trái: Form cấu hình */}
                  <div className="md:col-span-7 space-y-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1.5">Ngân hàng nhận cọc *</label>
                      <select
                        value={bankConfigModal.bankCode}
                        onChange={(e) => {
                          const code = e.target.value;
                          const matched = VIETNAM_BANKS.find((b) => b.code === code);
                          setBankConfigModal((prev) => ({
                            ...prev,
                            bankCode: code,
                            bankName: matched?.name || code,
                          }));
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                      >
                        {VIETNAM_BANKS.map((bank) => (
                          <option key={bank.code} value={bank.code}>
                            {bank.name} ({bank.code})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1.5">Số tài khoản *</label>
                      <input
                        type="text"
                        required
                        placeholder="Nhập số tài khoản ngân hàng của bạn..."
                        value={bankConfigModal.accountNumber}
                        onChange={(e) =>
                          setBankConfigModal((prev) => ({ ...prev, accountNumber: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1.5">Tên chủ tài khoản (viết in hoa không dấu) *</label>
                      <input
                        type="text"
                        required
                        placeholder="VD: TRAN VAN QUYET"
                        value={bankConfigModal.accountHolder}
                        onChange={(e) =>
                          setBankConfigModal((prev) => ({
                            ...prev,
                            accountHolder: e.target.value.toUpperCase(),
                          }))
                        }
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold uppercase text-slate-900 outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200/80 text-[11px] text-indigo-900 leading-relaxed">
                      Mẹo kiểm tra: Sau khi điền ngân hàng và STK của bạn, hãy mở app ngân hàng quét thử mã QR bên cạnh — nếu hiện đúng tên tài khoản của bạn là chính xác 100%.
                    </div>
                  </div>

                  {/* Cột phải: Xem trước mã VietQR trực tiếp */}
                  <div className="md:col-span-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center space-y-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Xem trước mã VietQR (0 đ)
                    </span>
                    {previewQr ? (
                      <img
                        src={previewQr}
                        alt="Xem trước VietQR nhận cọc"
                        className="w-44 h-44 object-contain rounded-xl border border-slate-200 bg-white p-1.5"
                      />
                    ) : (
                      <div className="w-44 h-44 rounded-xl border border-dashed border-slate-300 bg-white flex items-center justify-center text-xs text-slate-400 px-4">
                        Nhập số tài khoản để xem mã QR
                      </div>
                    )}
                    <div className="text-[11px] space-y-0.5 w-full">
                      <div className="font-bold text-slate-800">{bankConfigModal.bankName}</div>
                      <div className="font-mono font-bold text-indigo-600">
                        {bankConfigModal.accountNumber.replace(/\s+/g, '') || '—'}
                      </div>
                      <div className="text-[10px] text-slate-500 uppercase truncate">
                        {bankConfigModal.accountHolder || '—'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-5 mt-5 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={bankConfigModal.saving}
                    onClick={() => setBankConfigModal((prev) => ({ ...prev, isOpen: false }))}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={bankConfigModal.saving}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {bankConfigModal.saving ? 'Đang lưu...' : 'Lưu Tài Khoản Nhận Cọc'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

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
                  disabled={Boolean(reviewReplyModal.submitting)}
                  onClick={() => setReviewReplyModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={Boolean(reviewReplyModal.submitting)}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  {reviewReplyModal.submitting ? 'Đang gửi...' : 'Gửi Phản Hồi'}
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
              {previewImage.url.startsWith('data:') ? (
                <img src={previewImage.url} alt={previewImage.title} className="max-w-full max-h-[60vh] object-contain rounded-lg" />
              ) : (
                <SecureImage src={previewImage.url} alt={previewImage.title} className="max-w-full max-h-[60vh] object-contain rounded-lg" />
              )}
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

      {/* MODAL: TỪ CHỐI YÊU CẦU TÌM GIA SƯ */}
      {rejectRequestModal.isOpen && rejectRequestModal.request && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 text-left">
            <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100">
              <div>
                <h4 className="text-base font-bold text-slate-800">Từ Chối Yêu Cầu #{rejectRequestModal.request.id.slice(0, 8)}</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {rejectRequestModal.request.subject} ({rejectRequestModal.request.grade}) • PH: {rejectRequestModal.request.parent?.fullName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRejectRequestModal({ isOpen: false, request: null, reason: '', loading: false })}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRejectRequestSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Lý do từ chối (sẽ gửi thông báo cho phụ huynh) *</label>
                <textarea
                  rows={3}
                  required
                  value={rejectRequestModal.reason}
                  onChange={(e) => setRejectRequestModal((prev) => ({ ...prev, reason: e.target.value }))}
                  placeholder="Ví dụ: Khu vực chưa có gia sư hỗ trợ, mức học phí chưa phù hợp hoặc thông tin yêu cầu không hợp lệ..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRejectRequestModal({ isOpen: false, request: null, reason: '', loading: false })}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={rejectRequestModal.loading}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold cursor-pointer disabled:opacity-50"
                >
                  {rejectRequestModal.loading ? 'Đang xử lý...' : 'Xác nhận từ chối'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* POPUP PHÂN XỬ & ĐỐI SOÁT: ĐÓNG LỚP / ĐỔI GIA SƯ MỚI (KARMA + HOÀN CỌC THEO TỶ LỆ) */}
      {verdictClassModal.isOpen && verdictClassModal.cls && (() => {
        const {
          cls,
          action,
          reconciliation: recon,
          faultType,
          karmaPenalty,
          createRefundSlip,
          refundAmount,
          note,
          overridePendingTutor,
          loading,
        } = verdictClassModal;
        const isReplace = action === 'REPLACE_TUTOR';
        const tutorDec = cls.tutorDecision;
        const isPendingTutorOverride = !verdictClassModal.isDirectClose && (tutorDec === 'PENDING' || !tutorDec);
        const submitBlocked = loading || (isPendingTutorOverride && (!overridePendingTutor || !note.trim()));
        const canSuggestRefund = Boolean(recon?.isWithinFirstMonthQuota && recon?.suggestedRefundAmount > 0);
        return (
          <div className="fixed inset-0 z-[70] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 text-left">
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex items-start justify-between gap-3 shrink-0">
                <div>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {isReplace ? 'Phân Xử Đổi Gia Sư Mới' : 'Phân Xử Đóng Lớp Học'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    <strong>{cls.tutorRequest?.subject || 'Lớp học'}</strong> • HS: <strong>{cls.student?.fullName || '—'}</strong> • PH: <strong>{cls.parent?.fullName || '—'}</strong> • GS: <strong>{cls.tutor?.fullName || '—'}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setVerdictClassModal((prev) => ({ ...prev, isOpen: false }))}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable body */}
              <form id="admin-class-verdict-form" onSubmit={handleSubmitClassVerdict} className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-xs">
                {/* Cảnh báo nếu GS chưa xác nhận hoặc đang phản đối */}
                {!verdictClassModal.isDirectClose && tutorDec === 'DISPUTED' && (
                  <div className="p-3.5 rounded-xl border bg-rose-50 border-rose-200 text-rose-900 leading-relaxed space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle size={14} className="shrink-0" />
                      Lưu ý: Gia sư đã phản đối yêu cầu này!
                    </div>
                    <p className="text-[11px]">
                      {cls.tutorNote
                        ? `Giải trình từ gia sư: “${cls.tutorNote}”`
                        : 'Vui lòng đối soát kỹ với cả hai bên trước khi ra kết luận phân xử.'}
                    </p>
                  </div>
                )}
                {isPendingTutorOverride && (
                  <div className="p-3.5 rounded-xl border bg-amber-50 border-amber-300 text-amber-950 leading-relaxed space-y-2.5">
                    <div className="flex items-start gap-2">
                      <AlertTriangle size={15} className="text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-extrabold text-amber-900">
                          Cảnh báo: Gia sư chưa xác nhận yêu cầu này!
                        </div>
                        <p className="text-[11px] text-amber-800 mt-0.5">
                          Chỉ xử lý trước khi gia sư phản hồi nếu trung tâm đã liên hệ xác minh trực tiếp hoặc gia sư không phản hồi / bỏ dạy.
                        </p>
                      </div>
                    </div>
                    <label className="flex items-start gap-2 pt-2 border-t border-amber-200/80 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={overridePendingTutor}
                        onChange={(e) =>
                          setVerdictClassModal((prev) => ({ ...prev, overridePendingTutor: e.target.checked }))
                        }
                        className="mt-0.5 rounded border-amber-400 text-amber-600 focus:ring-amber-500 cursor-pointer"
                      />
                      <span className="font-bold text-amber-950 text-[11px]">
                        Tôi đã liên hệ xác minh / Gia sư không phản hồi, xác nhận xử lý ngay *
                      </span>
                    </label>
                  </div>
                )}

                {/* Tóm tắt đối soát */}
                {recon && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">1. Tóm tắt đối soát buổi học</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200">
                        <div className="text-[10px] text-slate-500">Đã xác nhận</div>
                        <div className="font-extrabold text-slate-800">{recon.confirmedCount} buổi</div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200">
                        <div className="text-[10px] text-slate-500">Chờ PH duyệt</div>
                        <div className="font-extrabold text-amber-700">{recon.attendedCount} buổi</div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200">
                        <div className="text-[10px] text-slate-500">Sắp tới sẽ hủy</div>
                        <div className="font-extrabold text-rose-700">{recon.scheduledFutureCount} buổi</div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200">
                        <div className="text-[10px] text-slate-500">HP đã xác nhận</div>
                        <div className="font-extrabold text-emerald-700">
                          {Number(recon.estimatedConfirmedFee || 0).toLocaleString('vi-VN')} đ
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Kết luận nguyên nhân */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">2. Kết luận nguyên nhân &amp; Xử lý cọc / Karma</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setVerdictClassModal((prev) => ({ ...prev, faultType: 'NO_TUTOR_FAULT', karmaPenalty: 0 }))}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        faultType === 'NO_TUTOR_FAULT'
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-950 ring-2 ring-emerald-100'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-bold">Không do lỗi gia sư</div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Giữ nguyên Karma (0 điểm). Có thể tạo phiếu hoàn cọc nếu nghỉ sớm trong tháng đầu.</p>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setVerdictClassModal((prev) => ({
                          ...prev,
                          faultType: 'TUTOR_FAULT',
                          createRefundSlip: false,
                          karmaPenalty: prev.karmaPenalty || 10,
                        }))
                      }
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        faultType === 'TUTOR_FAULT'
                          ? 'bg-rose-50 border-rose-400 text-rose-950 ring-2 ring-rose-100'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-bold">Do lỗi gia sư</div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Không hoàn cọc (0 đ). Tùy chọn trừ điểm tín nhiệm và lưu vào lịch sử tín nhiệm.</p>
                    </button>
                  </div>

                  {faultType === 'NO_TUTOR_FAULT' ? (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={createRefundSlip}
                          onChange={(e) => setVerdictClassModal((prev) => ({ ...prev, createRefundSlip: e.target.checked }))}
                          className="mt-0.5 rounded border-slate-300 text-indigo-600 cursor-pointer"
                        />
                        <div>
                          <span className="font-bold text-slate-800">Tạo phiếu hoàn cọc cho gia sư</span>
                          {recon && (
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {canSuggestRefund
                                ? `Đã dạy ${recon.taughtCount}/${recon.firstMonthTargetSessions} buổi định mức tháng đầu (cọc gốc ${Number(recon.baseDeposit || 0).toLocaleString('vi-VN')} đ) → Gợi ý hoàn theo tỷ lệ: ${Number(recon.suggestedRefundAmount).toLocaleString('vi-VN')} đ.`
                                : `Lớp đã dạy ${recon.taughtCount}/${recon.firstMonthTargetSessions} buổi (đủ định mức tháng đầu) — mặc định không hoàn cọc.`}
                            </p>
                          )}
                        </div>
                      </label>
                      {createRefundSlip && (
                        <div className="pt-1">
                          <label className="block font-semibold text-slate-700 mb-1">Số tiền hoàn cọc (VNĐ)</label>
                          <input
                            type="number"
                            min={1}
                            max={recon?.baseDeposit ? Number(recon.baseDeposit) : undefined}
                            step={1}
                            value={refundAmount}
                            onChange={(e) => setVerdictClassModal((prev) => ({ ...prev, refundAmount: Number(e.target.value) || 0 }))}
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono font-bold text-slate-800 outline-none focus:border-indigo-500"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 space-y-2">
                      <label className="block font-bold text-rose-900">Mức trừ điểm tín nhiệm Karma của gia sư</label>
                      <select
                        value={karmaPenalty}
                        onChange={(e) => setVerdictClassModal((prev) => ({ ...prev, karmaPenalty: Number(e.target.value) }))}
                        className="w-full px-3 py-2 bg-white border border-rose-200 rounded-xl font-semibold text-slate-800 outline-none focus:border-rose-500 cursor-pointer"
                      >
                        <option value={0}>Không trừ điểm (0 điểm)</option>
                        <option value={5}>Trừ nhẹ (-5 điểm)</option>
                        <option value={10}>Trừ trung bình (-10 điểm)</option>
                        <option value={15}>Trừ nặng (-15 điểm)</option>
                      </select>
                      <p className="text-[11px] text-rose-700">
                        Điểm trừ sẽ tự động ghi vào lịch sử tín nhiệm kèm lý do kết luận và gửi thông báo tới gia sư.
                      </p>
                    </div>
                  )}
                </div>

                {/* Ghi chú kết luận */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    3. Ghi chú kết luận của Admin {isPendingTutorOverride && <span className="text-rose-600">* (Bắt buộc)</span>}
                  </label>
                  <textarea
                    rows={2}
                    required={isPendingTutorOverride}
                    value={note}
                    onChange={(e) => setVerdictClassModal((prev) => ({ ...prev, note: e.target.value }))}
                    placeholder={
                      isPendingTutorOverride
                        ? 'VD: Đã gọi điện xác minh trực tiếp với gia sư / Gia sư không nghe máy quá 24h...'
                        : isReplace
                          ? 'VD: Đóng lớp cũ giữ đối soát, tạo yêu cầu tuyển gia sư mới lên bảng tin...'
                          : 'VD: Phụ huynh và gia sư thống nhất kết thúc lớp...'
                    }
                    className={`w-full p-3 bg-slate-50 border rounded-xl outline-none focus:border-indigo-500 ${
                      isPendingTutorOverride && !note.trim() ? 'border-amber-300' : 'border-slate-200'
                    }`}
                  />
                </div>

                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-[11px] leading-relaxed">
                  {isReplace
                    ? 'Hành động này sẽ đóng lớp cũ (giữ nguyên gia sư cũ & lịch sử buổi đã dạy), hủy các buổi tương lai và tự động mở lại yêu cầu tìm gia sư mới lên bảng tin.'
                    : 'Hành động này sẽ chuyển lớp sang Đã kết thúc, hủy các buổi chưa học và giữ nguyên toàn bộ lịch sử buổi đã dạy & đối soát học phí.'}
                </div>
              </form>

              {/* Fixed Footer */}
              <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setVerdictClassModal((prev) => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  form="admin-class-verdict-form"
                  disabled={submitBlocked}
                  title={
                    isPendingTutorOverride && (!overridePendingTutor || !note.trim())
                      ? 'Vui lòng tích xác minh và nhập ghi chú kết luận trước khi chốt'
                      : undefined
                  }
                  className={`px-5 py-2 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    isReplace ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {loading
                    ? 'Đang xử lý...'
                    : isReplace
                      ? 'Xác nhận Đổi Gia Sư Mới'
                      : 'Xác nhận Đóng lớp'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL: CHI TIẾT YÊU CẦU HỦY LỚP / ĐỔI GIA SƯ */}
      {selectedWarrantyDetail && (() => {
        const cls = selectedWarrantyDetail;
        const isCloseReq = cls.requestType === 'CLOSE_CLASS';
        const tutorDec = cls.tutorDecision || 'PENDING';
        const recon = cls.reconciliation;
        return (
          <div
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedWarrantyDetail(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0 bg-slate-50/70">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isCloseReq ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'
                    }`}
                  >
                    {isCloseReq ? <AlertTriangle size={19} /> : <RefreshCw size={18} />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-extrabold text-slate-800">
                        {isCloseReq ? 'Chi Tiết Yêu Cầu Hủy Lớp' : 'Chi Tiết Yêu Cầu Đổi Gia Sư'}
                      </h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          tutorDec === 'AGREED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : tutorDec === 'DISPUTED'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {tutorDec === 'AGREED'
                          ? 'GS đã đồng ý'
                          : tutorDec === 'DISPUTED'
                            ? 'GS phản đối'
                            : 'Chờ GS xác nhận'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Mã lớp <span className="font-mono font-bold text-indigo-600">#{cls.id.slice(0, 8)}</span> •{' '}
                      <strong>{cls.tutorRequest?.subject || 'Môn học'}</strong> ({cls.tutorRequest?.grade || cls.student?.grade || '—'})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedWarrantyDetail(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-4 text-xs">
                {/* Thông tin các bên */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Học sinh</div>
                    <div className="font-bold text-slate-800 mt-0.5">{cls.student?.fullName || '—'}</div>
                    <div className="text-[11px] text-slate-500">{cls.tutorRequest?.grade || cls.student?.grade || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Phụ huynh</div>
                    <div className="font-bold text-slate-800 mt-0.5">{cls.parent?.fullName || '—'}</div>
                    {cls.parent?.user?.phone && (
                      <div className="text-[11px] font-mono text-slate-500">{cls.parent.user.phone}</div>
                    )}
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Gia sư hiện tại</div>
                    <div className="font-bold text-indigo-700 mt-0.5">{cls.tutor?.fullName || 'Chưa rõ'}</div>
                    {cls.tutor?.user?.phone && (
                      <div className="text-[11px] font-mono text-slate-500">{cls.tutor.user.phone}</div>
                    )}
                  </div>
                </div>

                {/* Lý do phụ huynh */}
                <div
                  className={`p-4 rounded-xl border space-y-1.5 ${
                    isCloseReq ? 'bg-rose-50/70 border-rose-200 text-rose-950' : 'bg-indigo-50/70 border-indigo-200 text-indigo-950'
                  }`}
                >
                  <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-80">
                    Lý do phụ huynh gửi ({isCloseReq ? 'Yêu cầu hủy lớp' : 'Yêu cầu đổi gia sư mới'})
                  </div>
                  <p className="text-xs leading-relaxed whitespace-pre-line">
                    {cls.cancelReason || 'Không có mô tả chi tiết.'}
                  </p>
                </div>

                {/* Phản hồi từ gia sư */}
                <div
                  className={`p-4 rounded-xl border space-y-1.5 ${
                    tutorDec === 'AGREED'
                      ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                      : tutorDec === 'DISPUTED'
                        ? 'bg-rose-50/60 border-rose-200 text-rose-950'
                        : 'bg-amber-50/60 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-80">
                      Xác nhận &amp; Phản hồi từ Gia sư
                    </span>
                    <span className="text-[11px] font-bold">
                      {tutorDec === 'AGREED'
                        ? 'Đã đồng ý kết thúc / bàn giao'
                        : tutorDec === 'DISPUTED'
                          ? 'Phản đối — yêu cầu Admin phân xử'
                          : 'Đang chờ gia sư phản hồi'}
                    </span>
                  </div>
                  {cls.tutorNote ? (
                    <p className="text-xs leading-relaxed italic whitespace-pre-line">“{cls.tutorNote}”</p>
                  ) : (
                    <p className="text-[11px] opacity-75">
                      {tutorDec === 'PENDING'
                        ? 'Gia sư chưa bấm xác nhận trên hệ thống. Admin vẫn có thể xem xét và phân xử trực tiếp.'
                        : 'Gia sư không để lại ghi chú bổ sung.'}
                    </p>
                  )}
                </div>

                {/* Đối soát buổi học & học phí */}
                {recon && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Đối soát buổi học &amp; Học phí
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] text-slate-400">Buổi đã xác nhận</div>
                        <div className="text-sm font-extrabold text-slate-800 mt-0.5">{recon.confirmedCount} buổi</div>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] text-slate-400">Chờ PH duyệt</div>
                        <div className="text-sm font-extrabold text-amber-700 mt-0.5">{recon.attendedCount} buổi</div>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] text-slate-400">Buổi tương lai sẽ hủy</div>
                        <div className="text-sm font-extrabold text-rose-700 mt-0.5">{recon.scheduledFutureCount} buổi</div>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] text-slate-400">Học phí đã xác nhận</div>
                        <div className="text-sm font-mono font-extrabold text-emerald-700 mt-0.5">
                          {Number(recon.estimatedConfirmedFee || 0).toLocaleString('vi-VN')} đ
                        </div>
                      </div>
                    </div>
                    {recon.isWithinFirstMonthQuota && Number(recon.suggestedRefundAmount || 0) > 0 && (
                      <div className="px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-[11px]">
                        Lớp kết thúc trong tháng đầu ({recon.taughtCount}/{recon.firstMonthTargetSessions} buổi): gợi ý hoàn cọc theo tỷ lệ nếu không do lỗi gia sư là{' '}
                        <strong className="font-mono">{Number(recon.suggestedRefundAmount).toLocaleString('vi-VN')} đ</strong>.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-end gap-2 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedWarrantyDetail(null);
                      setConfirmModal({
                        isOpen: true,
                        title: isCloseReq ? 'Từ chối yêu cầu hủy lớp' : 'Từ chối yêu cầu đổi gia sư',
                        message: `Bạn muốn từ chối yêu cầu cho lớp ${cls.tutorRequest?.subject || ''} (HS: ${cls.student?.fullName || ''}) và giữ nguyên lớp tiếp tục?`,
                        isDestructive: false,
                        onConfirm: () => handleResolveWarranty(cls.id, 'DISMISS'),
                      });
                    }}
                    className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Từ chối (Giữ lớp)
                  </button>
                  {!isCloseReq ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWarrantyDetail(null);
                        openClassVerdictModal(cls, 'REPLACE_TUTOR', false);
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      Phân xử &amp; Đổi Gia Sư
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWarrantyDetail(null);
                        openClassVerdictModal(cls, 'CLOSE_CLASS', false);
                      }}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      Phân xử &amp; Đóng lớp
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
