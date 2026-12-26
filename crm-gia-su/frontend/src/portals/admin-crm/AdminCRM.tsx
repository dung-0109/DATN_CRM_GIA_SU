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
import TutorChangeDiff, { type TutorChangeRequestItem } from '../../components/TutorChangeDiff';
import AuditLogTab from './tabs/AuditLogTab';
import OverviewDashboard from './tabs/OverviewDashboard';
import AdminTutorDetail from './AdminTutorDetail';
import AdminRequestDetail from './AdminRequestDetail';
import AdminRequestCandidates from './AdminRequestCandidates';
import { formatDate, formatDateTime } from '../../utils/date';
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
    queryAdminTab === 'disputes' && queryAdminSub === 'disputes' ? 'disputes' : 'reviews',
  );
  const [disputesMenuOpen, setDisputesMenuOpen] = useState<boolean>(() => queryAdminTab === 'disputes');
  const [financeSubTab, setFinanceSubTabState] = useState<'overview' | 'refund-slips'>(() =>
    (queryAdminTab === 'reports' || queryAdminTab === 'matching') && queryAdminSub === 'refund-slips'
      ? 'refund-slips'
      : 'overview',
  );
  const [financeMenuOpen, setFinanceMenuOpen] = useState<boolean>(() => queryAdminTab === 'reports');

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
  const [kycInspectTutor, setKycInspectTutor] = useState<any | null>(null);
  const [kycModalTab, setKycModalTab] = useState<'profile' | 'changes'>('profile');
  const [kycChangeRequests, setKycChangeRequests] = useState<TutorChangeRequestItem[]>([]);
  const [kycChangeLoading, setKycChangeLoading] = useState(false);
  const [kycExpandedChangeIds, setKycExpandedChangeIds] = useState<Record<string, boolean>>({});
  const [changeReviewNote, setChangeReviewNote] = useState('');
  const [submittingChangeReview, setSubmittingChangeReview] = useState(false);
  const [kycRevealedIds, setKycRevealedIds] = useState<Record<string, boolean>>({});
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
    sections: string[];
  }>({
    isOpen: false,
    tutor: null,
    status: 'APPROVED',
    reason: '',
    sections: [],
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
    action: 'RESOLVED_SUCCESS' | 'RETRY';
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

  // Request Detail Modal & Reject Request Modal (Admin matching management)
  const [requestDetailModal, setRequestDetailModal] = useState<{ isOpen: boolean; request: any | null }>({
    isOpen: false,
    request: null,
  });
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

  const openKycInspect = async (t: any) => {
    setKycInspectTutor(t);
    setChangeReviewNote('');
    const presetPending = t.approvalStatus === 'APPROVED' && Array.isArray(t?.changeRequests) && t.changeRequests.some((c: any) => c.status === 'PENDING' && Array.isArray(c.changedFields) && c.changedFields.length > 0);
    setKycModalTab(presetPending ? 'changes' : 'profile');
    setKycChangeRequests([]);
    setKycChangeLoading(true);
    try {
      const res = await api.get(`/api/v1/crm/tutors/${t.id}/change-requests`);
      const list: TutorChangeRequestItem[] = Array.isArray(res.data) ? res.data : [];
      setKycChangeRequests(list);
      const pending = t.approvalStatus === 'APPROVED' ? list.find((c) => c.status === 'PENDING' && c.changedFields.length > 0) : undefined;
      if (pending) {
        setKycModalTab('changes');
        setKycExpandedChangeIds({ [pending.id]: true });
      } else if (list.length > 0) {
        setKycExpandedChangeIds({ [list[0].id]: true });
      }
    } catch (err) {
      console.error('Lỗi tải lịch sử thay đổi hồ sơ gia sư', err);
    } finally {
      setKycChangeLoading(false);
    }
  };

  const handleReviewChangeRequest = async (
    tutorId: string,
    reqId: string,
    decision: 'APPROVED' | 'REJECTED',
  ) => {
    if (decision === 'REJECTED' && !changeReviewNote.trim()) {
      toast.error('Vui lòng nhập lý do từ chối yêu cầu thay đổi!');
      return;
    }
    setSubmittingChangeReview(true);
    try {
      const res = await api.post(`/api/v1/crm/tutors/${tutorId}/change-requests/${reqId}/review`, {
        decision,
        note: changeReviewNote.trim() || undefined,
      });
      toast.success(
        decision === 'APPROVED'
          ? 'Đã duyệt và áp dụng thay đổi hồ sơ mới!'
          : 'Đã từ chối yêu cầu thay đổi (giữ nguyên hồ sơ đã duyệt cũ).',
      );
      setChangeReviewNote('');
      const [crRes, pendRes] = await Promise.all([
        api.get(`/api/v1/crm/tutors/${tutorId}/change-requests`),
        api.get(`/api/v1/crm/tutors/pending?status=${kycStatusFilter}`),
        fetchTutors(),
      ]);
      const crList: TutorChangeRequestItem[] = Array.isArray(crRes.data) ? crRes.data : [];
      setKycChangeRequests(crList);
      const nextPending = pendRes.data || [];
      setPendingTutors(nextPending);
      const refreshedTutor =
        nextPending.find((x: any) => x.id === tutorId) ||
        (res.data?.tutor ? { ...kycInspectTutor, ...res.data.tutor } : kycInspectTutor);
      if (refreshedTutor) setKycInspectTutor(refreshedTutor);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Xử lý yêu cầu thay đổi thất bại');
    } finally {
      setSubmittingChangeReview(false);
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
        email: editUserModal.email?.trim() || undefined,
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
      toast.error('Vui lòng nhập lý do khóa tài khoản!');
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
      setReviewTutorModal({ isOpen: false, tutor: null, status: 'APPROVED', reason: '', sections: [] });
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
    if (!transferModal.slip) return;
    try {
      await api.post(`/api/v1/finance/refund-slips/${transferModal.slip.id}/transfer`, {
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
      setRequestDetailModal((prev) =>
        prev.request?.id === requestId ? { isOpen: false, request: null } : prev,
      );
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
      setRequestDetailModal({ isOpen: false, request: null });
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
    const csvRows = [
      ['BÁO CÁO THỐNG KÊ TỔNG HỢP HỆ THỐNG CRM GIA SƯ', ''],
      ['Ngày xuất báo cáo', formatDate(new Date())],
      ['Người xuất', activeProfile?.name || 'Administrator'],
      ['', ''],
      ['1. CHỈ SỐ DOANH THU & DÒNG TIỀN KÝ QUỸ', 'GIÁ TRỊ (VNĐ)'],
      ['Tổng doanh thu học phí hoàn thành', Number(stats?.totalRevenue || 0).toLocaleString('vi-VN') + ' đ'],
      ['Doanh thu giữ cọc (Thu nhập trung tâm thu từ lỗi GS / phí môi giới)', Number(escrowStats?.totalForfeitedDeposit || 0).toLocaleString('vi-VN') + ' đ'],
      ['Tiền cọc đang ký quỹ (Chờ dạy thử)', Number(escrowStats?.totalHeldDeposit || 0).toLocaleString('vi-VN') + ' đ'],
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
                  title: `${newReqsCount} yêu cầu mới chờ duyệt đăng`,
                  desc: 'Vào Điều phối ghép lớp để duyệt đăng bảng tin',
                  onClick: () => { setActiveTab('matching'); setAdminNotifOpen(false); },
                });
              }
              const failedTrialsCount = tutorRequests.filter((r) => r.trialCompleted && r.clientTrialPassed === false && !r.adminTrialVerdict).length;
              if (failedTrialsCount > 0) {
                adminNotifs.push({
                  id: 'trial-fail',
                  title: `${failedTrialsCount} ca dạy thử không đạt chờ phân xử`,
                  desc: 'Xác định lỗi để hoàn cọc hoặc giữ cọc',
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
                  onChanged={() => fetchTutorRequests()}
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
                    pendingTutors={pendingTutors}
                    reviewsList={reviewsList}
                    disputesList={disputesList}
                    warrantyRequests={warrantyRequests}
                    refundSlips={refundSlips}
                    kycWaitingCount={kycWaitingCount}
                    newRequestsCount={newRequestsCount}
                    onNavigateTab={handleTabClick}
                    onOpenClassDetail={handleOpenClassDetail}
                    onOpenTutorDetail={(t) => navigate(`/admin/tutors/${t.id}`)}
                    onOpenSuggestModal={(req) => navigate(`/admin/requests/${req.id}/candidates`)}
                  />
                )}

                {/* 👥 TAB 1: QUẢN LÝ NGƯỜI DÙNG (UC-ADM-01..05) */}
                {activeTab === 'users' && (() => {
                  const ROLE_LABELS: Record<string, { label: string; cls: string }> = {
                    ADMIN: { label: 'Quản trị viên', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
                    TUTOR: { label: 'Gia sư', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
                    PARENT: { label: 'Phụ huynh', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
                  };
                  const TUTOR_KYC_META: Record<string, { label: string; cls: string }> = {
                    APPROVED: { label: 'Đã duyệt', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                    NEED_UPDATE: { label: 'Cần bổ sung', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
                    REJECTED: { label: 'Từ chối', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
                    PENDING_REVIEW: { label: 'Chờ duyệt', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
                  };

                  const nonAdminCount = allUsers.filter((u) => u.role !== 'ADMIN').length;
                  const effectiveUserSubTab = userSubTab === 'staff' ? 'all' : userSubTab;

                  const activeListCount =
                    effectiveUserSubTab === 'all'
                      ? filteredUsers.length
                      : effectiveUserSubTab === 'tutors'
                        ? filteredTutors.length
                        : filteredParents.length;
                  const activeListLabel =
                    effectiveUserSubTab === 'all'
                      ? 'tài khoản'
                      : effectiveUserSubTab === 'tutors'
                        ? 'gia sư'
                        : 'phụ huynh';
                  const hasUserFilter =
                    searchQuery.trim() !== '' ||
                    userStatusFilter !== 'ALL' ||
                    effectiveUserSubTab !== 'all';

                  return (
                    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                      {/* Header */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                        <div>
                          <h3 className="text-lg font-bold text-slate-800">Quản Lý Tài Khoản Người Dùng</h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Tra cứu, thêm mới, chỉnh sửa và khóa/mở khóa tài khoản Gia sư và Phụ huynh
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              fetchUsers();
                              fetchTutors();
                              fetchParents();
                            }}
                            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenAddUser(effectiveUserSubTab === 'parents' ? 'PARENT' : 'TUTOR')}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                          >
                            <Plus size={14} /> Thêm tài khoản
                          </button>
                        </div>
                      </div>

                      {/* Thanh tìm kiếm & lọc sát bên trái */}
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
                        <div className="flex flex-wrap items-center gap-2 flex-1">
                          <div className="relative flex-1 min-w-[220px] max-w-sm">
                            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              placeholder={
                                effectiveUserSubTab === 'tutors'
                                  ? 'Tìm tên, SĐT, email, CCCD, trình độ...'
                                  : effectiveUserSubTab === 'parents'
                                    ? 'Tìm tên, SĐT, email, địa chỉ...'
                                    : 'Tìm tên, SĐT, email...'
                              }
                              value={searchQuery}
                              onChange={(e) => handleSearchChange(e.target.value)}
                              className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 outline-none focus:border-indigo-500"
                            />
                          </div>
                          <select
                            aria-label="Lọc theo vai trò"
                            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
                            value={effectiveUserSubTab}
                            onChange={(e) => {
                              setUserSubTab(e.target.value as any);
                              setUserPage(1);
                              setTutorPage(1);
                              setParentPage(1);
                            }}
                          >
                            <option value="all">Tất cả vai trò</option>
                            <option value="tutors">Gia sư</option>
                            <option value="parents">Phụ huynh</option>
                          </select>
                          <select
                            aria-label="Lọc theo trạng thái"
                            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
                            value={userStatusFilter}
                            onChange={(e) => {
                              setUserStatusFilter(e.target.value);
                              setUserPage(1);
                              setTutorPage(1);
                              setParentPage(1);
                            }}
                          >
                            <option value="ALL">Mọi trạng thái</option>
                            <option value="ACTIVE">Đang hoạt động</option>
                            <option value="BLOCKED">Đang bị khóa</option>
                          </select>
                          {hasUserFilter && (
                            <button
                              type="button"
                              onClick={() => {
                                handleSearchChange('');
                                setUserSubTab('all');
                                setUserStatusFilter('ALL');
                                setUserPage(1);
                                setTutorPage(1);
                                setParentPage(1);
                              }}
                              className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw size={12} /> Xóa lọc
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Table View: All Users (Gia sư + Phụ huynh) */}
                      {effectiveUserSubTab === 'all' ? (() => {
                        const rows = paginatedUsers;
                        const currentPage = userPage;
                        const totalPages = totalUserPages;
                        const totalCount = filteredUsers.length;
                        return rows.length === 0 ? (
                          <div className="py-14 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl space-y-2">
                            <Users size={34} className="mx-auto text-slate-300" />
                            <h4 className="text-sm font-bold text-slate-700">Không tìm thấy tài khoản nào</h4>
                            <p className="text-xs text-slate-400">Thử thay đổi từ khóa tìm kiếm hoặc xóa bộ lọc.</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                              <table className="w-full text-left text-xs min-w-[920px] border-collapse">
                                <thead>
                                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                    <th className="px-3.5 py-3 whitespace-nowrap">Người dùng</th>
                                    <th className="px-3 py-3 whitespace-nowrap">Số điện thoại</th>
                                    <th className="px-3 py-3 whitespace-nowrap">Email</th>
                                    <th className="px-3 py-3 text-center whitespace-nowrap">Vai trò</th>
                                    <th className="px-3 py-3 whitespace-nowrap">Ngày tạo</th>
                                    <th className="px-3 py-3 text-center whitespace-nowrap">Trạng thái</th>
                                    <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {rows.map((u) => {
                                    const isLocked = !u.isActive;
                                    const roleMeta = ROLE_LABELS[u.role] || {
                                      label: u.role || 'Khác',
                                      cls: 'bg-slate-100 text-slate-700 border-slate-200',
                                    };
                                    return (
                                      <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="px-3.5 py-3 whitespace-nowrap">
                                          <div className="font-bold text-slate-800 max-w-[200px] truncate" title={u.fullName || ''}>
                                            {u.fullName || 'Chưa cập nhật'}
                                          </div>
                                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">#{u.id.slice(0, 8)}</div>
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap font-semibold text-slate-700 font-mono">
                                          {u.phone || '—'}
                                        </td>
                                        <td className="px-3 py-3 text-slate-500 max-w-[200px] truncate" title={u.email || ''}>
                                          {u.email || '—'}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${roleMeta.cls}`}>
                                            {roleMeta.label}
                                          </span>
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-slate-500 text-[11px]">
                                          {u.createdAt ? formatDate(u.createdAt) : '—'}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                            !isLocked
                                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                              : 'bg-rose-50 text-rose-700 border-rose-200'
                                          }`}>
                                            {!isLocked ? 'Hoạt động' : 'Đã khóa'}
                                          </span>
                                          {isLocked && u.lockReason && (
                                            <div className="text-[10px] text-rose-600 mt-0.5 max-w-[140px] truncate mx-auto" title={u.lockReason}>
                                              {u.lockReason}
                                            </div>
                                          )}
                                        </td>
                                        <td className="px-3.5 py-3 text-right whitespace-nowrap">
                                          <div className="inline-flex items-center justify-end gap-1">
                                            <button
                                              type="button"
                                              onClick={() => handleOpenEditUser(u, u.role)}
                                              title="Chỉnh sửa tài khoản"
                                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                            >
                                              <Edit size={15} />
                                            </button>
                                            {!isLocked ? (
                                              <button
                                                type="button"
                                                onClick={() => handleOpenLockModal(u, u.fullName || u.phone, u.role === 'TUTOR')}
                                                title="Khóa tài khoản"
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                              >
                                                <Lock size={15} />
                                              </button>
                                            ) : (
                                              <button
                                                type="button"
                                                onClick={() => handleUnlockUser(u.id, u.fullName || u.phone)}
                                                title="Mở khóa tài khoản"
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition-colors cursor-pointer"
                                              >
                                                <Unlock size={15} />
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
                            {renderPagination(currentPage, totalPages, totalCount, setUserPage)}
                          </div>
                        );
                      })() : userSubTab === 'tutors' ? (
                        /* Table View: Tutors */
                        filteredTutors.length === 0 ? (
                          <div className="py-14 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl space-y-2">
                            <GraduationCap size={34} className="mx-auto text-slate-300" />
                            <h4 className="text-sm font-bold text-slate-700">Không tìm thấy gia sư nào</h4>
                            <p className="text-xs text-slate-400">Thử thay đổi từ khóa tìm kiếm hoặc xóa bộ lọc.</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                              <table className="w-full text-left text-xs min-w-[1040px] border-collapse">
                                <thead>
                                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                    <th className="px-3.5 py-3 whitespace-nowrap">Gia sư</th>
                                    <th className="px-3 py-3 whitespace-nowrap">Đối tượng</th>
                                    <th className="px-3 py-3 whitespace-nowrap">SĐT</th>
                                    <th className="px-3 py-3 whitespace-nowrap">Email</th>
                                    <th className="px-3 py-3 whitespace-nowrap">Trình độ</th>
                                    <th className="px-3 py-3 text-center whitespace-nowrap">Lớp / Đánh giá</th>
                                    <th className="px-3 py-3 text-center whitespace-nowrap">Trạng thái</th>
                                    <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {paginatedTutors.map((t) => {
                                    const isLocked = t.user?.isActive === false || t.status === 'BANNED';
                                    const kycMeta = TUTOR_KYC_META[t.approvalStatus] || {
                                      label: 'Chờ duyệt',
                                      cls: 'bg-blue-50 text-blue-700 border-blue-200',
                                    };
                                    const classCount = t._count?.classes ?? 0;
                                    const ratingVal = t.ratingAvg ? Number(t.ratingAvg).toFixed(1) : null;
                                    return (
                                      <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="px-3.5 py-3 whitespace-nowrap">
                                          <button
                                            type="button"
                                            onClick={() => navigate(`/admin/tutors/${t.id}`)}
                                            className="font-bold text-slate-800 hover:text-indigo-600 cursor-pointer text-left max-w-[170px] truncate block"
                                            title={t.fullName}
                                          >
                                            {t.fullName}
                                          </button>
                                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                                            CCCD: {t.identityNumber || 'Chưa cập nhật'}
                                          </div>
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap">
                                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                                            t.tutorType === 'TEACHER'
                                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                                              : 'bg-sky-50 text-sky-700 border-sky-200'
                                          }`}>
                                            {t.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                                          </span>
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap font-semibold text-slate-700 font-mono">
                                          {t.user?.phone || '—'}
                                        </td>
                                        <td className="px-3 py-3 text-slate-500 max-w-[180px] truncate" title={t.user?.email || ''}>
                                          {t.user?.email || '—'}
                                        </td>
                                        <td className="px-3 py-3">
                                          <div className="font-medium text-slate-700 max-w-[155px] truncate" title={t.qualification || ''}>
                                            {t.qualification || '—'}
                                          </div>
                                          {t.occupation && (
                                            <div className="text-[10px] text-slate-400 max-w-[155px] truncate" title={t.occupation}>
                                              {t.occupation}
                                            </div>
                                          )}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                          <div className="font-semibold text-slate-700">{classCount} lớp</div>
                                          <div className="text-[10px] text-amber-600 inline-flex items-center gap-0.5 mt-0.5">
                                            <Star size={10} className="fill-amber-400 text-amber-400" />
                                            {ratingVal ? `${ratingVal} (${t._count?.reviews ?? 0})` : 'Chưa có'}
                                          </div>
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                          <div className="flex flex-col items-center gap-1">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${kycMeta.cls}`}>
                                              {kycMeta.label}
                                            </span>
                                            {isLocked && (
                                              <span
                                                className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border bg-rose-50 text-rose-700 border-rose-200"
                                                title={t.user?.lockReason || 'Tài khoản đang bị khóa'}
                                              >
                                                Đã khóa
                                              </span>
                                            )}
                                          </div>
                                        </td>
                                        <td className="px-3.5 py-3 text-right whitespace-nowrap">
                                          <div className="inline-flex items-center justify-end gap-1">
                                            <button
                                              type="button"
                                              onClick={() => navigate(`/admin/tutors/${t.id}`)}
                                              title="Xem chi tiết hồ sơ gia sư"
                                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                            >
                                              <Eye size={15} />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleOpenEditUser(t, 'TUTOR')}
                                              title="Chỉnh sửa thông tin gia sư"
                                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                            >
                                              <Edit size={15} />
                                            </button>
                                            {!isLocked ? (
                                              <button
                                                type="button"
                                                onClick={() => handleOpenLockModal(t.user || { id: t.userId || t.id }, t.fullName, true)}
                                                title="Khóa tài khoản"
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                              >
                                                <Lock size={15} />
                                              </button>
                                            ) : (
                                              <button
                                                type="button"
                                                onClick={() => handleUnlockUser(t.user?.id || t.userId || t.id, t.fullName)}
                                                title="Mở khóa tài khoản"
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition-colors cursor-pointer"
                                              >
                                                <Unlock size={15} />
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
                        )
                      ) : (
                        /* Table View: Parents */
                        filteredParents.length === 0 ? (
                          <div className="py-14 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl space-y-2">
                            <Users size={34} className="mx-auto text-slate-300" />
                            <h4 className="text-sm font-bold text-slate-700">Không tìm thấy phụ huynh nào</h4>
                            <p className="text-xs text-slate-400">Thử thay đổi từ khóa tìm kiếm hoặc xóa bộ lọc.</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                              <table className="w-full text-left text-xs min-w-[980px] border-collapse">
                                <thead>
                                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                    <th className="px-3.5 py-3 whitespace-nowrap">Phụ huynh</th>
                                    <th className="px-3 py-3 whitespace-nowrap">SĐT</th>
                                    <th className="px-3 py-3 whitespace-nowrap">Email</th>
                                    <th className="px-3 py-3 whitespace-nowrap">Địa chỉ</th>
                                    <th className="px-3 py-3 text-center whitespace-nowrap">Học sinh</th>
                                    <th className="px-3 py-3 text-center whitespace-nowrap">Lớp / Yêu cầu</th>
                                    <th className="px-3 py-3 text-center whitespace-nowrap">Trạng thái</th>
                                    <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {paginatedParents.map((p) => {
                                    const isLocked = p.user?.isActive === false;
                                    const studentCount = p._count?.students ?? p.students?.length ?? 0;
                                    const classCount = p._count?.classes ?? 0;
                                    const requestCount = p._count?.tutorRequests ?? 0;
                                    return (
                                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="px-3.5 py-3 whitespace-nowrap">
                                          <div className="font-bold text-slate-800 max-w-[180px] truncate" title={p.fullName}>
                                            {p.fullName}
                                          </div>
                                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">#{p.id.slice(0, 8)}</div>
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap font-semibold text-slate-700 font-mono">
                                          {p.user?.phone || '—'}
                                        </td>
                                        <td className="px-3 py-3 text-slate-500 max-w-[180px] truncate" title={p.user?.email || ''}>
                                          {p.user?.email || '—'}
                                        </td>
                                        <td className="px-3 py-3 text-slate-600 max-w-[210px] truncate" title={p.address || ''}>
                                          {p.address || 'Chưa cập nhật'}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                            {studentCount} HS
                                          </span>
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap text-slate-600 text-[11px]">
                                          <span className="font-semibold text-slate-800">{classCount}</span> lớp •{' '}
                                          <span className="font-semibold text-slate-800">{requestCount}</span> YC
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                            !isLocked
                                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                              : 'bg-rose-50 text-rose-700 border-rose-200'
                                          }`}>
                                            {!isLocked ? 'Hoạt động' : 'Đã khóa'}
                                          </span>
                                          {isLocked && p.user?.lockReason && (
                                            <div className="text-[10px] text-rose-600 mt-0.5 max-w-[140px] truncate mx-auto" title={p.user.lockReason}>
                                              {p.user.lockReason}
                                            </div>
                                          )}
                                        </td>
                                        <td className="px-3.5 py-3 text-right whitespace-nowrap">
                                          <div className="inline-flex items-center justify-end gap-1">
                                            <button
                                              type="button"
                                              onClick={() => handleOpenEditUser(p, 'PARENT')}
                                              title="Chỉnh sửa thông tin phụ huynh"
                                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                            >
                                              <Edit size={15} />
                                            </button>
                                            {!isLocked ? (
                                              <button
                                                type="button"
                                                onClick={() => handleOpenLockModal(p.user || { id: p.userId || p.id }, p.fullName, false)}
                                                title="Khóa tài khoản"
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                              >
                                                <Lock size={15} />
                                              </button>
                                            ) : (
                                              <button
                                                type="button"
                                                onClick={() => handleUnlockUser(p.user?.id || p.userId || p.id, p.fullName)}
                                                title="Mở khóa tài khoản"
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition-colors cursor-pointer"
                                              >
                                                <Unlock size={15} />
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
                        )
                      )}
                    </div>
                  );
                })()}

                {/* 📑 TAB 2: DUYỆT HỒ SƠ GIA SƯ (UC-ADM-06..10) */}
                {activeTab === 'pending-tutors' && (() => {
                  const KYC_STATUS_LABELS: Record<string, { label: string; cls: string }> = {
                    PENDING_REVIEW: { label: 'Chờ duyệt', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
                    NEED_UPDATE: { label: 'Yêu cầu bổ sung', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
                    APPROVED: { label: 'Đã duyệt', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                    REJECTED: { label: 'Từ chối', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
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
                      (t.qualification || '').toLowerCase().includes(effectiveSearch) ||
                      (pub.province || '').toLowerCase().includes(effectiveSearch) ||
                      (Array.isArray(pub.teachingAreas) && pub.teachingAreas.join(', ').toLowerCase().includes(effectiveSearch));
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

                      {/* Toolbar: Tìm kiếm (trái) → Đối tượng → Trạng thái (dropdown) */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
                        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                          <div className="relative flex-1 min-w-[210px] max-w-sm">
                            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              value={kycSearch}
                              onChange={(e) => {
                                setKycSearch(e.target.value);
                                setKycPage(1);
                              }}
                              placeholder="Tìm tên, SĐT, trình độ, khu vực..."
                              className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                            />
                          </div>
                          <select
                            value={kycTypeFilter}
                            onChange={(e) => {
                              setKycTypeFilter(e.target.value as any);
                              setKycPage(1);
                            }}
                            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="ALL">Mọi đối tượng</option>
                            <option value="TEACHER">Giáo viên</option>
                            <option value="STUDENT">Sinh viên</option>
                          </select>
                          <select
                            value={kycStatusFilter}
                            onChange={(e) => {
                              handleFilterKycStatus(e.target.value);
                              setKycPage(1);
                            }}
                            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="ALL">Tất cả ({kycCounts.ALL || 0})</option>
                            <option value="PENDING_REVIEW">Chờ duyệt ({kycCounts.PENDING_REVIEW || 0})</option>
                            <option value="NEED_UPDATE">Yêu cầu bổ sung ({kycCounts.NEED_UPDATE || 0})</option>
                            <option value="APPROVED">Đã duyệt ({kycCounts.APPROVED || 0})</option>
                            <option value="REJECTED">Từ chối ({kycCounts.REJECTED || 0})</option>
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

                      {/* Bảng danh sách hồ sơ KYC gọn 7 cột */}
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
                          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                            <table className="w-full text-left text-xs min-w-[820px] border-collapse">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                  <th className="px-3.5 py-3 whitespace-nowrap">Gia sư</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Đối tượng</th>
                                  <th className="px-3 py-3 whitespace-nowrap">SĐT</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Trình độ</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Khu vực</th>
                                  <th className="px-3 py-3 text-center whitespace-nowrap">Trạng thái</th>
                                  <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {pagedKycTutors.map((t) => {
                                  const docs = t.certificatesJson || {};
                                  const pub = t.publicProfile || {};
                                  const degreeArr = Array.isArray(docs.degreeDocs) ? docs.degreeDocs.filter(Boolean) : [];
                                  const teachingArr = Array.isArray(docs.teachingDocs) ? docs.teachingDocs.filter(Boolean) : [];
                                  const extraCount = Array.isArray(docs.extraDocs) ? docs.extraDocs.length : 0;
                                  const hasDegree = degreeArr.length > 0 || Boolean(docs.degree) || extraCount > 0;
                                  const hasAvatar = Boolean(pub.avatarUrl);
                                  const hasIdFront = Boolean(docs.idFront);
                                  const hasTeachingDocs = teachingArr.length > 0;
                                  const hasSubjects = Array.isArray(t.tutorSubjects) && t.tutorSubjects.length > 0;
                                  const hasCompleteDocs = hasAvatar && hasIdFront && hasDegree && hasTeachingDocs;
                                  const canApproveNow = hasCompleteDocs && hasSubjects;
                                  const statusMeta = KYC_STATUS_LABELS[t.approvalStatus] || {
                                    label: t.approvalStatus || 'Chờ duyệt',
                                    cls: 'bg-slate-100 text-slate-700 border-slate-200',
                                  };
                                  const canQuickReview = t.approvalStatus === 'PENDING_REVIEW' || t.approvalStatus === 'NEED_UPDATE';
                                  const areaText = pub.province
                                    ? pub.province
                                    : Array.isArray(pub.teachingAreas) && pub.teachingAreas.length > 0
                                      ? pub.teachingAreas.join(', ')
                                      : '—';

                                  return (
                                    <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                                      {/* 1. Gia sư */}
                                      <td className="px-3.5 py-3 whitespace-nowrap">
                                        <button
                                          type="button"
                                          onClick={() => navigate(`/admin/tutors/${t.id}`)}
                                          className="font-bold text-slate-800 hover:text-indigo-600 cursor-pointer text-left max-w-[170px] truncate block"
                                          title={t.fullName}
                                        >
                                          {t.fullName}
                                        </button>
                                        {pub.experienceYears ? (
                                          <div className="text-[10px] text-slate-400 mt-0.5">{pub.experienceYears} năm kinh nghiệm</div>
                                        ) : null}
                                      </td>

                                      {/* 2. Đối tượng */}
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                                          t.tutorType === 'TEACHER'
                                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                                            : 'bg-sky-50 text-sky-700 border-sky-200'
                                        }`}>
                                          {t.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                                        </span>
                                      </td>

                                      {/* 3. SĐT */}
                                      <td className="px-3 py-3 whitespace-nowrap font-mono font-semibold text-slate-700">
                                        {t.user?.phone || '—'}
                                      </td>

                                      {/* 4. Trình độ */}
                                      <td className="px-3 py-3">
                                        <div className="font-medium text-slate-700 max-w-[180px] truncate" title={t.qualification || ''}>
                                          {t.qualification || '—'}
                                        </div>
                                        {t.occupation && (
                                          <div className="text-[10px] text-slate-400 max-w-[180px] truncate" title={t.occupation}>
                                            {t.occupation}
                                          </div>
                                        )}
                                      </td>

                                      {/* 5. Khu vực */}
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        <div className="text-[11px] text-slate-600 max-w-[160px] truncate" title={areaText}>
                                          {areaText}
                                        </div>
                                      </td>

                                      {/* 6. Trạng thái */}
                                      <td className="px-3 py-3 text-center whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.cls}`}>
                                          {statusMeta.label}
                                        </span>
                                        {(() => {
                                          if (t.approvalStatus !== 'APPROVED') return null;
                                          const pendingCr = Array.isArray(t.changeRequests)
                                            ? t.changeRequests.find((c: any) => c.status === 'PENDING' && Array.isArray(c.changedFields) && c.changedFields.length > 0)
                                            : null;
                                          if (!pendingCr) return null;
                                          return (
                                            <div className="mt-1">
                                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-300">
                                                <History size={10} /> Yêu cầu sửa (v{pendingCr.version})
                                              </span>
                                            </div>
                                          );
                                        })()}
                                        {t.approvalNotes && (
                                          <div className="text-[10px] text-amber-700 truncate max-w-[140px] mx-auto mt-0.5" title={t.approvalNotes}>
                                            {t.approvalNotes}
                                          </div>
                                        )}
                                      </td>

                                      {/* 7. Thao tác (Icon Buttons đồng bộ) */}
                                      <td className="px-3.5 py-3 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center justify-end gap-1">
                                          <button
                                            type="button"
                                            onClick={() => navigate(`/admin/tutors/${t.id}`)}
                                            title="Kiểm tra hồ sơ & ảnh KYC"
                                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                          >
                                            <Eye size={15} />
                                          </button>

                                          {canQuickReview && (
                                            <button
                                              type="button"
                                              disabled={!canApproveNow}
                                              onClick={() => setReviewTutorModal({ isOpen: true, tutor: t, status: 'APPROVED', reason: '', sections: [] })}
                                              title={
                                                !hasCompleteDocs
                                                  ? 'Chưa đủ 4 nhóm ảnh xác thực (Ảnh đại diện, CCCD mặt trước, Bằng cấp, Dạy học/bằng khen)'
                                                  : !hasSubjects
                                                    ? 'Gia sư chưa đăng ký tối thiểu 1 môn dạy'
                                                    : 'Phê duyệt hồ sơ'
                                              }
                                              className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border border-transparent transition-colors ${
                                                canApproveNow
                                                  ? 'text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200 cursor-pointer'
                                                  : 'text-slate-300 cursor-not-allowed'
                                              }`}
                                            >
                                              <CheckCircle2 size={15} />
                                            </button>
                                          )}

                                          {canQuickReview && (
                                            <button
                                              type="button"
                                              onClick={() => setReviewTutorModal({ isOpen: true, tutor: t, status: 'NEED_UPDATE', reason: '', sections: [] })}
                                              title="Yêu cầu bổ sung hồ sơ"
                                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer"
                                            >
                                              <Edit size={15} />
                                            </button>
                                          )}

                                          {canQuickReview && (
                                            <button
                                              type="button"
                                              onClick={() => setReviewTutorModal({ isOpen: true, tutor: t, status: 'REJECTED', reason: '', sections: [] })}
                                              title="Từ chối hồ sơ"
                                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                            >
                                              <XCircle size={15} />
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

                              {/* Tab switcher: Hồ sơ hiện hành vs Yêu cầu thay đổi & Lịch sử */}
                              {(() => {
                                const pendingCount = kycChangeRequests.filter((c) => t.approvalStatus === 'APPROVED' && c.status === 'PENDING' && c.changedFields.length > 0).length;
                                return (
                                  <div className="px-6 py-2.5 border-b border-slate-100 bg-white flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setKycModalTab('profile')}
                                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                                        kycModalTab === 'profile'
                                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                          : 'text-slate-500 hover:bg-slate-50 border border-transparent'
                                      }`}
                                    >
                                      <FileCheck size={13} /> Hồ sơ hiện hành
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setKycModalTab('changes')}
                                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                                        kycModalTab === 'changes'
                                          ? 'bg-amber-50 text-amber-800 border border-amber-300'
                                          : 'text-slate-500 hover:bg-slate-50 border border-transparent'
                                      }`}
                                    >
                                      <History size={13} /> Yêu cầu thay đổi & Lịch sử ({kycChangeRequests.length})
                                      {pendingCount > 0 && (
                                        <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-black leading-none">
                                          {pendingCount} mới
                                        </span>
                                      )}
                                    </button>
                                  </div>
                                );
                              })()}

                              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                                {kycModalTab === 'changes' ? (
                                  kycChangeLoading ? (
                                    <div className="p-10 text-center text-xs text-slate-400">
                                      Đang tải lịch sử thay đổi...
                                    </div>
                                  ) : kycChangeRequests.length === 0 ? (
                                    <div className="p-10 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                                      Chưa có phiên bản hay yêu cầu thay đổi nào cho gia sư này.
                                    </div>
                                  ) : (
                                    <div className="space-y-4">
                                      {/* Yêu cầu PENDING nổi bật */}
                                      {kycChangeRequests
                                        .filter((cr) => cr.status === 'PENDING')
                                        .map((cr) => {
                                          const isKycSubmit = t.approvalStatus !== 'APPROVED' || cr.changedFields.length === 0;
                                          if (isKycSubmit) {
                                            return (
                                              <div
                                                key={cr.id}
                                                className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3"
                                              >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                  <div className="flex items-center gap-2">
                                                    <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-mono font-bold">
                                                      v{cr.version}
                                                    </span>
                                                    <span className="text-xs font-extrabold text-indigo-900">
                                                      Gia sư đã gửi hồ sơ chờ thẩm định KYC
                                                      {cr.changedFields.length > 0 ? ` (${cr.changedFields.length} trường thay đổi)` : ''}
                                                    </span>
                                                  </div>
                                                  <span className="text-[11px] text-indigo-700/80">
                                                    Gửi lúc: {formatDateTime(cr.createdAt)}
                                                  </span>
                                                </div>
                                                {cr.changedFields.length > 0 && (
                                                  <TutorChangeDiff
                                                    oldSnapshot={cr.oldSnapshot}
                                                    newSnapshot={cr.newSnapshot}
                                                    changedFields={cr.changedFields}
                                                    onPreviewImage={(url, title) => setPreviewImage({ url, title })}
                                                  />
                                                )}
                                                <p className="text-xs text-indigo-800/90">
                                                  Vui lòng kiểm tra thông tin ở tab <strong>Hồ sơ hiện hành</strong> và sử dụng các nút <strong>Phê Duyệt / Yêu Cầu Bổ Sung / Từ Chối</strong> ở phía dưới để xử lý.
                                                </p>
                                              </div>
                                            );
                                          }
                                          return (
                                          <div
                                            key={cr.id}
                                            className="rounded-xl border-2 border-amber-300 bg-amber-50/40 p-4 space-y-3"
                                          >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                              <div className="flex items-center gap-2">
                                                <span className="px-2 py-0.5 rounded-md bg-amber-600 text-white text-[10px] font-mono font-bold">
                                                  v{cr.version}
                                                </span>
                                                <span className="text-xs font-extrabold text-amber-900">
                                                  Yêu cầu chỉnh sửa đang chờ duyệt ({cr.changedFields.length} trường)
                                                </span>
                                              </div>
                                              <span className="text-[11px] text-amber-800/80">
                                                Gửi lúc: {formatDateTime(cr.createdAt)}
                                              </span>
                                            </div>

                                            <TutorChangeDiff
                                              oldSnapshot={cr.oldSnapshot}
                                              newSnapshot={cr.newSnapshot}
                                              changedFields={cr.changedFields}
                                              onPreviewImage={(url, title) => setPreviewImage({ url, title })}
                                            />

                                            <div className="pt-2 border-t border-amber-200/80 space-y-2">
                                              <label className="block text-[11px] font-bold text-slate-700">
                                                Ghi chú / Lý do phản hồi cho gia sư{' '}
                                                <span className="font-normal text-slate-400">(bắt buộc nếu Từ chối)</span>
                                              </label>
                                              <textarea
                                                rows={2}
                                                value={changeReviewNote}
                                                onChange={(e) => setChangeReviewNote(e.target.value)}
                                                placeholder="VD: Ảnh bằng cấp bị mờ góc phải, vui lòng chụp lại rõ nét..."
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-500 resize-none"
                                              />
                                              <div className="flex flex-wrap items-center justify-end gap-2">
                                                <button
                                                  type="button"
                                                  disabled={submittingChangeReview}
                                                  onClick={() => handleReviewChangeRequest(t.id, cr.id, 'REJECTED')}
                                                  className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1"
                                                >
                                                  <XCircle size={13} /> Từ chối thay đổi
                                                </button>
                                                <button
                                                  type="button"
                                                  disabled={submittingChangeReview}
                                                  onClick={() => handleReviewChangeRequest(t.id, cr.id, 'APPROVED')}
                                                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1"
                                                >
                                                  <CheckCircle2 size={13} /> Duyệt thay đổi
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                          );
                                        })}

                                      {/* Lịch sử các phiên bản trước (APPROVED / REJECTED) */}
                                      {kycChangeRequests.some((cr) => cr.status !== 'PENDING') && (
                                        <div className="space-y-2">
                                          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                            Lịch sử các phiên bản
                                          </div>
                                          {kycChangeRequests
                                            .filter((cr) => cr.status !== 'PENDING')
                                            .map((cr) => {
                                              const isExp = Boolean(kycExpandedChangeIds[cr.id]);
                                              const isDraftBatch =
                                                cr.status === 'APPLIED' &&
                                                Boolean(cr.reviewNote && cr.reviewNote.includes('chưa gửi duyệt'));
                                              const badgeCls =
                                                cr.status === 'APPROVED'
                                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                  : cr.status === 'APPLIED'
                                                    ? isDraftBatch
                                                      ? 'bg-slate-100 text-slate-700 border-slate-300'
                                                      : 'bg-sky-50 text-sky-700 border-sky-200'
                                                    : 'bg-rose-50 text-rose-700 border-rose-200';
                                              const badgeText =
                                                cr.status === 'APPROVED'
                                                  ? 'Đã duyệt'
                                                  : cr.status === 'APPLIED'
                                                    ? isDraftBatch
                                                      ? 'Chưa gửi duyệt'
                                                      : 'Đã cập nhật'
                                                    : 'Từ chối';
                                              return (
                                                <div
                                                  key={cr.id}
                                                  className="rounded-xl border border-slate-200 overflow-hidden bg-white"
                                                >
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      setKycExpandedChangeIds((prev) => ({
                                                        ...prev,
                                                        [cr.id]: !prev[cr.id],
                                                      }))
                                                    }
                                                    className="w-full px-4 py-2.5 bg-slate-50/70 hover:bg-slate-100/70 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
                                                  >
                                                    <div className="flex items-center gap-2">
                                                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-white text-[10px] font-mono font-bold">
                                                        v{cr.version}
                                                      </span>
                                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeCls}`}>
                                                        {badgeText}
                                                      </span>
                                                      <span className="text-[11px] text-slate-500">
                                                        {cr.changedFields.length === 0
                                                          ? cr.status === 'REJECTED'
                                                            ? 'Kết quả thẩm định KYC'
                                                            : 'Bản chốt duyệt gốc KYC'
                                                          : `${cr.changedFields.length} trường thay đổi`}
                                                      </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                                      <span>
                                                        {cr.reviewedAt
                                                          ? formatDateTime(cr.reviewedAt)
                                                          : formatDateTime(cr.createdAt)}
                                                      </span>
                                                      {isExp ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                                    </div>
                                                  </button>
                                                  {isExp && (
                                                    <div className="p-3.5 border-t border-slate-100 space-y-2.5">
                                                      {cr.reviewNote && (
                                                        <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                                                          <strong>Ghi chú:</strong> {cr.reviewNote}
                                                        </div>
                                                      )}
                                                      <TutorChangeDiff
                                                        oldSnapshot={cr.oldSnapshot}
                                                        newSnapshot={cr.newSnapshot}
                                                        changedFields={cr.changedFields}
                                                        onPreviewImage={(url, title) =>
                                                          setPreviewImage({ url, title })
                                                        }
                                                      />
                                                    </div>
                                                  )}
                                                </div>
                                              );
                                            })}
                                        </div>
                                      )}
                                    </div>
                                  )
                                ) : (
                                <>
                                {t.approvalNotes && (
                                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                                    <strong>Ghi chú thẩm định trước đó:</strong> {t.approvalNotes}
                                  </div>
                                )}

                                {/* Tóm tắt A & B mới */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                                  <div><span className="text-slate-400">Quê quán:</span> <strong>{pub.hometown || '—'}</strong></div>
                                  <div><span className="text-slate-400">Giọng nói:</span> <strong>{pub.voiceAccent || '—'}</strong></div>
                                  <div><span className="text-slate-400">Khu vực dạy:</span> <strong>{pub.province || '—'}</strong></div>
                                  <div><span className="text-slate-400">Địa chỉ hiện tại:</span> <strong>{pub.currentAddress || '—'}</strong></div>
                                  <div><span className="text-slate-400">Bậc học / Bằng cấp:</span> <strong>{pub.educationLevel || '—'}{pub.studentYear ? ` (${pub.studentYear})` : pub.graduationYear ? ` (TN ${pub.graduationYear})` : ''}</strong></div>
                                  <div><span className="text-slate-400">Nơi công tác:</span> <strong>{pub.workplace || pub.university || '—'}</strong></div>
                                  {(pub.experience || pub.bio) && (
                                    <div className="sm:col-span-2"><span className="text-slate-400">Kinh nghiệm:</span> <span className="text-slate-700">{pub.experience || pub.bio}</span></div>
                                  )}
                                  {pub.achievements && (
                                    <div className="sm:col-span-2"><span className="text-slate-400">Thành tích:</span> <span className="text-slate-700">{pub.achievements}</span></div>
                                  )}
                                </div>

                                <div>
                                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2.5">
                                    C1. Xác thực danh tính (bấm để phóng to)
                                  </span>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-center">
                                      <span className="text-[10px] font-bold text-slate-500 uppercase block">Ảnh đại diện</span>
                                      {pub.avatarUrl ? (
                                        <div
                                          className="h-40 flex items-center justify-center overflow-hidden rounded-lg bg-white border border-slate-100 cursor-pointer"
                                          onClick={() => setPreviewImage({ url: pub.avatarUrl, title: 'Ảnh đại diện' })}
                                        >
                                          <img src={pub.avatarUrl} alt="Ảnh đại diện" className="max-h-full max-w-full object-contain hover:scale-105 transition-transform" />
                                        </div>
                                      ) : (
                                        <div className="h-40 flex items-center justify-center text-slate-300 text-xs italic bg-white rounded-lg border border-dashed border-slate-200">
                                          Chưa tải ảnh
                                        </div>
                                      )}
                                    </div>
                                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-center">
                                      <span className="text-[10px] font-bold text-slate-500 uppercase block">CCCD mặt trước</span>
                                      {docs.idFront ? (
                                        <div
                                          className="h-40 flex items-center justify-center overflow-hidden rounded-lg bg-white border border-slate-100 cursor-pointer"
                                          onClick={() => setPreviewImage({ url: docs.idFront, title: 'CCCD mặt trước' })}
                                        >
                                          <SecureImage src={docs.idFront} alt="CCCD mặt trước" className="max-h-full max-w-full object-contain hover:scale-105 transition-transform" />
                                        </div>
                                      ) : (
                                        <div className="h-40 flex items-center justify-center text-slate-300 text-xs italic bg-white rounded-lg border border-dashed border-slate-200">
                                          Chưa tải ảnh
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {(() => {
                                  const degList: string[] = Array.isArray(docs.degreeDocs)
                                    ? docs.degreeDocs.filter(Boolean)
                                    : docs.degree
                                      ? [docs.degree]
                                      : [];
                                  const teachList: string[] = Array.isArray(docs.teachingDocs) ? docs.teachingDocs.filter(Boolean) : [];
                                  return (
                                    <>
                                      <div className="space-y-2">
                                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                          C2. Bằng cấp / chứng chỉ ({degList.length}/3)
                                        </span>
                                        {degList.length === 0 ? (
                                          <div className="text-xs italic text-slate-400">Chưa tải ảnh bằng cấp / chứng chỉ</div>
                                        ) : (
                                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                            {degList.map((u, idx) => (
                                              <div
                                                key={idx}
                                                onClick={() => setPreviewImage({ url: u, title: `Bằng cấp / chứng chỉ #${idx + 1}` })}
                                                className="h-32 p-1.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center overflow-hidden cursor-pointer"
                                              >
                                                <SecureImage src={u} alt={`Bằng cấp ${idx + 1}`} className="max-h-full max-w-full object-contain" />
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                      <div className="space-y-2">
                                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                          C2. Dạy học / bằng khen ({teachList.length}/6)
                                        </span>
                                        {teachList.length === 0 ? (
                                          <div className="text-xs italic text-slate-400">Chưa tải ảnh dạy học / bằng khen</div>
                                        ) : (
                                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                            {teachList.map((u, idx) => (
                                              <div
                                                key={idx}
                                                onClick={() => setPreviewImage({ url: u, title: `Dạy học / bằng khen #${idx + 1}` })}
                                                className="h-32 p-1.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center overflow-hidden cursor-pointer"
                                              >
                                                <SecureImage src={u} alt={`Bằng khen ${idx + 1}`} className="max-h-full max-w-full object-contain" />
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </>
                                  );
                                })()}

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
                                </>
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
                                  <Eye size={13} /> Xem chi tiết
                                </button>

                                <div className="flex flex-wrap items-center gap-2">
                                  {canReject && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setKycInspectTutor(null);
                                        setReviewTutorModal({ isOpen: true, tutor: t, status: 'REJECTED', reason: '', sections: [] });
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
                                        setReviewTutorModal({ isOpen: true, tutor: t, status: 'NEED_UPDATE', reason: '', sections: [] });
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
                                        setReviewTutorModal({ isOpen: true, tutor: t, status: 'APPROVED', reason: '', sections: [] });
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

                {/* TAB 3: ĐIỀU PHỐI GHÉP LỚP (UC-ADM-11..12) */}
                {activeTab === 'matching' && (() => {
                  const TRIAL_VERDICT_LABELS: Record<string, string> = {
                    FAILED_NO_FAULT: 'Không đạt (Không lỗi GS)',
                    FAILED_TUTOR_FAULT: 'Không đạt (Lỗi gia sư)',
                    FAILED_CLIENT_FAULT: 'Không đạt (Phía gia đình)',
                    PASSED: 'Đạt yêu cầu',
                  };

                  const hasReqFilter = requestStatusFilter !== 'ALL' || requestPriorityFilter !== 'ALL' || searchQuery.trim() !== '';

                  return (
                    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                        <div>
                          <h3 className="text-lg font-bold text-slate-800">Điều Phối Ghép Lớp</h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Tiếp nhận yêu cầu tìm gia sư, duyệt đăng bảng tin, chọn ứng viên và phân xử dạy thử
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            fetchTutorRequests();
                            fetchTutors();
                          }}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
                        </button>
                      </div>

                      {/* TUTOR REQUESTS (UC-ADM-11..12) */}
                      <div className="space-y-4">
                          {/* Filter Toolbar sát trái */}
                            <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
                              <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                  type="text"
                                  placeholder="Tìm mã, môn, PH, HS, SĐT..."
                                  value={searchQuery}
                                  onChange={(e) => handleSearchChange(e.target.value)}
                                  className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                                />
                              </div>
                              <select
                                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                                value={requestPriorityFilter}
                                onChange={(e) => { setRequestPriorityFilter(e.target.value as any); setRequestPage(1); }}
                              >
                                <option value="ALL">Mọi mức ưu tiên</option>
                                <option value="OVERDUE_NEW">Chờ duyệt đăng &gt; 24h</option>
                                <option value="HAS_APPLICANTS">Có GS ứng tuyển</option>
                                <option value="PENDING_VERDICT">Chờ phân xử dạy thử</option>
                                <option value="OVERDUE_DEPOSIT">GS chưa cọc &gt; 24h</option>
                              </select>
                              <select
                                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                                value={requestStatusFilter}
                                onChange={(e) => { setRequestStatusFilter(e.target.value); setRequestPage(1); }}
                              >
                                <option value="ALL">Tất cả trạng thái</option>
                                <option value="NEW">Chờ duyệt đăng</option>
                                <option value="PUBLISHED">Đã đăng bảng tin</option>
                                <option value="CONSULTING">Đang ghép / Dạy thử</option>
                                <option value="MATCHED">Đã thành lớp</option>
                                <option value="CANCELLED">Đã hủy / Từ chối</option>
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

                            {filteredRequests.length === 0 ? (
                              <div className="py-14 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                                Không tìm thấy yêu cầu tìm gia sư nào khớp bộ lọc hiện tại.
                              </div>
                            ) : (
                              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                                <table className="w-full text-left text-xs min-w-[1080px] border-collapse">
                                  <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                      <th className="px-3.5 py-3 whitespace-nowrap">Mã YC</th>
                                      <th className="px-3 py-3 whitespace-nowrap">Môn học</th>
                                      <th className="px-3 py-3 whitespace-nowrap">Hình thức</th>
                                      <th className="px-3 py-3 whitespace-nowrap">Học sinh</th>
                                      <th className="px-3 py-3 whitespace-nowrap">Phụ huynh</th>
                                      <th className="px-3 py-3 whitespace-nowrap">Lịch dự kiến</th>
                                      <th className="px-3 py-3 text-right whitespace-nowrap">Học phí</th>
                                      <th className="px-3 py-3 whitespace-nowrap">Ứng viên / GS</th>
                                      <th className="px-3 py-3 whitespace-nowrap">Trạng thái</th>
                                      <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {paginatedRequests.map((req) => {
                                      const appliedCount = (req.classApplications || []).filter((a: any) => a.status !== 'REJECTED').length;
                                      const nowMs = Date.now();
                                      const createdMs = req.createdAt ? new Date(req.createdAt).getTime() : nowMs;
                                      const approvedMs = req.clientApprovedAt ? new Date(req.clientApprovedAt).getTime() : null;
                                      const updatedMs = req.updatedAt ? new Date(req.updatedAt).getTime() : createdMs;
                                      const isNewOver24h = req.status === 'NEW' && !req.proposedTutorId && nowMs - createdMs > 24 * 3600 * 1000;
                                      const isParentOver24h = Boolean(req.proposedTutorId) && !req.clientApprovedAt && req.status !== 'CANCELLED' && nowMs - updatedMs > 24 * 3600 * 1000;
                                      const isDepositOver24h = Boolean(approvedMs) && !req.depositPaid && req.status !== 'CANCELLED' && nowMs - (approvedMs || nowMs) > 24 * 3600 * 1000;
                                      const isOpen = req.status !== 'MATCHED' && req.status !== 'CANCELLED';

                                      const statusStyle =
                                        req.status === 'NEW' ? 'bg-slate-100 text-slate-700 border-slate-200' :
                                        req.status === 'PUBLISHED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                        req.status === 'CONSULTING' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                        req.status === 'MATCHED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                        'bg-rose-50 text-rose-700 border-rose-200';
                                      const statusText =
                                        req.status === 'NEW' ? 'Chờ duyệt đăng' :
                                        req.status === 'PUBLISHED' ? 'Đã đăng bảng tin' :
                                        req.status === 'CONSULTING' ? (req.proposedTutorId ? 'Đang ghép / Thử' : 'Đang tư vấn') :
                                        req.status === 'MATCHED' ? 'Đã thành lớp' :
                                        req.status === 'CANCELLED' ? 'Đã hủy' : req.status;

                                      return (
                                        <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                                          {/* 1. Mã YC */}
                                          <td className="px-3.5 py-3 whitespace-nowrap">
                                            <button
                                              type="button"
                                              onClick={() => navigate(`/admin/requests/${req.id}`)}
                                              className="font-mono font-bold text-indigo-600 hover:underline cursor-pointer"
                                            >
                                              #{req.id.slice(0, 8)}
                                            </button>
                                            <div className="text-[10px] text-slate-400 mt-0.5">
                                              {req.createdAt ? formatDate(req.createdAt) : '—'}
                                            </div>
                                          </td>

                                          {/* 2. Môn / Khối */}
                                          <td className="px-3 py-3 whitespace-nowrap">
                                            <div className="font-bold text-slate-800">{req.subject}</div>
                                            <div className="text-[11px] text-slate-400">{req.grade}</div>
                                          </td>

                                          {/* 3. Hình thức */}
                                          <td className="px-3 py-3 whitespace-nowrap">
                                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                                              req.learningMode === 'ONLINE'
                                                ? 'bg-sky-50 text-sky-700 border-sky-200'
                                                : 'bg-slate-50 text-slate-600 border-slate-200'
                                            }`}>
                                              {req.learningMode === 'ONLINE' ? 'Online' : 'Tại nhà'}
                                            </span>
                                          </td>

                                          {/* 4. Học sinh */}
                                          <td className="px-3 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-slate-800 max-w-[140px] truncate" title={req.student?.fullName || ''}>
                                              {req.student?.fullName || '—'}
                                            </div>
                                          </td>

                                          {/* 5. Phụ huynh */}
                                          <td className="px-3 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-slate-700 max-w-[140px] truncate" title={req.parent?.fullName || ''}>
                                              {req.parent?.fullName || '—'}
                                            </div>
                                            <div className="text-[11px] font-mono text-slate-400">
                                              {req.parent?.user?.phone || req.parent?.phone || '—'}
                                            </div>
                                          </td>

                                          {/* 6. Lịch dự kiến */}
                                          <td className="px-3 py-3">
                                            <div className="font-semibold text-slate-700 whitespace-nowrap">{req.sessionsPerWeek} b/tuần</div>
                                            <div className="text-[11px] text-slate-400 max-w-[155px] truncate" title={req.scheduleNotes || req.address || ''}>
                                              {req.scheduleNotes || 'Thỏa thuận'}
                                            </div>
                                          </td>

                                          {/* 7. Học phí */}
                                          <td className="px-3 py-3 text-right whitespace-nowrap">
                                            <div className="font-mono font-bold text-emerald-600">
                                              {Number(req.budgetPerSession || 0).toLocaleString('vi-VN')} đ/b
                                            </div>
                                            <div className="text-[10px] font-mono text-slate-400">
                                              Cọc {Number(req.depositAmount || calculateDepositAmount(req.budgetPerSession, req.sessionsPerWeek)).toLocaleString('vi-VN')}
                                            </div>
                                          </td>

                                          {/* 8. Ứng viên / GS */}
                                          <td className="px-3 py-3 whitespace-nowrap">
                                            {req.proposedTutor?.fullName ? (
                                              <div className="font-semibold text-indigo-700 max-w-[140px] truncate" title={req.proposedTutor.fullName}>
                                                {req.proposedTutor.fullName}
                                              </div>
                                            ) : appliedCount > 0 ? (
                                              <button
                                                type="button"
                                                onClick={() => navigate(`/admin/requests/${req.id}/candidates`)}
                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold cursor-pointer transition-colors"
                                              >
                                                <Users size={11} /> {appliedCount} ứng viên
                                              </button>
                                            ) : (
                                              <span className="text-slate-300">—</span>
                                            )}
                                          </td>

                                          {/* 9. Trạng thái */}
                                          <td className="px-3 py-3 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusStyle}`}>
                                              {statusText}
                                            </span>
                                            {req.trialCompleted && req.clientTrialPassed === true && req.status !== 'MATCHED' && (
                                              <div className={`mt-1 text-[10px] font-bold flex items-center gap-1 ${req.tutorOfficialAccepted === false ? 'text-rose-600' : 'text-sky-700'}`}>
                                                <Clock size={10} />
                                                {req.tutorOfficialAccepted === false ? 'GS từ chối dạy tiếp' : 'Chờ GS xác nhận'}
                                              </div>
                                            )}
                                            {req.trialCompleted && req.clientTrialPassed === false && (
                                              <div className="mt-1 text-[10px] font-bold text-rose-600 flex items-center gap-1">
                                                <AlertTriangle size={10} />
                                                {req.adminTrialVerdict
                                                  ? (TRIAL_VERDICT_LABELS[req.adminTrialVerdict] || req.adminTrialVerdict)
                                                  : 'Chờ phân xử'}
                                              </div>
                                            )}
                                            {isNewOver24h && (
                                              <div className="mt-1 text-[10px] font-bold text-rose-600 flex items-center gap-1">
                                                <AlertTriangle size={10} /> Quá 24h
                                              </div>
                                            )}
                                            {isParentOver24h && (
                                              <div className="mt-1 text-[10px] font-bold text-amber-700 flex items-center gap-1">
                                                <Clock size={10} /> PH chưa duyệt &gt;24h
                                              </div>
                                            )}
                                            {!req.depositPaid && req.depositReceiptUrl && (
                                              <div className="mt-1">
                                                <button
                                                  type="button"
                                                  onClick={() => navigate(`/admin/requests/${req.id}`)}
                                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-bold cursor-pointer"
                                                >
                                                  <Clock size={10} /> Chờ duyệt bill cọc
                                                </button>
                                              </div>
                                            )}
                                            {isDepositOver24h && !req.depositReceiptUrl && (
                                              <div className="mt-1 text-[10px] font-bold text-rose-600 flex items-center gap-1">
                                                <AlertTriangle size={10} /> GS chưa cọc &gt;24h
                                              </div>
                                            )}
                                          </td>

                                          {/* 10. Thao tác (Icon Buttons gọn gàng) */}
                                          <td className="px-3.5 py-3 text-right whitespace-nowrap">
                                            <div className="inline-flex items-center justify-end gap-1">
                                              <button
                                                type="button"
                                                onClick={() => navigate(`/admin/requests/${req.id}`)}
                                                title="Xem chi tiết yêu cầu"
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                              >
                                                <Eye size={15} />
                                              </button>

                                              {req.status === 'NEW' && !req.proposedTutorId && (
                                                <button
                                                  type="button"
                                                  disabled={rematchingId === req.id}
                                                  onClick={() => confirmPublishRequest(req)}
                                                  title="Duyệt đăng lên Bảng tin"
                                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition-colors cursor-pointer disabled:opacity-40"
                                                >
                                                  <CheckCircle2 size={15} />
                                                </button>
                                              )}

                                              {isOpen && appliedCount > 0 && (
                                                <button
                                                  type="button"
                                                  onClick={() => navigate(`/admin/requests/${req.id}/candidates`)}
                                                  title={`Chọn gia sư từ ${appliedCount} ứng viên`}
                                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                                >
                                                  <Users size={15} />
                                                </button>
                                              )}

                                              {req.depositPaid && req.trialCompleted && req.clientTrialPassed === false && (
                                                <button
                                                  type="button"
                                                  onClick={() => setVerdictModal({ isOpen: true, request: req, verdict: 'FAILED_NO_FAULT', note: '' })}
                                                  title="Phân xử kết quả dạy thử"
                                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                                >
                                                  <ShieldAlert size={15} />
                                                </button>
                                              )}

                                              {isOpen && req.proposedTutorId && (req.adminTrialVerdict || req.clientTrialPassed === false || req.tutorOfficialAccepted === false) && (
                                                <button
                                                  type="button"
                                                  onClick={() => confirmRematchRequest(req)}
                                                  disabled={rematchingId === req.id}
                                                  title="Ghép lại (Rematch)"
                                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer disabled:opacity-40"
                                                >
                                                  <RefreshCw size={15} className={rematchingId === req.id ? 'animate-spin' : ''} />
                                                </button>
                                              )}

                                              {req.status === 'NEW' && !req.proposedTutorId && (
                                                <button
                                                  type="button"
                                                  onClick={() => setRejectRequestModal({ isOpen: true, request: req, reason: '', loading: false })}
                                                  title="Từ chối yêu cầu"
                                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                                >
                                                  <XCircle size={15} />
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
                    </div>
                  );
                })()}

                {/* TAB 4: QUẢN LÝ LỚP HỌC (UC-ADM-14..15) */}
                {activeTab === 'classes' && (() => {
                  const CLASS_STATUS_LABELS: Record<string, string> = {
                    TEACHING: 'Đang giảng dạy',
                    CLOSED: 'Đã kết thúc',
                    DEPOSIT: 'Chờ nộp cọc',
                    TRIAL: 'Đang dạy thử',
                  };
                  const hasClassFilter = classStatusFilter !== 'ALL' || searchQuery.trim() !== '';
                  const formatDayShort = (d: number) => (d === 8 || d === 0 ? 'CN' : `T${d}`);

                  return (
                    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4 text-left">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100">
                        <div>
                          <h3 className="text-lg font-bold text-slate-800">
                            {classSubTab === 'requests' ? 'Yêu Cầu Hủy Lớp & Đổi Gia Sư' : 'Danh Sách Lớp Học'}
                          </h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {classSubTab === 'requests'
                              ? 'Đối soát buổi đã dạy, xem xác nhận gia sư và phân xử đóng lớp hoặc đổi gia sư mới'
                              : 'Theo dõi lịch học cố định, tiến độ buổi dạy và chi tiết từng lớp học chính thức'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            fetchClasses();
                            fetchDisputesAndReviews();
                          }}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                        >
                          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
                        </button>
                      </div>

                      {classSubTab === 'requests' ? (() => {
                        const q = warrantySearch.trim().toLowerCase();
                        const hasWarrantyFilter =
                          q.length > 0 || warrantyTypeFilter !== 'ALL' || warrantyTutorFilter !== 'ALL';
                        const filteredWarranty = warrantyRequests.filter((cls) => {
                          if (warrantyTypeFilter !== 'ALL' && cls.requestType !== warrantyTypeFilter) return false;
                          const tutorDec = cls.tutorDecision || 'PENDING';
                          if (warrantyTutorFilter !== 'ALL' && tutorDec !== warrantyTutorFilter) return false;
                          if (!q) return true;
                          return (
                            (cls.id || '').toLowerCase().includes(q) ||
                            (cls.student?.fullName || '').toLowerCase().includes(q) ||
                            (cls.parent?.fullName || '').toLowerCase().includes(q) ||
                            (cls.tutor?.fullName || '').toLowerCase().includes(q) ||
                            (cls.tutorRequest?.subject || '').toLowerCase().includes(q) ||
                            (cls.cancelReason || '').toLowerCase().includes(q) ||
                            (cls.tutorNote || '').toLowerCase().includes(q)
                          );
                        });
                        const totalWarrantyPages = Math.max(1, Math.ceil(filteredWarranty.length / pageSize));
                        const safeWarrantyPage = Math.min(warrantyPage, totalWarrantyPages);
                        const pagedWarranty = filteredWarranty.slice((safeWarrantyPage - 1) * pageSize, safeWarrantyPage * pageSize);

                        return (
                          <div className="space-y-4">
                            {/* Thanh lọc & tìm kiếm chuẩn bảng quản lý */}
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
                              <div className="flex flex-wrap items-center gap-2 flex-1">
                                <div className="relative flex-1 min-w-[200px] sm:max-w-[260px]">
                                  <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                  <input
                                    type="text"
                                    placeholder="Tìm mã lớp, môn, HS, PH, GS, lý do..."
                                    value={warrantySearch}
                                    onChange={(e) => {
                                      setWarrantySearch(e.target.value);
                                      setWarrantyPage(1);
                                    }}
                                    className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                                  />
                                </div>
                                <select
                                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                                  value={warrantyTypeFilter}
                                  onChange={(e) => {
                                    setWarrantyTypeFilter(e.target.value as 'ALL' | 'CLOSE_CLASS' | 'REPLACE_TUTOR');
                                    setWarrantyPage(1);
                                  }}
                                >
                                  <option value="ALL">Tất cả loại yêu cầu</option>
                                  <option value="CLOSE_CLASS">Yêu cầu hủy lớp</option>
                                  <option value="REPLACE_TUTOR">Yêu cầu đổi gia sư</option>
                                </select>
                                <select
                                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                                  value={warrantyTutorFilter}
                                  onChange={(e) => {
                                    setWarrantyTutorFilter(e.target.value as 'ALL' | 'PENDING' | 'AGREED' | 'DISPUTED');
                                    setWarrantyPage(1);
                                  }}
                                >
                                  <option value="ALL">Tất cả xác nhận GS</option>
                                  <option value="PENDING">Chờ GS xác nhận</option>
                                  <option value="AGREED">GS đã đồng ý</option>
                                  <option value="DISPUTED">GS phản đối</option>
                                </select>
                                {hasWarrantyFilter && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setWarrantySearch('');
                                      setWarrantyTypeFilter('ALL');
                                      setWarrantyTutorFilter('ALL');
                                      setWarrantyPage(1);
                                    }}
                                    className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <RotateCcw size={12} /> Xóa lọc
                                  </button>
                                )}
                              </div>
                            </div>

                            {warrantyRequests.length === 0 ? (
                              <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                                <CheckCircle2 size={36} className="mx-auto text-emerald-500 mb-2 opacity-60" />
                                <h4 className="text-sm font-bold text-slate-700">Không có yêu cầu hủy lớp / đổi gia sư nào!</h4>
                                <p className="text-xs text-slate-400">Các lớp học chính thức đang vận hành ổn định.</p>
                              </div>
                            ) : pagedWarranty.length === 0 ? (
                              <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                                Không tìm thấy yêu cầu nào khớp bộ lọc hiện tại.
                              </div>
                            ) : (
                              <div className="space-y-4">
                                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                                  <table className="w-full text-left text-xs min-w-[1060px] border-collapse">
                                    <thead>
                                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                        <th className="px-3.5 py-3 whitespace-nowrap">Mã lớp / Môn học</th>
                                        <th className="px-3 py-3 whitespace-nowrap">Học sinh / Phụ huynh</th>
                                        <th className="px-3 py-3 whitespace-nowrap">Gia sư hiện tại</th>
                                        <th className="px-3 py-3 text-center whitespace-nowrap">Loại yêu cầu</th>
                                        <th className="px-3 py-3 whitespace-nowrap">Lý do &amp; Phản hồi GS</th>
                                        <th className="px-3 py-3 whitespace-nowrap">Đối soát buổi</th>
                                        <th className="px-3 py-3 text-center whitespace-nowrap">Xác nhận GS</th>
                                        <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                      {pagedWarranty.map((cls) => {
                                        const isCloseReq = cls.requestType === 'CLOSE_CLASS';
                                        const tutorDec = cls.tutorDecision || 'PENDING';
                                        const recon = cls.reconciliation;
                                        return (
                                          <tr key={cls.warrantyClaimId || cls.id} className="hover:bg-slate-50/80 transition-colors">
                                            {/* 1. Mã lớp / Môn học */}
                                            <td className="px-3.5 py-3 whitespace-nowrap">
                                              <button
                                                type="button"
                                                onClick={() => handleOpenClassDetail(cls.id)}
                                                className="font-mono font-bold text-indigo-600 hover:underline cursor-pointer"
                                              >
                                                #{cls.id.slice(0, 8)}
                                              </button>
                                              <div className="font-bold text-slate-800 mt-0.5">
                                                {cls.tutorRequest?.subject || 'Môn học'}
                                                <span className="font-normal text-slate-400">
                                                  {' '}({cls.tutorRequest?.grade || cls.student?.grade || '—'})
                                                </span>
                                              </div>
                                            </td>

                                            {/* 2. Học sinh / Phụ huynh */}
                                            <td className="px-3 py-3 whitespace-nowrap">
                                              <div className="font-semibold text-slate-800 max-w-[160px] truncate" title={cls.student?.fullName || ''}>
                                                {cls.student?.fullName || '—'}
                                              </div>
                                              <div className="text-[11px] text-slate-500 max-w-[160px] truncate" title={cls.parent?.fullName || ''}>
                                                PH: {cls.parent?.fullName || '—'}
                                              </div>
                                            </td>

                                            {/* 3. Gia sư hiện tại */}
                                            <td className="px-3 py-3 whitespace-nowrap">
                                              <div className="font-semibold text-indigo-700 max-w-[150px] truncate" title={cls.tutor?.fullName || ''}>
                                                {cls.tutor?.fullName || 'Chưa rõ'}
                                              </div>
                                              {cls.tutor?.user?.phone && (
                                                <div className="text-[11px] font-mono text-slate-400">{cls.tutor.user.phone}</div>
                                              )}
                                            </td>

                                            {/* 4. Loại yêu cầu */}
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                              <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                                  isCloseReq
                                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                                }`}
                                              >
                                                {isCloseReq ? 'Hủy lớp' : 'Đổi gia sư'}
                                              </span>
                                            </td>

                                            {/* 5. Lý do & Phản hồi GS */}
                                            <td className="px-3 py-3 max-w-[260px]">
                                              <div
                                                className="text-xs text-slate-700 line-clamp-2"
                                                title={cls.cancelReason || 'Yêu cầu hỗ trợ lớp học'}
                                              >
                                                {cls.cancelReason || 'Yêu cầu hỗ trợ lớp học'}
                                              </div>
                                              {cls.tutorNote && (
                                                <div
                                                  className="text-[11px] text-slate-500 italic truncate mt-0.5"
                                                  title={`Phản hồi GS: ${cls.tutorNote}`}
                                                >
                                                  GS: “{cls.tutorNote}”
                                                </div>
                                              )}
                                            </td>

                                            {/* 6. Đối soát buổi */}
                                            <td className="px-3 py-3 whitespace-nowrap">
                                              {recon ? (
                                                <div>
                                                  <div className="text-[11px] text-slate-600">
                                                    <span className="font-bold text-slate-800">{recon.confirmedCount}</span> XN
                                                    <span className="text-slate-300 mx-1">•</span>
                                                    <span className="font-semibold text-amber-700">{recon.attendedCount}</span> chờ
                                                    <span className="text-slate-300 mx-1">•</span>
                                                    <span className="font-semibold text-rose-600">{recon.scheduledFutureCount}</span> hủy
                                                  </div>
                                                  <div className="text-[11px] font-mono font-bold text-emerald-600 mt-0.5">
                                                    {Number(recon.estimatedConfirmedFee || 0).toLocaleString('vi-VN')} đ
                                                  </div>
                                                </div>
                                              ) : (
                                                <span className="text-slate-400">—</span>
                                              )}
                                            </td>

                                            {/* 7. Xác nhận GS */}
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                              <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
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
                                            </td>

                                            {/* 8. Thao tác */}
                                            <td className="px-3.5 py-3 text-right whitespace-nowrap">
                                              <div className="inline-flex items-center gap-1">
                                                <button
                                                  type="button"
                                                  onClick={() => setSelectedWarrantyDetail(cls)}
                                                  title="Xem chi tiết yêu cầu"
                                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                                >
                                                  <Eye size={15} />
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    setConfirmModal({
                                                      isOpen: true,
                                                      title: isCloseReq ? 'Từ chối yêu cầu hủy lớp' : 'Từ chối yêu cầu đổi gia sư',
                                                      message: `Bạn muốn từ chối yêu cầu cho lớp ${cls.tutorRequest?.subject || ''} (HS: ${cls.student?.fullName || ''}) và giữ nguyên lớp tiếp tục?`,
                                                      isDestructive: false,
                                                      onConfirm: () => handleResolveWarranty(cls.id, 'DISMISS'),
                                                    })
                                                  }
                                                  title="Từ chối yêu cầu (Giữ lớp tiếp tục)"
                                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-amber-700 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer"
                                                >
                                                  <RotateCcw size={14} />
                                                </button>
                                                {!isCloseReq ? (
                                                  <button
                                                    type="button"
                                                    onClick={() => openClassVerdictModal(cls, 'REPLACE_TUTOR', false)}
                                                    title="Phân xử & Đổi gia sư mới"
                                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-200 transition-colors cursor-pointer"
                                                  >
                                                    <RefreshCw size={15} />
                                                  </button>
                                                ) : (
                                                  <button
                                                    type="button"
                                                    onClick={() => openClassVerdictModal(cls, 'CLOSE_CLASS', false)}
                                                    title="Phân xử & Đóng lớp"
                                                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 transition-colors cursor-pointer"
                                                  >
                                                    <XCircle size={15} />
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
                                {renderPagination(safeWarrantyPage, totalWarrantyPages, filteredWarranty.length, setWarrantyPage)}
                              </div>
                            )}
                          </div>
                        );
                      })() : (
                      <>
                      {/* Thanh lọc & tìm kiếm sát trái */}
                      <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
                        <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Tìm mã lớp, môn, HS, PH, GS..."
                            value={searchQuery}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                        <select
                          className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                          value={classStatusFilter}
                          onChange={(e) => { setClassStatusFilter(e.target.value); setClassPage(1); }}
                        >
                          <option value="ALL">Tất cả trạng thái</option>
                          <option value="TEACHING">Đang giảng dạy</option>
                          <option value="CLOSED">Đã kết thúc</option>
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

                      {filteredClasses.length === 0 ? (
                        <div className="py-14 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                          {classes.length === 0
                            ? 'Chưa có lớp học chính thức nào trên hệ thống.'
                            : 'Không tìm thấy lớp học nào khớp bộ lọc hiện tại.'}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                            <table className="w-full text-left text-xs min-w-[1060px] border-collapse">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                  <th className="px-3.5 py-3 whitespace-nowrap">Mã lớp</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Môn học</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Học sinh</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Phụ huynh</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Gia sư</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Lịch cố định</th>
                                  <th className="px-3 py-3 text-right whitespace-nowrap">Học phí / b</th>
                                  <th className="px-3 py-3 text-center whitespace-nowrap">Trạng thái</th>
                                  <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {paginatedClasses.map((cls) => {
                                  const schedules = Array.isArray(cls.classSchedules) ? cls.classSchedules : [];
                                  const scheduleSummary = schedules.length > 0
                                    ? schedules.map((s: any) => `${formatDayShort(s.dayOfWeek)} (${s.slotStart})`).join(', ')
                                    : 'Chưa xếp lịch';
                                  const totalSessions = cls._count?.sessions ?? 0;
                                  const remainSessions = cls.remainingSessions ?? 0;

                                  return (
                                    <tr key={cls.id} className="hover:bg-slate-50/80 transition-colors">
                                      {/* 1. Mã lớp */}
                                      <td className="px-3.5 py-3 whitespace-nowrap">
                                        <button
                                          type="button"
                                          onClick={() => handleOpenClassDetail(cls.id)}
                                          className="font-mono font-bold text-indigo-600 hover:underline cursor-pointer"
                                        >
                                          #{cls.id.slice(0, 8)}
                                        </button>
                                        <div className="text-[10px] text-slate-400 mt-0.5">
                                          {cls.createdAt ? formatDate(cls.createdAt) : '—'}
                                        </div>
                                      </td>

                                      {/* 2. Môn học */}
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        <div className="font-bold text-slate-800">{cls.tutorRequest?.subject || 'Lớp học'}</div>
                                        <div className="text-[11px] text-slate-400">
                                          {cls.tutorRequest?.grade || cls.student?.grade || '—'}
                                          {cls.tutorRequest?.learningMode === 'ONLINE' ? ' • Online' : ''}
                                        </div>
                                      </td>

                                      {/* 3. Học sinh */}
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        <div className="font-semibold text-slate-800 max-w-[140px] truncate" title={cls.student?.fullName || ''}>
                                          {cls.student?.fullName || '—'}
                                        </div>
                                      </td>

                                      {/* 4. Phụ huynh */}
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        <div className="font-semibold text-slate-700 max-w-[140px] truncate" title={cls.parent?.fullName || ''}>
                                          {cls.parent?.fullName || '—'}
                                        </div>
                                        <div className="text-[11px] font-mono text-slate-400">
                                          {cls.parent?.user?.phone || '—'}
                                        </div>
                                      </td>

                                      {/* 5. Gia sư */}
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        <div className="font-semibold text-indigo-700 max-w-[140px] truncate" title={cls.tutor?.fullName || ''}>
                                          {cls.tutor?.fullName || '—'}
                                        </div>
                                        <div className="text-[11px] font-mono text-slate-400">
                                          {cls.tutor?.user?.phone || '—'}
                                        </div>
                                      </td>

                                      {/* 6. Lịch cố định */}
                                      <td className="px-3 py-3">
                                        <div className="text-[11px] font-medium text-slate-700 max-w-[165px] truncate" title={scheduleSummary}>
                                          {scheduleSummary}
                                        </div>
                                      </td>

                                      {/* 7. Học phí / buổi */}
                                      <td className="px-3 py-3 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                                        {Number(cls.tutorWageRate || cls.hourlyRate || 0).toLocaleString('vi-VN')} đ
                                      </td>

                                      {/* 8. Trạng thái */}
                                      <td className="px-3 py-3 text-center whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                          cls.status === 'TEACHING'
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : 'bg-slate-100 text-slate-600 border-slate-200'
                                        }`}>
                                          {CLASS_STATUS_LABELS[cls.status] || cls.status}
                                        </span>
                                      </td>

                                      {/* 10. Thao tác */}
                                      <td className="px-3.5 py-3 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1">
                                          <button
                                            type="button"
                                            onClick={() => handleOpenClassDetail(cls.id)}
                                            title="Xem chi tiết lớp học"
                                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                          >
                                            <Eye size={15} />
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                          {renderPagination(classPage, totalClassPages, filteredClasses.length, setClassPage)}
                        </div>
                      )}
                      </>
                      )}
                    </div>
                  );
                })()}

                {/* ⭐ TAB 5: ĐÁNH GIÁ & KHIẾU NẠI (2 TRANG CON TỪ SIDEBAR) */}
                {activeTab === 'disputes' && (
                  <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">
                          {disputeSubTab === 'disputes' ? 'Khiếu Nại Ca Dạy' : 'Đánh Giá Phụ Huynh'}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {disputeSubTab === 'disputes'
                            ? 'Đối soát và phân xử các ca dạy bị phụ huynh báo khiếu nại'
                            : 'Theo dõi chất lượng giảng dạy, kiểm duyệt đánh giá và phản hồi phụ huynh'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => fetchDisputesAndReviews()}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
                      </button>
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
                            (reviewStatusFilter === 'FEATURED' && Boolean(rev.isFeatured)) ||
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

                          {/* Thanh lọc đa tiêu chí sát trái */}
                          {reviewsList.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 bg-slate-50/80 p-3 rounded-xl border border-slate-200/80 text-xs">
                              <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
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

                              <select
                                value={reviewStarFilter}
                                onChange={(e) => {
                                  setReviewStarFilter(e.target.value as any);
                                  setReviewPage(1);
                                }}
                                className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 cursor-pointer"
                              >
                                <option value="ALL">Mọi số sao</option>
                                <option value="5">5 sao</option>
                                <option value="4">4 sao</option>
                                <option value="3">3 sao</option>
                                <option value="LOW">1–2 sao</option>
                              </select>

                              <select
                                value={reviewStatusFilter}
                                onChange={(e) => {
                                  setReviewStatusFilter(e.target.value as any);
                                  setReviewPage(1);
                                }}
                                className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 cursor-pointer"
                              >
                                <option value="ALL">Mọi trạng thái</option>
                                <option value="VISIBLE">Đang hiển thị</option>
                                <option value="FEATURED">Đang ghim Trang chủ</option>
                                <option value="HIDDEN">Đã ẩn</option>
                                <option value="UNREPLIED">Chưa phản hồi</option>
                                <option value="REPLIED">Đã phản hồi</option>
                              </select>

                              <select
                                value={reviewSortBy}
                                onChange={(e) => {
                                  setReviewSortBy(e.target.value as any);
                                  setReviewPage(1);
                                }}
                                className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700 cursor-pointer"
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
                            </div>
                          )}

                          {/* Nội dung danh sách */}
                          {reviewsList.length === 0 ? (
                            <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                              <Star size={36} className="mx-auto text-amber-400 mb-2 opacity-60" />
                              <h4 className="text-sm font-bold text-slate-700">Chưa có đánh giá nào từ phụ huynh!</h4>
                              <p className="text-xs text-slate-400">Các đánh giá chất lượng gia sư theo lớp học sẽ hiển thị tại đây.</p>
                            </div>
                          ) : pagedReviews.length === 0 ? (
                            <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                              Không tìm thấy đánh giá nào phù hợp bộ lọc hiện tại.
                            </div>
                          ) : (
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
                                            <div className="flex items-center gap-2 flex-wrap mt-0.5">
                                              {rev.adminResponse && (
                                                <span className="text-[10px] font-semibold text-indigo-600">
                                                  Đã có phản hồi Admin
                                                </span>
                                              )}
                                              {Array.isArray(rev.editHistory) && rev.editHistory.length > 0 && (
                                                <span className="text-[10px] font-semibold text-slate-400 inline-flex items-center gap-0.5">
                                                  <History size={10} /> Đã sửa {rev.editHistory.length} lần
                                                </span>
                                              )}
                                            </div>
                                          </td>
                                          <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                            <div className="inline-flex flex-col items-center gap-1">
                                              <span
                                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                  rev.status !== 'HIDDEN'
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : 'bg-rose-100 text-rose-800'
                                                }`}
                                              >
                                                {rev.status !== 'HIDDEN' ? 'Hiển thị' : 'Đã ẩn'}
                                              </span>
                                              {rev.isFeatured && (
                                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                  <Pin size={9} /> Trang chủ
                                                </span>
                                              )}
                                            </div>
                                          </td>
                                          <td className="px-4 py-2.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                            <div className="inline-flex items-center gap-1">
                                              <button
                                                type="button"
                                                title="Xem chi tiết đánh giá"
                                                onClick={() => setReviewDetail(rev)}
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                              >
                                                <Eye size={15} />
                                              </button>
                                              <button
                                                type="button"
                                                disabled={rev.status === 'HIDDEN' && !rev.isFeatured}
                                                title={
                                                  rev.status === 'HIDDEN'
                                                    ? 'Cần hiện đánh giá trước khi ghim lên Trang chủ'
                                                    : rev.isFeatured
                                                      ? 'Bỏ ghim khỏi Trang chủ'
                                                      : 'Ghim lên Trang chủ'
                                                }
                                                onClick={() => handleToggleReviewFeatured(rev.id)}
                                                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-colors ${
                                                  rev.status === 'HIDDEN' && !rev.isFeatured
                                                    ? 'text-slate-300 border-transparent cursor-not-allowed'
                                                    : rev.isFeatured
                                                      ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 cursor-pointer'
                                                      : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border-transparent hover:border-indigo-200 cursor-pointer'
                                                }`}
                                              >
                                                <Pin size={14} />
                                              </button>
                                              <button
                                                type="button"
                                                title={rev.status !== 'HIDDEN' ? 'Ẩn đánh giá' : 'Hiện lại đánh giá'}
                                                onClick={() => handleToggleReviewVisibility(rev.id)}
                                                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border border-transparent transition-colors cursor-pointer ${
                                                  rev.status !== 'HIDDEN'
                                                    ? 'text-slate-500 hover:text-amber-700 hover:bg-amber-50 hover:border-amber-200'
                                                    : 'text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200'
                                                }`}
                                              >
                                                {rev.status !== 'HIDDEN' ? <EyeOff size={15} /> : <CheckCircle2 size={15} />}
                                              </button>
                                              <button
                                                type="button"
                                                title="Phản hồi từ Admin"
                                                onClick={() => setReviewReplyModal({ isOpen: true, reviewId: rev.id, parentName: rev.parent?.fullName, response: rev.adminResponse || '' })}
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                              >
                                                <MessageSquareQuote size={15} />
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

                                  {Array.isArray(reviewDetail.editHistory) && reviewDetail.editHistory.length > 0 && (
                                    <div className="space-y-2 pt-2 border-t border-slate-100">
                                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                        <History size={12} className="text-slate-400" />
                                        Lịch sử thay đổi đánh giá ({reviewDetail.editHistory.length} bản trước đó)
                                      </div>
                                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                        {reviewDetail.editHistory.map((h: any, idx: number) => (
                                          <div
                                            key={idx}
                                            className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-1"
                                          >
                                            <div className="flex items-center justify-between gap-2">
                                              <div className="flex items-center gap-1">
                                                {[1, 2, 3, 4, 5].map((i) => (
                                                  <Star
                                                    key={i}
                                                    size={11}
                                                    className={i <= Math.round(Number(h.rating || 0)) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
                                                  />
                                                ))}
                                                <span className="ml-1 font-mono font-bold text-slate-700 text-[11px]">
                                                  {Number(h.rating || 0).toFixed(1)}★
                                                </span>
                                              </div>
                                              <span className="text-[10px] text-slate-400">
                                                {h.changedAt ? formatDateTime(h.changedAt) : '—'}
                                              </span>
                                            </div>
                                            <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-line">
                                              {h.comment || <span className="italic text-slate-400">Không có nhận xét</span>}
                                            </p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                                <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap justify-end gap-2">
                                  {reviewDetail.status !== 'HIDDEN' && (
                                    <button
                                      type="button"
                                      onClick={() => handleToggleReviewFeatured(reviewDetail.id)}
                                      className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                                        reviewDetail.isFeatured
                                          ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                                          : 'bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border-slate-200'
                                      }`}
                                    >
                                      <Pin size={13} />
                                      {reviewDetail.isFeatured ? 'Bỏ ghim Trang chủ' : 'Ghim lên Trang chủ'}
                                    </button>
                                  )}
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
                      const q = (disputeSearch || searchQuery).trim().toLowerCase();
                      const filteredDisputes = disputesList.filter((dis) => {
                        if (!q) return true;
                        const cls = dis.class || dis.session?.class;
                        return (
                          String(cls?.id || '').toLowerCase().includes(q) ||
                          (dis.reason || dis.disputeReason || '').toLowerCase().includes(q) ||
                          (cls?.student?.fullName || '').toLowerCase().includes(q) ||
                          (cls?.parent?.fullName || '').toLowerCase().includes(q) ||
                          (cls?.parent?.user?.phone || '').toLowerCase().includes(q) ||
                          (cls?.tutor?.fullName || '').toLowerCase().includes(q) ||
                          (cls?.tutor?.user?.phone || '').toLowerCase().includes(q) ||
                          (cls?.tutorRequest?.subject || '').toLowerCase().includes(q)
                        );
                      });
                      const totalDisputePages = Math.max(1, Math.ceil(filteredDisputes.length / pageSize));
                      const safeDisputePage = Math.min(disputeListPage, totalDisputePages);
                      const pagedDisputes = filteredDisputes.slice((safeDisputePage - 1) * pageSize, safeDisputePage * pageSize);

                      return (
                        <div className="space-y-4">
                          {/* Thanh tìm kiếm sát trái */}
                          {disputesList.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
                              <div className="relative flex-1 min-w-[220px] sm:max-w-sm">
                                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                  type="text"
                                  value={disputeSearch}
                                  onChange={(e) => {
                                    setDisputeSearch(e.target.value);
                                    setDisputeListPage(1);
                                  }}
                                  placeholder="Tìm mã lớp, môn học, HS, PH, GS, lý do..."
                                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                                />
                              </div>
                              {disputeSearch.trim() !== '' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDisputeSearch('');
                                    setDisputeListPage(1);
                                  }}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <RotateCcw size={12} /> Xóa lọc
                                </button>
                              )}
                            </div>
                          )}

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
                            <div className="space-y-3">
                              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                                <table className="w-full text-left text-xs min-w-[960px] border-collapse">
                                  <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                      <th className="px-3.5 py-3 whitespace-nowrap">Lớp / Thời gian ca</th>
                                      <th className="px-3 py-3 whitespace-nowrap">Học sinh</th>
                                      <th className="px-3 py-3 whitespace-nowrap">Phụ huynh</th>
                                      <th className="px-3 py-3 whitespace-nowrap">Gia sư</th>
                                      <th className="px-3 py-3 min-w-[220px]">Lý do khiếu nại</th>
                                      <th className="px-3 py-3 text-right whitespace-nowrap">Học phí ca</th>
                                      <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {pagedDisputes.map((dis) => {
                                      const cls = dis.class || dis.session?.class;
                                      const subject = cls?.tutorRequest?.subject || 'Lớp học';
                                      const grade = cls?.tutorRequest?.grade || cls?.student?.grade || '';
                                      const studentName = cls?.student?.fullName || '—';
                                      const parentName = cls?.parent?.fullName || dis.parent?.fullName || '—';
                                      const parentPhone = cls?.parent?.user?.phone || dis.parent?.user?.phone || '';
                                      const tutorName = cls?.tutor?.fullName || '—';
                                      const tutorPhone = cls?.tutor?.user?.phone || '';
                                      const fee = Number(cls?.tutorWageRate || cls?.hourlyRate || 0);
                                      const reasonText = dis.reason || dis.disputeReason || '—';

                                      return (
                                        <tr
                                          key={dis.id}
                                          onClick={() => setSelectedDisputeDetail(dis)}
                                          className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                                        >
                                          <td className="px-3.5 py-3 whitespace-nowrap">
                                            <div className="font-bold text-slate-800">
                                              {subject}
                                              {grade ? <span className="font-normal text-slate-400"> ({grade})</span> : null}
                                            </div>
                                            <div className="text-[11px] text-slate-500 mt-0.5">
                                              {dis.scheduledTime ? formatDateTime(dis.scheduledTime) : formatDate(dis.createdAt)}
                                            </div>
                                          </td>
                                          <td className="px-3 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-slate-800 max-w-[140px] truncate" title={studentName}>
                                              {studentName}
                                            </div>
                                            {cls?.id && (
                                              <div className="text-[10px] font-mono text-indigo-600 mt-0.5">
                                                #{cls.id.slice(0, 8)}
                                              </div>
                                            )}
                                          </td>
                                          <td className="px-3 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-slate-700 max-w-[140px] truncate" title={parentName}>
                                              {parentName}
                                            </div>
                                            <div className="text-[11px] font-mono text-slate-400">{parentPhone || '—'}</div>
                                          </td>
                                          <td className="px-3 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-indigo-700 max-w-[140px] truncate" title={tutorName}>
                                              {tutorName}
                                            </div>
                                            <div className="text-[11px] font-mono text-slate-400">{tutorPhone || '—'}</div>
                                          </td>
                                          <td className="px-3 py-3 max-w-[260px]">
                                            <p className="text-rose-700 line-clamp-2 leading-relaxed" title={reasonText}>
                                              {reasonText}
                                            </p>
                                          </td>
                                          <td className="px-3 py-3 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                                            {fee > 0 ? `${fee.toLocaleString('vi-VN')} đ` : '—'}
                                          </td>
                                          <td className="px-3.5 py-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                            <div className="inline-flex items-center gap-1">
                                              <button
                                                type="button"
                                                title="Xem chi tiết đối chất"
                                                onClick={() => setSelectedDisputeDetail(dis)}
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                              >
                                                <Eye size={15} />
                                              </button>
                                              <button
                                                type="button"
                                                title="Công nhận buổi học hợp lệ"
                                                onClick={() =>
                                                  setDisputeResolveModal({
                                                    isOpen: true,
                                                    dispute: dis,
                                                    outcome: 'RESOLVED_CONFIRM',
                                                    note: '',
                                                    submitting: false,
                                                  })
                                                }
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 transition-colors cursor-pointer"
                                              >
                                                <Check size={15} />
                                              </button>
                                              <button
                                                type="button"
                                                title="Hủy ca dạy (Không tính buổi & trừ -10 điểm tín nhiệm GS)"
                                                onClick={() =>
                                                  setDisputeResolveModal({
                                                    isOpen: true,
                                                    dispute: dis,
                                                    outcome: 'RESOLVED_CANCEL',
                                                    note: '',
                                                    submitting: false,
                                                  })
                                                }
                                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 transition-colors cursor-pointer"
                                              >
                                                <XCircle size={15} />
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                              {renderPagination(safeDisputePage, totalDisputePages, filteredDisputes.length, setDisputeListPage)}
                            </div>
                          )}

                          {/* Modal Chi tiết Khiếu nại Ca dạy */}
                          {selectedDisputeDetail && (() => {
                            const dis = selectedDisputeDetail;
                            const cls = dis.class || dis.session?.class;
                            const parentPhone = cls?.parent?.user?.phone || dis.parent?.user?.phone;
                            const tutorPhone = cls?.tutor?.user?.phone;
                            const fee = Number(cls?.tutorWageRate || cls?.hourlyRate || 0);
                            return (
                              <div
                                className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
                                onClick={() => setSelectedDisputeDetail(null)}
                              >
                                <div
                                  className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 text-left"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0">
                                    <div>
                                      <h4 className="text-base font-extrabold text-slate-900">
                                        Chi Tiết Khiếu Nại Ca Dạy
                                      </h4>
                                      <p className="text-xs text-slate-500 mt-0.5">
                                        <strong>{cls?.tutorRequest?.subject || 'Lớp học'}</strong>
                                        {cls?.tutorRequest?.grade || cls?.student?.grade
                                          ? ` (${cls?.tutorRequest?.grade || cls?.student?.grade})`
                                          : ''}{' '}
                                        • Ca học: <strong>{dis.scheduledTime ? formatDateTime(dis.scheduledTime) : '—'}</strong>
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setSelectedDisputeDetail(null)}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                                    >
                                      <X size={18} />
                                    </button>
                                  </div>

                                  <div className="p-6 overflow-y-auto space-y-4 text-xs">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                                      <div>
                                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Học sinh</span>
                                        <strong className="text-slate-800">{cls?.student?.fullName || '—'}</strong>
                                        {fee > 0 && (
                                          <div className="text-[11px] font-mono font-bold text-emerald-600 mt-0.5">
                                            {fee.toLocaleString('vi-VN')} đ/buổi
                                          </div>
                                        )}
                                      </div>
                                      <div>
                                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Phụ huynh</span>
                                        <strong className="text-slate-800">{cls?.parent?.fullName || dis.parent?.fullName || '—'}</strong>
                                        {parentPhone && (
                                          <a href={`tel:${parentPhone}`} className="block text-[11px] font-mono font-semibold text-indigo-600 hover:underline mt-0.5">
                                            {parentPhone}
                                          </a>
                                        )}
                                      </div>
                                      <div>
                                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Gia sư</span>
                                        <strong className="text-indigo-700">{cls?.tutor?.fullName || '—'}</strong>
                                        {tutorPhone && (
                                          <a href={`tel:${tutorPhone}`} className="block text-[11px] font-mono font-semibold text-indigo-600 hover:underline mt-0.5">
                                            {tutorPhone}
                                          </a>
                                        )}
                                      </div>
                                    </div>

                                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                                      <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                                        Lý do khiếu nại từ Phụ huynh
                                      </div>
                                      <p className="text-rose-900 leading-relaxed whitespace-pre-line">
                                        {dis.reason || dis.disputeReason || '—'}
                                      </p>
                                    </div>

                                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                        Nhật ký điểm danh của Gia sư
                                      </div>
                                      <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                                        {dis.tutorNotes || 'Gia sư không để lại ghi chú bài dạy.'}
                                      </p>
                                      {(dis.actualStart || dis.actualEnd) && (
                                        <div className="text-[11px] text-slate-400 pt-1">
                                          Ghi nhận điểm danh: {dis.actualStart ? formatDateTime(dis.actualStart) : '—'}
                                          {dis.actualEnd ? ` → ${formatDateTime(dis.actualEnd)}` : ''}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap justify-end gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => setSelectedDisputeDetail(null)}
                                      className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer"
                                    >
                                      Đóng
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedDisputeDetail(null);
                                        setDisputeResolveModal({
                                          isOpen: true,
                                          dispute: dis,
                                          outcome: 'RESOLVED_CANCEL',
                                          note: '',
                                          submitting: false,
                                        });
                                      }}
                                      className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                                    >
                                      Hủy Ca Dạy (Không tính buổi)
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedDisputeDetail(null);
                                        setDisputeResolveModal({
                                          isOpen: true,
                                          dispute: dis,
                                          outcome: 'RESOLVED_CONFIRM',
                                          note: '',
                                          submitting: false,
                                        });
                                      }}
                                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                                    >
                                      Công Nhận Buổi Học Hợp Lệ
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}

                          {/* Modal Xác nhận Phân xử Khiếu nại Ca dạy */}
                          {disputeResolveModal.isOpen && disputeResolveModal.dispute && (() => {
                            const dis = disputeResolveModal.dispute;
                            const cls = dis.class || dis.session?.class;
                            const isConfirm = disputeResolveModal.outcome === 'RESOLVED_CONFIRM';
                            return (
                              <div
                                className="fixed inset-0 z-[60] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
                                onClick={() => !disputeResolveModal.submitting && setDisputeResolveModal((p) => ({ ...p, isOpen: false }))}
                              >
                                <div
                                  className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden text-left"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2">
                                    <h4 className="text-base font-extrabold text-slate-900">
                                      {isConfirm ? 'Công Nhận Buổi Học Hợp Lệ' : 'Hủy Ca Dạy (Không Tính Buổi)'}
                                    </h4>
                                    <button
                                      type="button"
                                      disabled={disputeResolveModal.submitting}
                                      onClick={() => setDisputeResolveModal((p) => ({ ...p, isOpen: false }))}
                                      className="text-slate-400 hover:text-slate-600 cursor-pointer"
                                    >
                                      <X size={18} />
                                    </button>
                                  </div>

                                  <form
                                    onSubmit={(e) => {
                                      e.preventDefault();
                                      setDisputeResolveModal((p) => ({ ...p, submitting: true }));
                                      handleResolveSessionDispute(dis.id, disputeResolveModal.outcome, disputeResolveModal.note);
                                    }}
                                    className="p-6 space-y-4 text-xs"
                                  >
                                    <div
                                      className={`p-3 rounded-xl border leading-relaxed ${
                                        isConfirm
                                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                          : 'bg-rose-50 border-rose-200 text-rose-900'
                                      }`}
                                    >
                                      {isConfirm
                                        ? `Buổi học môn ${cls?.tutorRequest?.subject || ''} (HS: ${cls?.student?.fullName || '—'}) sẽ được xác nhận hợp lệ và tính vào bảng đối soát học phí tháng.`
                                        : `Buổi học môn ${cls?.tutorRequest?.subject || ''} (HS: ${cls?.student?.fullName || '—'}) sẽ bị hủy (không tính học phí cho phụ huynh) và trừ -10 điểm tín nhiệm của gia sư.`}
                                    </div>

                                    <div>
                                      <label className="block font-bold text-slate-700 mb-1.5">
                                        Ghi chú kết luận phân xử của Admin
                                      </label>
                                      <textarea
                                        rows={3}
                                        value={disputeResolveModal.note}
                                        onChange={(e) =>
                                          setDisputeResolveModal((p) => ({ ...p, note: e.target.value }))
                                        }
                                        placeholder={
                                          isConfirm
                                            ? 'VD: Đã đối chiếu với gia sư và phụ huynh, gia sư dạy bù đủ 25 phút cuối giờ...'
                                            : 'VD: Đã xác minh gia sư đến muộn và dạy thiếu thời lượng, không tính buổi này...'
                                        }
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                                      />
                                    </div>

                                    <div className="flex justify-end gap-2 pt-1">
                                      <button
                                        type="button"
                                        disabled={disputeResolveModal.submitting}
                                        onClick={() => setDisputeResolveModal((p) => ({ ...p, isOpen: false }))}
                                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                                      >
                                        Hủy
                                      </button>
                                      <button
                                        type="submit"
                                        disabled={disputeResolveModal.submitting}
                                        className={`px-4 py-2 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50 ${
                                          isConfirm ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                                        }`}
                                      >
                                        {disputeResolveModal.submitting
                                          ? 'Đang xử lý...'
                                          : isConfirm
                                            ? 'Xác nhận hợp lệ'
                                            : 'Xác nhận hủy ca'}
                                      </button>
                                    </div>
                                  </form>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* 📈 TAB 6: TÀI CHÍNH & KÝ QUỸ (2 TRANG CON: BÁO CÁO & PHIẾU HOÀN CỌC) */}
                {activeTab === 'reports' && (
                  financeSubTab === 'refund-slips' ? (() => {
                    const REASON_META: Record<string, { label: string; badge: string }> = {
                      TRIAL_FAIL_NO_FAULT: {
                        label: 'Dạy thử không đạt',
                        badge: 'bg-violet-50 text-violet-700 border-violet-200',
                      },
                      REDUCE_SESSIONS: {
                        label: 'Giảm số buổi',
                        badge: 'bg-sky-50 text-sky-700 border-sky-200',
                      },
                      PARENT_CANCELLED_AFTER_DEPOSIT: {
                        label: 'PH hủy yêu cầu',
                        badge: 'bg-orange-50 text-orange-700 border-orange-200',
                      },
                      EARLY_CLASS_END_NO_FAULT: {
                        label: 'Hủy / Đổi GS sớm',
                        badge: 'bg-rose-50 text-rose-700 border-rose-200',
                      },
                      ADMIN_REMATCH_AFTER_DEPOSIT: {
                        label: 'Ghép lại gia sư',
                        badge: 'bg-amber-50 text-amber-800 border-amber-200',
                      },
                      ADMIN_REJECTED_REQUEST: {
                        label: 'Admin từ chối YC',
                        badge: 'bg-slate-100 text-slate-700 border-slate-200',
                      },
                    };
                    const getReasonMeta = (type?: string) =>
                      REASON_META[String(type || '')] || {
                        label: 'Hoàn cọc khác',
                        badge: 'bg-slate-100 text-slate-600 border-slate-200',
                      };
                    const getSlipBank = (slip: any) => {
                      const defAcc = slip?.tutor?.tutorBankAccounts?.[0];
                      const bankName = defAcc?.bankName || slip?.bankName || '';
                      const accountNumber = defAcc?.accountNumber || slip?.accountNumber || '';
                      const accountHolder = defAcc?.accountHolder || slip?.accountHolder || '';
                      return { bankName, accountNumber, accountHolder };
                    };
                    const getSlipClassInfo = (slip: any) => {
                      const subject = slip?.tutorRequest?.subject || slip?.class?.tutorRequest?.subject || '';
                      const grade = slip?.tutorRequest?.grade || slip?.class?.tutorRequest?.grade || slip?.class?.student?.grade || '';
                      const student = slip?.tutorRequest?.student?.fullName || slip?.class?.student?.fullName || '';
                      return { subject, grade, student };
                    };

                    const filteredSlips = refundSlips.filter((slip) => {
                      const matchStatus = slipStatusFilter === 'ALL' || slip.status === slipStatusFilter;
                      const matchReason = slipReasonFilter === 'ALL' || slip.reasonType === slipReasonFilter;
                      const q = (slipSearch || searchQuery).trim().toLowerCase();
                      const bank = getSlipBank(slip);
                      const clsInfo = getSlipClassInfo(slip);
                      const matchSearch =
                        !q ||
                        String(slip.id || '').toLowerCase().includes(q) ||
                        (slip.tutor?.fullName || '').toLowerCase().includes(q) ||
                        (slip.tutor?.user?.phone || '').toLowerCase().includes(q) ||
                        (slip.reasonNote || '').toLowerCase().includes(q) ||
                        (slip.transferTxCode || '').toLowerCase().includes(q) ||
                        bank.bankName.toLowerCase().includes(q) ||
                        bank.accountNumber.toLowerCase().includes(q) ||
                        clsInfo.subject.toLowerCase().includes(q) ||
                        clsInfo.student.toLowerCase().includes(q);
                      return matchStatus && matchReason && matchSearch;
                    });
                    const totalSlipPages = Math.max(1, Math.ceil(filteredSlips.length / pageSize));
                    const safeSlipPage = Math.min(slipPage, totalSlipPages);
                    const pagedSlips = filteredSlips.slice((safeSlipPage - 1) * pageSize, safeSlipPage * pageSize);
                    const hasSlipFilter = slipStatusFilter !== 'ALL' || slipReasonFilter !== 'ALL' || slipSearch.trim() !== '';

                    return (
                      <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
                          <div>
                            <h3 className="text-lg font-bold text-slate-800">Phiếu Hoàn Cọc</h3>
                            <p className="text-xs text-slate-400 mt-0.5">
                              Theo dõi phân loại phiếu hoàn cọc, xác nhận chuyển khoản cho gia sư và đối soát khiếu nại
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => fetchRefundSlips()}
                            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                          >
                            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
                          </button>
                        </div>

                        {/* Thanh tìm kiếm & bộ lọc sát bên trái */}
                        <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
                          <div className="relative flex-1 min-w-[220px] sm:max-w-xs">
                            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              value={slipSearch}
                              onChange={(e) => {
                                setSlipSearch(e.target.value);
                                setSlipPage(1);
                              }}
                              placeholder="Tìm mã phiếu, gia sư, SĐT, môn học, STK..."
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
                            <option value="DISPUTED">Đang khiếu nại</option>
                            <option value="TRANSFERRED">Chờ GS xác nhận</option>
                            <option value="COMPLETED">Đã hoàn tất</option>
                          </select>
                          <select
                            value={slipReasonFilter}
                            onChange={(e) => {
                              setSlipReasonFilter(e.target.value);
                              setSlipPage(1);
                            }}
                            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-700"
                          >
                            <option value="ALL">Tất cả lý do hoàn</option>
                            <option value="TRIAL_FAIL_NO_FAULT">Dạy thử không đạt</option>
                            <option value="REDUCE_SESSIONS">Giảm số buổi</option>
                            <option value="PARENT_CANCELLED_AFTER_DEPOSIT">PH hủy yêu cầu</option>
                            <option value="EARLY_CLASS_END_NO_FAULT">Hủy / Đổi GS sớm</option>
                            <option value="ADMIN_REMATCH_AFTER_DEPOSIT">Ghép lại gia sư</option>
                            <option value="ADMIN_REJECTED_REQUEST">Admin từ chối YC</option>
                          </select>
                          {hasSlipFilter && (
                            <button
                              type="button"
                              onClick={() => {
                                setSlipSearch('');
                                setSlipStatusFilter('ALL');
                                setSlipReasonFilter('ALL');
                                setSlipPage(1);
                              }}
                              className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw size={12} /> Xóa lọc
                            </button>
                          )}
                        </div>

                        {filteredSlips.length === 0 ? (
                          <div className="py-14 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                            {refundSlips.length === 0
                              ? 'Chưa có phiếu hoàn cọc nào phát sinh.'
                              : 'Không tìm thấy phiếu hoàn cọc nào khớp bộ lọc hiện tại.'}
                          </div>
                        ) : (
                          <div className="overflow-x-auto rounded-xl border border-slate-200">
                            <table className="w-full text-left text-xs min-w-[960px]">
                              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                <tr>
                                  <th className="px-4 py-3.5">Mã Phiếu / Ngày</th>
                                  <th className="px-4 py-3.5">Gia Sư Nhận Hoàn</th>
                                  <th className="px-4 py-3.5">Lý Do &amp; Lớp Liên Quan</th>
                                  <th className="px-4 py-3.5">Tài Khoản Ngân Hàng</th>
                                  <th className="px-4 py-3.5 text-right">Số Tiền Hoàn</th>
                                  <th className="px-4 py-3.5">Trạng Thái</th>
                                  <th className="px-4 py-3.5 text-right">Thao Tác</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {pagedSlips.map((slip) => {
                                  const reasonMeta = getReasonMeta(slip.reasonType);
                                  const bank = getSlipBank(slip);
                                  const clsInfo = getSlipClassInfo(slip);
                                  const isUrgent = slip.status === 'PENDING_TRANSFER' || slip.status === 'DISPUTED';
                                  return (
                                    <tr
                                      key={slip.id}
                                      className={`transition-colors ${
                                        slip.status === 'DISPUTED'
                                          ? 'bg-rose-50/35 hover:bg-rose-50/60'
                                          : slip.status === 'PENDING_TRANSFER'
                                            ? 'bg-amber-50/25 hover:bg-amber-50/50'
                                            : 'hover:bg-slate-50/70'
                                      }`}
                                    >
                                      <td className="px-4 py-3.5 whitespace-nowrap align-top">
                                        <div className="font-mono font-bold text-indigo-600">
                                          #{String(slip.id || '').substring(0, 8).toUpperCase()}
                                        </div>
                                        <div className="text-[11px] text-slate-400 mt-0.5">
                                          {slip.createdAt ? formatDate(slip.createdAt) : '—'}
                                        </div>
                                      </td>

                                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                                        <div className="font-bold text-slate-800">{slip.tutor?.fullName || 'Gia sư'}</div>
                                        <div className="text-[11px] text-slate-500 mt-0.5">
                                          {slip.tutor?.user?.phone || 'Chưa có SĐT'}
                                        </div>
                                      </td>

                                      <td className="px-4 py-3.5 align-top max-w-[280px]">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${reasonMeta.badge}`}>
                                            {reasonMeta.label}
                                          </span>
                                          {(clsInfo.subject || clsInfo.student) && (
                                            <span className="text-[11px] font-semibold text-slate-700">
                                              {clsInfo.subject}
                                              {clsInfo.grade ? ` (${clsInfo.grade})` : ''}
                                              {clsInfo.student ? ` • HS ${clsInfo.student}` : ''}
                                            </span>
                                          )}
                                        </div>
                                        <div className="text-[11px] text-slate-500 mt-1 line-clamp-1" title={slip.reasonNote || ''}>
                                          {slip.reasonNote || '—'}
                                        </div>
                                      </td>

                                      <td className="px-4 py-3.5 align-top">
                                        {bank.bankName && bank.accountNumber ? (
                                          <div>
                                            <div className="font-bold text-slate-800">{bank.bankName}</div>
                                            <div className="font-mono text-indigo-600 font-semibold">{bank.accountNumber}</div>
                                            {bank.accountHolder && (
                                              <div className="text-[10px] text-slate-400 uppercase">{bank.accountHolder}</div>
                                            )}
                                          </div>
                                        ) : (
                                          <span className="text-slate-400 italic">Gia sư chưa cập nhật STK</span>
                                        )}
                                      </td>

                                      <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                                        <div className="font-mono font-extrabold text-emerald-700 text-sm">
                                          {Number(slip.amount || 0).toLocaleString('vi-VN')} đ
                                        </div>
                                        {slip.transferredAt && (
                                          <div className="text-[10px] text-slate-400 mt-0.5">
                                            Chuyển: {formatDate(slip.transferredAt)}
                                          </div>
                                        )}
                                      </td>

                                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                                        <span
                                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                                            slip.status === 'PENDING_TRANSFER'
                                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                                              : slip.status === 'TRANSFERRED'
                                                ? 'bg-sky-50 text-sky-800 border-sky-200'
                                                : slip.status === 'COMPLETED'
                                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                  : 'bg-rose-50 text-rose-800 border-rose-200'
                                          }`}
                                        >
                                          <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                              slip.status === 'PENDING_TRANSFER'
                                                ? 'bg-amber-500'
                                                : slip.status === 'TRANSFERRED'
                                                  ? 'bg-sky-500'
                                                  : slip.status === 'COMPLETED'
                                                    ? 'bg-emerald-500'
                                                    : 'bg-rose-500'
                                            }`}
                                          />
                                          {slip.status === 'PENDING_TRANSFER'
                                            ? 'Chờ chuyển khoản'
                                            : slip.status === 'TRANSFERRED'
                                              ? 'Chờ GS xác nhận'
                                              : slip.status === 'COMPLETED'
                                                ? 'Đã hoàn tất'
                                                : 'Đang khiếu nại'}
                                        </span>
                                        {isUrgent && slip.status === 'DISPUTED' && slip.disputeNote && (
                                          <div className="text-[10px] text-rose-600 mt-1 max-w-[160px] truncate" title={slip.disputeNote}>
                                            {slip.disputeNote}
                                          </div>
                                        )}
                                      </td>

                                      <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                                        <div className="inline-flex items-center justify-end gap-1">
                                          <button
                                            type="button"
                                            title="Xem chi tiết phiếu hoàn cọc"
                                            onClick={() => setSlipDetailModal({ isOpen: true, slip })}
                                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                                          >
                                            <Eye size={15} />
                                          </button>
                                          {slip.status === 'PENDING_TRANSFER' && (
                                            <button
                                              type="button"
                                              title="Xác nhận chuyển khoản hoàn cọc"
                                              onClick={() => setTransferModal({ isOpen: true, slip, transferRefCode: '', receiptUrl: '' })}
                                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-200 transition-colors cursor-pointer"
                                            >
                                              <DollarSign size={15} />
                                            </button>
                                          )}
                                          {slip.status === 'DISPUTED' && (
                                            <button
                                              type="button"
                                              title="Xử lý khiếu nại hoàn cọc"
                                              onClick={() => setDisputeModal({ isOpen: true, slip, resolutionNote: '', action: 'RESOLVED_SUCCESS' })}
                                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 transition-colors cursor-pointer"
                                            >
                                              <ShieldAlert size={15} />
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
                        {renderPagination(safeSlipPage, totalSlipPages, filteredSlips.length, setSlipPage)}
                      </div>
                    );
                  })() : (() => {
                    const totalCollected = Number(escrowStats?.totalDepositCollected ?? escrowStats?.totalHeldDeposit ?? 0);
                    const totalRevenue = Number(
                      escrowStats?.totalCenterRevenue ??
                        escrowStats?.netEscrowRevenue ??
                        escrowStats?.totalForfeitedDeposit ??
                        0,
                    );
                    const totalRefunded = Number(escrowStats?.totalDepositRefunded ?? escrowStats?.totalRefundedDeposit ?? 0);
                    const totalHolding = Math.max(0, totalCollected - totalRevenue - totalRefunded);
                    const pendingRefundAmt = refundSlips
                      .filter((s) => s.status === 'PENDING_TRANSFER' || s.status === 'TRANSFERRED' || s.status === 'DISPUTED')
                      .reduce((sum, s) => sum + Number(s.amount || 0), 0);

                    const baseTotal = Math.max(totalRevenue + totalRefunded + totalHolding, 1);
                    const revPct = Math.round((totalRevenue / baseTotal) * 100);
                    const refPct = Math.round((totalRefunded / baseTotal) * 100);
                    const holdPct = Math.max(0, 100 - revPct - refPct);

                    const TXN_META: Record<string, { label: string; cls: string; sign: '+' | '-' | '' }> = {
                      DEPOSIT_HELD: { label: 'Nộp cọc nhận lớp', cls: 'bg-amber-50 text-amber-800 border-amber-200', sign: '+' },
                      FEE_CONFIRMED: { label: 'Chốt phí kết nối', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200', sign: '+' },
                      FORFEITED: { label: 'Giữ cọc (Lỗi GS)', cls: 'bg-purple-50 text-purple-700 border-purple-200', sign: '+' },
                      DEPOSIT_REFUNDED: { label: 'Hoàn cọc gia sư', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', sign: '-' },
                      REFUND: { label: 'Hoàn tiền', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', sign: '-' },
                      TUTOR_SALARY: { label: 'Học phí / Thù lao', cls: 'bg-sky-50 text-sky-700 border-sky-200', sign: '' },
                      SALARY_WITHDRAWAL: { label: 'Rút tiền', cls: 'bg-slate-100 text-slate-600 border-slate-200', sign: '-' },
                    };

                    const q = txnSearch.trim().toLowerCase();
                    const filteredTxns = adminTransactions.filter((t) => {
                      if (txnTypeFilter !== 'ALL' && t.type !== txnTypeFilter) return false;
                      if (txnMonthFilter && t.createdAt) {
                        const d = new Date(t.createdAt);
                        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                        if (ym !== txnMonthFilter) return false;
                      }
                      if (!q) return true;
                      return (
                        String(t.id || '').toLowerCase().includes(q) ||
                        (t.reference || '').toLowerCase().includes(q) ||
                        (t.tutor?.fullName || '').toLowerCase().includes(q) ||
                        (t.tutor?.user?.phone || '').toLowerCase().includes(q) ||
                        (t.class?.tutorRequest?.subject || '').toLowerCase().includes(q) ||
                        (t.class?.student?.fullName || '').toLowerCase().includes(q)
                      );
                    });

                    const totalTxnPages = Math.max(1, Math.ceil(filteredTxns.length / pageSize));
                    const safeTxnPage = Math.min(txnPage, totalTxnPages);
                    const pagedTxns = filteredTxns.slice((safeTxnPage - 1) * pageSize, safeTxnPage * pageSize);
                    const hasTxnFilter = txnSearch.trim() !== '' || txnTypeFilter !== 'ALL' || txnMonthFilter !== '';

                    return (
                  <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-6 text-left">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">Báo Cáo Tài Chính &amp; Ký Quỹ</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Tổng hợp dòng tiền cọc ký quỹ, doanh thu phí kết nối và sổ chi tiết giao dịch (học phí tháng phụ huynh trả trực tiếp cho gia sư)
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
                        <button
                          type="button"
                          onClick={handleOpenBankConfigModal}
                          className="px-3.5 py-2 bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Building2 size={14} /> Tài khoản nhận cọc
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            fetchStats();
                            fetchRefundSlips();
                          }}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới
                        </button>
                        <button
                          type="button"
                          onClick={handleExportCSV}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-2 transition-colors"
                        >
                          <Download size={14} /> Xuất Excel (.CSV)
                        </button>
                      </div>
                    </div>

                    {/* 4 thẻ KPI tài chính cân đối */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                      <div className="p-4 bg-amber-50/60 border border-amber-200/90 rounded-2xl space-y-1">
                        <span className="text-[11px] font-bold text-amber-800 uppercase block">Tổng cọc đã thu</span>
                        <div className="text-2xl font-black text-amber-600 font-mono">
                          {totalCollected.toLocaleString('vi-VN')} đ
                        </div>
                        <p className="text-[11px] text-slate-500">Tổng cọc gia sư đã nộp nhận lớp</p>
                      </div>

                      <div className="p-4 bg-indigo-50/60 border border-indigo-200/90 rounded-2xl space-y-1">
                        <span className="text-[11px] font-bold text-indigo-800 uppercase block">Doanh thu trung tâm</span>
                        <div className="text-2xl font-black text-indigo-600 font-mono">
                          {totalRevenue.toLocaleString('vi-VN')} đ
                        </div>
                        <p className="text-[11px] text-slate-500">Phí kết nối chốt lớp &amp; cọc giữ lại</p>
                      </div>

                      <div className="p-4 bg-emerald-50/60 border border-emerald-200/90 rounded-2xl space-y-1">
                        <span className="text-[11px] font-bold text-emerald-800 uppercase block">Đã hoàn gia sư</span>
                        <div className="text-2xl font-black text-emerald-600 font-mono">
                          {totalRefunded.toLocaleString('vi-VN')} đ
                        </div>
                        <p className="text-[11px] text-slate-500">Hoàn 100% hoặc hoàn theo tỷ lệ</p>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                        <span className="text-[11px] font-bold text-slate-600 uppercase block">Đang tạm giữ</span>
                        <div className="text-2xl font-black text-slate-800 font-mono">
                          {totalHolding.toLocaleString('vi-VN')} đ
                        </div>
                        {pendingRefundAmt > 0 ? (
                          <button
                            type="button"
                            onClick={() => setFinanceSubTab('refund-slips')}
                            className="text-[11px] font-bold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            Phiếu hoàn chờ xử lý: {pendingRefundAmt.toLocaleString('vi-VN')} đ &rarr;
                          </button>
                        ) : (
                          <p className="text-[11px] text-slate-500">Chờ kết thúc dạy thử / đối soát</p>
                        )}
                      </div>
                    </div>

                    {/* 1 thanh tỷ trọng dòng tiền duy nhất (gọn, không lặp) */}
                    <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-700">Cơ cấu phân bổ quỹ cọc ký quỹ</span>
                        <span className="text-[11px] text-slate-400">
                          Tổng cọc = Doanh thu + Đã hoàn + Đang tạm giữ
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-200/80 overflow-hidden flex">
                        {totalRevenue > 0 && (
                          <div
                            className="h-full bg-indigo-600 transition-all duration-500"
                            style={{ width: `${revPct}%` }}
                            title={`Doanh thu: ${totalRevenue.toLocaleString('vi-VN')} đ (${revPct}%)`}
                          />
                        )}
                        {totalRefunded > 0 && (
                          <div
                            className="h-full bg-emerald-500 transition-all duration-500"
                            style={{ width: `${refPct}%` }}
                            title={`Đã hoàn: ${totalRefunded.toLocaleString('vi-VN')} đ (${refPct}%)`}
                          />
                        )}
                        {totalHolding > 0 && (
                          <div
                            className="h-full bg-amber-400 transition-all duration-500"
                            style={{ width: `${holdPct}%` }}
                            title={`Đang tạm giữ: ${totalHolding.toLocaleString('vi-VN')} đ (${holdPct}%)`}
                          />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-[11px] text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                          Doanh thu: <strong className="text-slate-800">{revPct}%</strong> ({totalRevenue.toLocaleString('vi-VN')} đ)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                          Đã hoàn gia sư: <strong className="text-slate-800">{refPct}%</strong> ({totalRefunded.toLocaleString('vi-VN')} đ)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                          Đang tạm giữ: <strong className="text-slate-800">{holdPct}%</strong> ({totalHolding.toLocaleString('vi-VN')} đ)
                        </span>
                      </div>
                    </div>

                    {/* Sổ Chi Tiết Giao Dịch Ký Quỹ */}
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">Sổ Chi Tiết Giao Dịch Ký Quỹ</h4>
                        <p className="text-[11px] text-slate-400">
                          Lịch sử từng khoản nộp cọc, chốt phí kết nối và hoàn cọc trên hệ thống
                        </p>
                      </div>

                      {/* Thanh lọc sát trái */}
                      <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-200/80 print:hidden">
                        <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            value={txnSearch}
                            onChange={(e) => {
                              setTxnSearch(e.target.value);
                              setTxnPage(1);
                            }}
                            placeholder="Tìm gia sư, SĐT, môn học, nội dung..."
                            className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                          />
                        </div>

                        <select
                          aria-label="Lọc theo loại giao dịch"
                          value={txnTypeFilter}
                          onChange={(e) => {
                            setTxnTypeFilter(e.target.value);
                            setTxnPage(1);
                          }}
                          className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <option value="ALL">Tất cả loại giao dịch</option>
                          <option value="DEPOSIT_HELD">Nộp cọc nhận lớp</option>
                          <option value="FEE_CONFIRMED">Chốt phí kết nối</option>
                          <option value="DEPOSIT_REFUNDED">Hoàn cọc gia sư</option>
                          <option value="FORFEITED">Giữ cọc (Lỗi GS)</option>
                        </select>

                        {txnMonthFilter ? (
                          <div className="inline-flex items-center gap-1.5">
                            <MonthInput
                              value={txnMonthFilter}
                              onChange={(ym) => {
                                setTxnMonthFilter(ym);
                                setTxnPage(1);
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setTxnMonthFilter('');
                                setTxnPage(1);
                              }}
                              title="Xem tất cả các tháng"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const now = new Date();
                              setTxnMonthFilter(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
                              setTxnPage(1);
                            }}
                            className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Calendar size={12} /> Lọc theo tháng
                          </button>
                        )}

                        {hasTxnFilter && (
                          <button
                            type="button"
                            onClick={() => {
                              setTxnSearch('');
                              setTxnTypeFilter('ALL');
                              setTxnMonthFilter('');
                              setTxnPage(1);
                            }}
                            className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw size={12} /> Xóa lọc
                          </button>
                        )}
                      </div>

                      {pagedTxns.length === 0 ? (
                        <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                          {adminTransactions.length === 0
                            ? 'Chưa phát sinh giao dịch ký quỹ nào.'
                            : 'Không tìm thấy giao dịch nào khớp bộ lọc hiện tại.'}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                            <table className="w-full text-left text-xs min-w-[880px] border-collapse">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                  <th className="px-3.5 py-3 whitespace-nowrap">Thời gian</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Loại giao dịch</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Gia sư</th>
                                  <th className="px-3 py-3 whitespace-nowrap">Lớp / Môn học</th>
                                  <th className="px-3 py-3 min-w-[200px]">Diễn giải</th>
                                  <th className="px-3.5 py-3 text-right whitespace-nowrap">Số tiền</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {pagedTxns.map((txn) => {
                                  const meta = TXN_META[txn.type] || {
                                    label: txn.type,
                                    cls: 'bg-slate-100 text-slate-600 border-slate-200',
                                    sign: '' as const,
                                  };
                                  const isOut = meta.sign === '-';
                                  const subject = txn.class?.tutorRequest?.subject;
                                  const grade = txn.class?.tutorRequest?.grade;
                                  return (
                                    <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                                      <td className="px-3.5 py-3 whitespace-nowrap text-slate-600 font-medium">
                                        {txn.createdAt ? formatDateTime(txn.createdAt) : '—'}
                                      </td>
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.cls}`}>
                                          {meta.label}
                                        </span>
                                      </td>
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        <div className="font-semibold text-slate-800 max-w-[150px] truncate">
                                          {txn.tutor?.fullName || '—'}
                                        </div>
                                        {txn.tutor?.user?.phone && (
                                          <div className="text-[11px] font-mono text-slate-400">
                                            {txn.tutor.user.phone}
                                          </div>
                                        )}
                                      </td>
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        {subject ? (
                                          <>
                                            <div className="font-semibold text-slate-800">
                                              {subject}
                                              {grade ? <span className="font-normal text-slate-400"> ({grade})</span> : null}
                                            </div>
                                            {txn.class?.student?.fullName && (
                                              <div className="text-[11px] text-slate-400">
                                                HS: {txn.class.student.fullName}
                                              </div>
                                            )}
                                          </>
                                        ) : (
                                          <span className="text-slate-400">—</span>
                                        )}
                                      </td>
                                      <td className="px-3 py-3 max-w-[260px]">
                                        <p className="text-slate-600 line-clamp-2" title={txn.reference || ''}>
                                          {txn.reference || '—'}
                                        </p>
                                      </td>
                                      <td
                                        className={`px-3.5 py-3 text-right font-mono font-bold whitespace-nowrap ${
                                          isOut ? 'text-emerald-600' : 'text-slate-800'
                                        }`}
                                      >
                                        {meta.sign}
                                        {Number(txn.amount || 0).toLocaleString('vi-VN')} đ
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                          {renderPagination(safeTxnPage, totalTxnPages, filteredTxns.length, setTxnPage)}
                        </div>
                      )}
                    </div>
                  </div>
                    );
                  })()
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
                  setReviewTutorModal({ isOpen: true, tutor: t, status: 'APPROVED', reason: '', sections: [] });
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
              >
                ✓ Phê Duyệt Hồ Sơ
              </button>
              <button
                onClick={() => {
                  const t = tutorDetailModal.tutor;
                  setTutorDetailModal({ isOpen: false, tutor: null });
                  setReviewTutorModal({ isOpen: true, tutor: t, status: 'NEED_UPDATE', reason: '', sections: [] });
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
                <h4 className="text-base font-bold text-slate-800">Chọn Gia Sư Từ Danh Sách Đã Ứng Tuyển</h4>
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
                <p className="text-xs">Đang chấm điểm xếp hạng các gia sư đã ứng tuyển...</p>
              </div>
            ) : suggestModal.candidates.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <AlertCircle size={28} className="mx-auto text-amber-500" />
                <p className="text-xs font-semibold text-slate-600">Chưa có gia sư nào ứng tuyển vào lớp này</p>
                <p className="text-[11px] text-slate-400">
                  Hãy đảm bảo yêu cầu đã được <strong>Duyệt đăng</strong> lên Bảng tin để gia sư xem và tự ứng tuyển.
                </p>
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

                {/* 6. Ảnh biên lai chuyển khoản */}
                {(receiptSrc || slip.transferredAt) && (
                  <div className="rounded-xl border border-indigo-200/80 overflow-hidden">
                    <div className="px-4 py-2.5 bg-indigo-50/60 border-b border-indigo-200/70 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-800">Biên lai chuyển khoản</span>
                      {slip.transferredAt && (
                        <span className="text-[11px] font-semibold text-indigo-700">
                          Chuyển lúc {formatDateTime(slip.transferredAt)}
                        </span>
                      )}
                    </div>
                    <div className="p-4 bg-white">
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
                        <div className="text-slate-400 italic text-center py-3">Chưa đính kèm ảnh biên lai chuyển khoản.</div>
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
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-slate-200/80 text-amber-700 font-semibold">
                      Gia sư chưa cập nhật tài khoản ngân hàng nhận tiền.
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Ảnh Biên Lai Chuyển Khoản</label>
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold cursor-pointer">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && handleUploadReceiptFile(e.target.files[0])}
                        />
                        <Upload size={13} /> Tải ảnh biên lai (JPG/PNG/WEBP ≤ 5MB)
                      </label>
                      {transferModal.receiptUrl && (
                        <button
                          type="button"
                          onClick={() => setTransferModal((prev) => ({ ...prev, receiptUrl: '' }))}
                          className="px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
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
                    onClick={() => setTransferModal((prev) => ({ ...prev, isOpen: false }))}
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
                  onClick={() => setDisputeModal((prev) => ({ ...prev, isOpen: false, slip: null }))}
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
      {/* MODAL: XEM CHI TIẾT YÊU CẦU TÌM GIA SƯ */}
      {requestDetailModal.isOpen && requestDetailModal.request && (() => {
        const r = requestDetailModal.request;
        const apps = (r.classApplications || []).filter((a: any) => a.status !== 'REJECTED');
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-100 max-h-[90vh] flex flex-col overflow-hidden text-left">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-base font-bold text-slate-800">
                      Chi Tiết Yêu Cầu #{r.id.slice(0, 8)}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {r.status === 'NEW' ? 'Chờ duyệt đăng' :
                       r.status === 'PUBLISHED' ? 'Đã đăng bảng tin' :
                       r.status === 'CONSULTING' ? 'Đang ghép / Dạy thử' :
                       r.status === 'MATCHED' ? 'Đã thành lớp' :
                       r.status === 'CANCELLED' ? 'Đã hủy / Từ chối' : r.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tạo lúc {r.createdAt ? formatDate(r.createdAt) : '—'} • {r.learningMode === 'ONLINE' ? 'Học Online' : 'Học tại nhà'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRequestDetailModal({ isOpen: false, request: null })}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Thông tin lớp</div>
                    <div className="font-bold text-slate-800 text-sm">{r.subject} — {r.grade}</div>
                    <div className="text-slate-600">Số buổi: <strong>{r.sessionsPerWeek} buổi/tuần</strong></div>
                    <div className="text-slate-600">Học phí: <strong className="text-emerald-600 font-mono">{Number(r.budgetPerSession || 0).toLocaleString('vi-VN')} đ/buổi</strong></div>
                    <div className="text-slate-600">Tiền cọc giữ lớp: <strong className="text-amber-600 font-mono">{Number(r.depositAmount || calculateDepositAmount(r.budgetPerSession, r.sessionsPerWeek)).toLocaleString('vi-VN')} đ</strong></div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Phụ huynh & Học sinh</div>
                    <div className="text-slate-700">Học sinh: <strong>{r.student?.fullName || '—'}</strong> ({r.student?.grade || r.grade})</div>
                    <div className="text-slate-700">Phụ huynh: <strong>{r.parent?.fullName || '—'}</strong></div>
                    <div className="text-slate-700">SĐT: <strong className="font-mono">{r.parent?.user?.phone || r.parent?.phone || '—'}</strong></div>
                    <div className="text-slate-600">Yêu cầu GS: {r.tutorGenderPref === 'MALE' ? 'Nam' : r.tutorGenderPref === 'FEMALE' ? 'Nữ' : 'Không yêu cầu'} • {r.tutorTypePref === 'TEACHER' ? 'Giáo viên' : r.tutorTypePref === 'STUDENT' ? 'Sinh viên' : 'Mọi đối tượng'}</div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Lịch dự kiến & Địa chỉ</div>
                  <div className="text-slate-700"><strong>Lịch rảnh:</strong> {r.scheduleNotes || 'Thỏa thuận'}</div>
                  {r.address && <div className="text-slate-700"><strong>Địa chỉ:</strong> {r.address}</div>}
                  <div className="text-slate-700 whitespace-pre-line">
                    <strong>Ghi chú / Lịch sử:</strong> {r.requirements || 'Không có ghi chú thêm'}
                  </div>
                </div>

                {r.proposedTutor && (
                  <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200/80 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Gia sư đang ghép / dạy thử</div>
                    <div className="font-bold text-slate-800">{r.proposedTutor.fullName} ({r.proposedTutor.qualification || 'Đã duyệt'})</div>
                    <div className="text-slate-600">
                      Trạng thái cọc: <strong>{r.depositPaid ? 'Đã nộp cọc' : 'Chưa nộp cọc'}</strong> •
                      Dạy thử: <strong>{r.trialCompleted ? 'Đã hoàn thành' : 'Chưa hoàn thành'}</strong>
                    </div>
                    {r.trialDate && (
                      <div className="text-slate-600">
                        Lịch thử: <strong>{r.trialStartTime ? `${r.trialStartTime}${r.trialEndTime ? ` - ${r.trialEndTime}` : ''} • ` : ''}{formatDate(r.trialDate)}</strong>
                      </div>
                    )}
                    {r.tutorTrialNotes && <div className="text-slate-600 italic">NX gia sư: “{r.tutorTrialNotes}”</div>}
                    {r.clientTrialFeedback && <div className="text-slate-600 italic">NX phụ huynh: “{r.clientTrialFeedback}”</div>}
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Gia sư đã ứng tuyển ({apps.length})
                    </span>
                  </div>
                  {apps.length === 0 ? (
                    <div className="text-slate-400 italic">Chưa có gia sư nào ứng tuyển vào yêu cầu này.</div>
                  ) : (
                    <div className="space-y-2">
                      {apps.map((a: any) => (
                        <div key={a.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-800">{a.tutor?.fullName || 'Gia sư'}</div>
                            <div className="text-[11px] text-slate-500">{a.tutor?.qualification || 'Đã duyệt'} {a.coverLetter ? `• “${a.coverLetter}”` : ''}</div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                            {a.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRequestDetailModal({ isOpen: false, request: null })}
                  className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Đóng
                </button>
                {r.status === 'NEW' && !r.proposedTutorId && (
                  <button
                    type="button"
                    onClick={() => setRejectRequestModal({ isOpen: true, request: r, reason: '', loading: false })}
                    className="px-4 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <XCircle size={14} /> Từ chối
                  </button>
                )}
                {r.status === 'NEW' && !r.proposedTutorId && (
                  <button
                    type="button"
                    onClick={() => confirmPublishRequest(r)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 size={14} /> Duyệt đăng bảng tin
                  </button>
                )}
                {r.status !== 'MATCHED' && r.status !== 'CANCELLED' && apps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setRequestDetailModal({ isOpen: false, request: null });
                      handleOpenSuggestModal(r);
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Users size={14} /> Chọn ứng viên ({apps.length})
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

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
                            min={0}
                            step={1000}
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
