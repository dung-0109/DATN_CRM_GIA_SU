import { useState, useEffect } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { 
  TrendingUp, Users, BookOpen, Wallet, RefreshCw, 
  ShieldAlert, LogOut, Search, Bell, Menu, User, LayoutGrid, List,
  FileCheck, CheckCircle2, XCircle, AlertTriangle, ExternalLink, Lock, Unlock,
  DollarSign, ArrowDownRight, ShieldCheck, Check, Star, MessageSquareQuote, 
  Download, Eye, Clock, Sparkles, Plus, AlertCircle, X, ChevronRight, ChevronLeft, HelpCircle,
  Edit, Filter, ArrowRight, UserCheck, Calendar, MapPin, Award, Phone, Mail, GraduationCap,
  Building2, ClipboardList, Layers
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/ConfirmModal';
import { formatDate } from '../../utils/date';

export default function AdminCRM() {
  const location = useLocation();
  const navigate = useNavigate();
  const isDashboard =
    location.pathname === '/admin' ||
    location.pathname === '/admin/' ||
    location.pathname === '/admin-crm' ||
    location.pathname === '/admin-crm/';

  const { activeProfile, logout } = useAuth();

  // 1 Dashboard + 6 Core Use Case Subsystems
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'pending-tutors' | 'matching' | 'classes' | 'disputes' | 'reports'>('overview');
  
  // Sub-tabs for modules
  const [userSubTab, setUserSubTab] = useState<'all' | 'tutors' | 'parents' | 'staff'>('all');
  const [matchingSubTab, setMatchingSubTab] = useState<'requests' | 'refund-slips' | 'payouts'>('requests');
  const [disputeSubTab, setDisputeSubTab] = useState<'reviews' | 'disputes'>('reviews');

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
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination & Filtering States
  const [userPage, setUserPage] = useState(1);
  const [tutorPage, setTutorPage] = useState(1);
  const [parentPage, setParentPage] = useState(1);
  const [requestPage, setRequestPage] = useState(1);
  const [classPage, setClassPage] = useState(1);
  
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');
  const [kycStatusFilter, setKycStatusFilter] = useState<string>('PENDING_REVIEW');
  const [requestStatusFilter, setRequestStatusFilter] = useState('ALL');
  const [classStatusFilter, setClassStatusFilter] = useState('ALL');
  const [classViewMode, setClassViewMode] = useState<'kanban' | 'table'>('table');
  const ITEMS_PER_PAGE = 10;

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
    role: 'TUTOR' | 'PARENT' | 'ADMIN' | 'SALES' | 'ACADEMIC' | 'ACCOUNTANT';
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
    const q = searchQuery.toLowerCase();
    const matchSearch = (r.subject || '').toLowerCase().includes(q) || 
                        (r.parent?.fullName || '').toLowerCase().includes(q) ||
                        (r.student?.fullName || '').toLowerCase().includes(q) ||
                        (r.address || '').toLowerCase().includes(q);
    const matchStatus = requestStatusFilter === 'ALL' || r.status === requestStatusFilter;
    return matchSearch && matchStatus;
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
  const paginatedUsers = filteredUsers.slice((userPage - 1) * ITEMS_PER_PAGE, userPage * ITEMS_PER_PAGE);
  const paginatedTutors = filteredTutors.slice((tutorPage - 1) * ITEMS_PER_PAGE, tutorPage * ITEMS_PER_PAGE);
  const paginatedParents = filteredParents.slice((parentPage - 1) * ITEMS_PER_PAGE, parentPage * ITEMS_PER_PAGE);
  const paginatedRequests = filteredRequests.slice((requestPage - 1) * ITEMS_PER_PAGE, requestPage * ITEMS_PER_PAGE);
  const paginatedClasses = filteredClasses.slice((classPage - 1) * ITEMS_PER_PAGE, classPage * ITEMS_PER_PAGE);

  const totalUserPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const totalTutorPages = Math.ceil(filteredTutors.length / ITEMS_PER_PAGE);
  const totalParentPages = Math.ceil(filteredParents.length / ITEMS_PER_PAGE);
  const totalRequestPages = Math.ceil(filteredRequests.length / ITEMS_PER_PAGE);
  const totalClassPages = Math.ceil(filteredClasses.length / ITEMS_PER_PAGE);

  const handleTabClick = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setSearchQuery('');
    setUserPage(1);
    setTutorPage(1);
    setParentPage(1);
    setRequestPage(1);
    setClassPage(1);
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
      const [dispRes, revRes] = await Promise.all([
        api.get('/api/v1/sessions/disputes').catch(() => ({ data: [] })),
        api.get('/api/v1/crm/reviews').catch(() => ({ data: [] })),
      ]);
      setDisputesList(dispRes.data || []);
      setReviewsList(revRes.data || []);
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
    setIsAddingUser(true);
    try {
      await api.post('/api/v1/crm/users', {
        fullName: newUserForm.fullName.trim(),
        phone: newUserForm.phone.trim(),
        email: newUserForm.email?.trim() || undefined,
        password: newUserForm.password || '123456',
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

  // --- ACTIONS: REFUND SLIPS & PAYOUTS (UC-ADM-13) ---
  const handleConfirmTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferModal.slip || !transferModal.transferRefCode.trim()) {
      toast.error('Vui lòng nhập mã giao dịch ngân hàng!');
      return;
    }
    try {
      await api.post(`/api/v1/finance/refund-slips/${transferModal.slip.id}/admin-transfer`, {
        transferRefCode: transferModal.transferRefCode.trim(),
        receiptUrl: transferModal.receiptUrl.trim() || undefined,
      });
      toast.success('Đã xác nhận chuyển tiền! Phiếu chuyển sang chờ gia sư xác nhận.');
      setTransferModal({ isOpen: false, slip: null, transferRefCode: '', receiptUrl: '' });
      fetchRefundSlips();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật chuyển khoản thất bại');
    }
  };

  const handleResolveDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeModal.slip || !disputeModal.resolutionNote.trim()) {
      toast.error('Vui lòng nhập biên bản xử lý khiếu nại!');
      return;
    }
    try {
      await api.post(`/api/v1/finance/refund-slips/${disputeModal.slip.id}/admin-resolve`, {
        resolutionNote: disputeModal.resolutionNote.trim(),
        action: disputeModal.action,
      });
      toast.success('Đã giải quyết khiếu nại phiếu hoàn cọc!');
      setDisputeModal({ isOpen: false, slip: null, resolutionNote: '', action: 'RESOLVED_SUCCESS' });
      fetchRefundSlips();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xử lý khiếu nại thất bại');
    }
  };

  const handlePayout = async (tutorId: string) => {
    try {
      const res = await api.post(`/api/v1/crm/tutors/${tutorId}/payout`);
      toast.success(res.data.message || 'Đã duyệt quyết toán lương cho gia sư!');
      fetchTutors();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Quyết toán lương thất bại');
    }
  };

  // --- ACTIONS: CLASS DETAIL 360° (UC-ADM-14..15) ---
  const handleOpenClassDetail = async (classId: string) => {
    setClassDetailModal({ isOpen: true, classData: null, loading: true });
    try {
      const res = await api.get(`/api/v1/crm/classes/${classId}/full-history`);
      setClassDetailModal({ isOpen: true, classData: res.data, loading: false });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể tải chi tiết lớp học');
      setClassDetailModal({ isOpen: false, classData: null, loading: false });
    }
  };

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
      ],
    },
  ];

  const activeNavLabel =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Tổng quan điều hành';

  const renderPagination = (currentPage: number, totalPages: number, totalItems: number, onChange: (p: number) => void) => {
    if (totalPages <= 1) return null;
    return (
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
        <span>
          Trang <strong className="text-slate-700">{currentPage}</strong> / {totalPages} • Tổng {totalItems} mục
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onChange(currentPage - 1)}
            className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg font-semibold text-slate-700 disabled:opacity-40 cursor-pointer flex items-center gap-1"
          >
            <ChevronLeft size={13} /> Trước
          </button>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onChange(currentPage + 1)}
            className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg font-semibold text-slate-700 disabled:opacity-40 cursor-pointer flex items-center gap-1"
          >
            Sau <ChevronRight size={13} />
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
                  Cổng Quản Trị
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
      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">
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
            <div className="relative hidden xl:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm tên, SĐT, mã lớp, môn..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-700 placeholder-slate-400 w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            <button
              type="button"
              onClick={fetchOverviewSnapshot}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors cursor-pointer"
              title="Làm mới dữ liệu"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin text-indigo-600' : ''} />
            </button>

            <Link
              to="/portals"
              className="hidden sm:inline-flex px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-600 transition-colors items-center gap-1.5"
            >
              <ExternalLink size={13} /> Chuyển Cổng
            </Link>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-semibold text-xs border border-indigo-100 relative">
                <User size={15} />
                <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 border border-white rounded-full"></span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                title="Đăng xuất"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        {/* WORKSPACE CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {isDashboard ? (
              <>
                {/* 📊 TAB 0: TỔNG QUAN ĐIỀU HÀNH */}
                {activeTab === 'overview' && (() => {
                  const totalCollected = Number(escrowStats?.totalDepositCollected ?? escrowStats?.totalHeldDeposit ?? 0);
                  const totalRefunded = Number(escrowStats?.totalDepositRefunded ?? escrowStats?.totalRefundedDeposit ?? 0);
                  const totalCenterRev = Number(escrowStats?.totalCenterRevenue ?? escrowStats?.netEscrowRevenue ?? escrowStats?.totalForfeitedDeposit ?? stats?.totalRevenue ?? 0);
                  const approvedTutorsCount = tutors.filter((t) => t.approvalStatus === 'APPROVED').length;
                  const teachingClassesCount = classes.filter((c) => c.status === 'TEACHING').length;
                  const trialClassesCount = classes.filter((c) => c.status === 'TRIAL').length;
                  const depositClassesCount = classes.filter((c) => c.status === 'DEPOSIT').length;
                  const closedClassesCount = classes.filter((c) => c.status === 'CLOSED').length;

                  const reqNew = tutorRequests.filter((r) => r.status === 'NEW').length;
                  const reqConsulting = tutorRequests.filter((r) => r.status === 'CONSULTING').length;
                  const reqMatched = tutorRequests.filter((r) => r.status === 'MATCHED').length;
                  const reqCancelled = tutorRequests.filter((r) => r.status === 'CANCELLED').length;
                  const reqTotal = Math.max(tutorRequests.length, 1);

                  const escrowDenominator = Math.max(totalCollected, totalRefunded + totalCenterRev, 1);

                  return (
                    <div className="space-y-6">
                      {/* HERO CARD ĐỒNG BỘ PHONG CÁCH SÁNG CỔNG PHỤ HUYNH & GIA SƯ */}
                      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                        <div className="p-5 sm:p-6 bg-gradient-to-r from-indigo-50/90 via-slate-50 to-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="space-y-1 text-left">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-100/80 text-indigo-700 text-[11px] font-bold">
                              <Sparkles size={12} /> Bảng điều hành vận hành trung tâm
                            </div>
                            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                              Xin chào, {activeProfile?.name || 'Quản trị viên'}
                            </h2>
                            <p className="text-xs text-slate-500">
                              Theo dõi hồ sơ KYC chờ duyệt, điều phối yêu cầu ghép lớp, đối soát ký quỹ và phản hồi phụ huynh.
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleTabClick('pending-tutors')}
                              className="px-4 py-2 bg-white hover:bg-amber-50 border border-amber-200 text-amber-800 font-bold text-xs rounded-xl cursor-pointer transition-colors flex items-center gap-1.5 shadow-xs"
                            >
                              <FileCheck size={14} className="text-amber-600" /> Duyệt KYC ({kycWaitingCount})
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTabClick('matching')}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors flex items-center gap-1.5 shadow-xs"
                            >
                              <RefreshCw size={14} /> Điều phối lớp ({newRequestsCount} mới)
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* 4 STAT CARDS */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200/80 text-left space-y-2.5 hover:border-emerald-200 transition-colors">
                          <div className="flex justify-between items-center text-slate-400">
                            <span className="text-[11px] font-bold uppercase tracking-wider">Doanh Thu Trung Tâm (Phí & Cọc)</span>
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                              <DollarSign size={17} />
                            </div>
                          </div>
                          <div className="text-2xl font-black text-slate-900 font-mono">
                            {totalCenterRev.toLocaleString('vi-VN')} đ
                          </div>
                          <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                            <CheckCircle2 size={13} /> Phí kết nối & cọc giữ lại
                          </div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200/80 text-left space-y-2.5 hover:border-indigo-200 transition-colors">
                          <div className="flex justify-between items-center text-slate-400">
                            <span className="text-[11px] font-bold uppercase tracking-wider">Lớp Đang Vận Hành</span>
                            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                              <BookOpen size={17} />
                            </div>
                          </div>
                          <div className="text-2xl font-black text-slate-900 font-mono">
                            {teachingClassesCount}
                          </div>
                          <div className="text-[11px] text-indigo-600 font-semibold flex items-center gap-1">
                            <Clock size={13} /> {trialClassesCount} lớp đang dạy thử • {depositClassesCount} chờ cọc
                          </div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200/80 text-left space-y-2.5 hover:border-violet-200 transition-colors">
                          <div className="flex justify-between items-center text-slate-400">
                            <span className="text-[11px] font-bold uppercase tracking-wider">Đội Ngũ Gia Sư</span>
                            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                              <GraduationCap size={17} />
                            </div>
                          </div>
                          <div className="text-2xl font-black text-slate-900 font-mono">
                            {tutors.length}
                          </div>
                          <div className="text-[11px] text-violet-700 font-semibold flex items-center gap-1">
                            <Award size={13} /> {approvedTutorsCount} đã xác thực KYC • {kycWaitingCount} chờ duyệt
                          </div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200/80 text-left space-y-2.5 hover:border-amber-200 transition-colors">
                          <div className="flex justify-between items-center text-slate-400">
                            <span className="text-[11px] font-bold uppercase tracking-wider">Phụ Huynh & Yêu Cầu</span>
                            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                              <Users size={17} />
                            </div>
                          </div>
                          <div className="text-2xl font-black text-slate-900 font-mono">
                            {parents.length}
                          </div>
                          <div className="text-[11px] text-amber-700 font-semibold flex items-center gap-1">
                            <Sparkles size={13} /> {tutorRequests.length} yêu cầu ({reqNew} mới tạo)
                          </div>
                        </div>
                      </div>

                      {/* PHỄU YÊU CẦU + CÂN ĐỐI KÝ QUỸ */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Trái: Phễu điều phối & Phân bổ lớp */}
                        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4 text-left">
                          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                            <div>
                              <h4 className="text-sm font-bold text-slate-800">Tiến Độ Ghép Lớp & Trạng Thái Lớp</h4>
                              <p className="text-[11px] text-slate-400">Phân bổ các yêu cầu tìm gia sư và hợp đồng lớp</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTabClick('matching')}
                              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                            >
                              Mở điều phối &rarr;
                            </button>
                          </div>

                          <div className="space-y-3 text-xs">
                            {[
                              { label: 'Mới tiếp nhận (NEW)', count: reqNew, cls: 'bg-sky-500' },
                              { label: 'Đang ghép / Đã đề xuất (CONSULTING)', count: reqConsulting, cls: 'bg-amber-500' },
                              { label: 'Đã chốt lớp chính thức (MATCHED)', count: reqMatched, cls: 'bg-emerald-500' },
                              { label: 'Đã hủy (CANCELLED)', count: reqCancelled, cls: 'bg-slate-400' },
                            ].map((bar) => (
                              <div key={bar.label} className="space-y-1">
                                <div className="flex justify-between font-semibold text-slate-600">
                                  <span>{bar.label}</span>
                                  <span className="font-mono text-slate-800">{bar.count}</span>
                                </div>
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${bar.cls} transition-all duration-500`}
                                    style={{ width: `${Math.round((bar.count / reqTotal) * 100)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="pt-2 border-t border-slate-100 grid grid-cols-4 gap-2 text-center text-[11px]">
                            <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-100">
                              <div className="font-black text-amber-700 text-sm">{depositClassesCount}</div>
                              <div className="text-slate-500 font-medium">Chờ cọc</div>
                            </div>
                            <div className="p-2 rounded-xl bg-indigo-50/70 border border-indigo-100">
                              <div className="font-black text-indigo-700 text-sm">{trialClassesCount}</div>
                              <div className="text-slate-500 font-medium">Dạy thử</div>
                            </div>
                            <div className="p-2 rounded-xl bg-emerald-50/70 border border-emerald-100">
                              <div className="font-black text-emerald-700 text-sm">{teachingClassesCount}</div>
                              <div className="text-slate-500 font-medium">Chính thức</div>
                            </div>
                            <div className="p-2 rounded-xl bg-slate-100 border border-slate-200/70">
                              <div className="font-black text-slate-700 text-sm">{closedClassesCount}</div>
                              <div className="text-slate-500 font-medium">Đã đóng</div>
                            </div>
                          </div>
                        </div>

                        {/* Phải: Cân đối quỹ cọc + Lối tắt */}
                        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4 text-left">
                          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                            <div>
                              <h4 className="text-sm font-bold text-slate-800">Cân Đối Quỹ Cọc Ký Quỹ (Escrow Balance)</h4>
                              <p className="text-[11px] text-slate-400">Mức cọc chuẩn: 250.000đ × Số buổi/tuần</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTabClick('reports')}
                              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                            >
                              Báo cáo &rarr;
                            </button>
                          </div>

                          <div className="space-y-2.5 text-xs">
                            <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-xl flex justify-between items-center">
                              <span className="font-semibold text-amber-900">Tổng cọc đã tiếp nhận (Escrow):</span>
                              <span className="font-bold font-mono text-sm text-amber-700">
                                {totalCollected.toLocaleString('vi-VN')} đ
                              </span>
                            </div>

                            <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-xl flex justify-between items-center">
                              <span className="font-semibold text-emerald-900">Cọc đã hoàn trả Gia sư:</span>
                              <span className="font-bold font-mono text-sm text-emerald-700">
                                {totalRefunded.toLocaleString('vi-VN')} đ
                              </span>
                            </div>

                            <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl flex justify-between items-center">
                              <span className="font-semibold text-indigo-900">Doanh thu trung tâm (Phí xác nhận & Phạt cọc):</span>
                              <span className="font-bold font-mono text-sm text-indigo-700">
                                {totalCenterRev.toLocaleString('vi-VN')} đ
                              </span>
                            </div>

                            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
                              <div
                                className="bg-emerald-500 h-full"
                                title="Hoàn trả GS"
                                style={{ width: `${Math.min(100, Math.round((totalRefunded / escrowDenominator) * 100))}%` }}
                              />
                              <div
                                className="bg-indigo-600 h-full"
                                title="Doanh thu TT"
                                style={{ width: `${Math.min(100, Math.round((totalCenterRev / escrowDenominator) * 100))}%` }}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
                            {[
                              { id: 'users', label: 'Người dùng', icon: Users },
                              { id: 'pending-tutors', label: 'Duyệt KYC', icon: FileCheck },
                              { id: 'matching', label: 'Ghép lớp', icon: RefreshCw },
                              { id: 'classes', label: 'Lớp học', icon: BookOpen },
                              { id: 'disputes', label: 'Khiếu nại', icon: Star },
                              { id: 'reports', label: 'Thống kê', icon: DollarSign },
                            ].map((sc) => {
                              const Icon = sc.icon;
                              return (
                                <button
                                  key={sc.id}
                                  type="button"
                                  onClick={() => handleTabClick(sc.id as any)}
                                  className="p-2.5 bg-slate-50 hover:bg-indigo-50 border border-slate-200/70 rounded-xl text-left font-semibold text-slate-700 flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  <Icon size={14} className="text-indigo-600 shrink-0" />
                                  <span className="truncate">{sc.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* VIỆC CẦN XỬ LÝ NGAY */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 space-y-3 text-left">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                              <FileCheck size={16} className="text-amber-500" />
                              Hồ sơ KYC chờ duyệt ({kycWaitingCount})
                            </h4>
                            <button
                              type="button"
                              onClick={() => handleTabClick('pending-tutors')}
                              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                            >
                              Xem tất cả &rarr;
                            </button>
                          </div>
                          {pendingTutors.length === 0 ? (
                            <p className="text-xs text-slate-400 py-4 text-center">Không có hồ sơ KYC tồn đọng.</p>
                          ) : (
                            <div className="space-y-2">
                              {pendingTutors.slice(0, 4).map((t) => (
                                <div key={t.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-800 truncate">{t.fullName}</div>
                                    <div className="text-[11px] text-slate-500 truncate">
                                      {t.qualification} • {t.user?.phone}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setTutorDetailModal({ isOpen: true, tutor: t })}
                                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-lg cursor-pointer shrink-0"
                                  >
                                    Kiểm tra
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 space-y-3 text-left">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                              <ClipboardList size={16} className="text-indigo-600" />
                              Yêu cầu tìm gia sư mới ({reqNew})
                            </h4>
                            <button
                              type="button"
                              onClick={() => handleTabClick('matching')}
                              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                            >
                              Điều phối ngay &rarr;
                            </button>
                          </div>
                          {tutorRequests.filter((r) => r.status === 'NEW').length === 0 ? (
                            <p className="text-xs text-slate-400 py-4 text-center">Tất cả yêu cầu mới đã được tiếp nhận điều phối.</p>
                          ) : (
                            <div className="space-y-2">
                              {tutorRequests
                                .filter((r) => r.status === 'NEW')
                                .slice(0, 4)
                                .map((req) => (
                                  <div key={req.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-slate-800 truncate">
                                        {req.subject} ({req.grade}) • Bé {req.student?.fullName}
                                      </div>
                                      <div className="text-[11px] text-slate-500 truncate">
                                        {req.sessionsPerWeek}b/tuần • {Number(req.budgetPerSession || 0).toLocaleString()}đ/b
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleTabClick('matching');
                                        handleOpenSuggestModal(req);
                                      }}
                                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-lg cursor-pointer shrink-0"
                                    >
                                      Ghép gia sư
                                    </button>
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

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
                          <ShieldCheck size={13} /> Nhân Viên / Admin ({allUsers.filter(u => ['ADMIN', 'SALES', 'ACADEMIC', 'ACCOUNTANT'].includes(u.role)).length})
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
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
                                ? filteredUsers.filter(u => ['ADMIN', 'SALES', 'ACADEMIC', 'ACCOUNTANT'].includes(u.role))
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
                                <th className="px-5 py-3.5">Số Dư Ví</th>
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
                                    <td className="px-5 py-3.5 font-bold font-mono text-emerald-600">
                                      {Number(t.walletBalance || 0).toLocaleString()} đ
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
                      </div>
                    )}
                  </div>
                )}

                {/* 📑 TAB 2: DUYỆT HỒ SƠ GIA SƯ (UC-ADM-06..10) */}
                {activeTab === 'pending-tutors' && (
                  <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-800">Duyệt Hồ Sơ Năng Lực Gia Sư (KYC)</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Thẩm định bằng cấp, thẻ sinh viên, CCCD và cấp huy hiệu xác thực trước khi gia sư nhận lớp</p>
                      </div>
                      <button onClick={() => fetchPendingTutors(kycStatusFilter)} className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Làm mới
                      </button>
                    </div>

                    {/* Status Filter Tabs (UC-ADM-06) */}
                    <div className="flex bg-slate-100 p-1 rounded-xl w-fit border border-slate-200/80 text-xs font-bold">
                      <button
                        onClick={() => handleFilterKycStatus('PENDING_REVIEW')}
                        className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${kycStatusFilter === 'PENDING_REVIEW' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                      >
                        ⏳ Chờ thẩm định
                      </button>
                      <button
                        onClick={() => handleFilterKycStatus('NEED_UPDATE')}
                        className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${kycStatusFilter === 'NEED_UPDATE' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                      >
                        📝 Yêu cầu bổ sung
                      </button>
                      <button
                        onClick={() => handleFilterKycStatus('APPROVED')}
                        className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${kycStatusFilter === 'APPROVED' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                      >
                        ✅ Đã phê duyệt
                      </button>
                      <button
                        onClick={() => handleFilterKycStatus('REJECTED')}
                        className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${kycStatusFilter === 'REJECTED' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                      >
                        ❌ Bị từ chối
                      </button>
                      <button
                        onClick={() => handleFilterKycStatus('ALL')}
                        className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${kycStatusFilter === 'ALL' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                      >
                        Tất cả hồ sơ
                      </button>
                    </div>

                    {pendingTutors.length === 0 ? (
                      <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl space-y-2">
                        <CheckCircle2 size={36} className="mx-auto text-emerald-500 opacity-60" />
                        <h4 className="text-sm font-bold text-slate-700">Không có hồ sơ nào ở mục này</h4>
                        <p className="text-xs text-slate-400">Chọn trạng thái khác hoặc bấm làm mới để tải thêm hồ sơ gia sư.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        {pendingTutors.map((t) => {
                          const docs = t.certificatesJson || {};
                          const pub = t.publicProfile || {};
                          return (
                            <div key={t.id} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-slate-200">
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="text-base font-bold text-slate-800">{t.fullName}</h4>
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-100 text-indigo-700">
                                      {t.tutorType === 'TEACHER' ? 'Giáo viên' : 'Sinh viên'}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                      t.approvalStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                                      t.approvalStatus === 'NEED_UPDATE' ? 'bg-amber-100 text-amber-800' :
                                      t.approvalStatus === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                                      'bg-blue-100 text-blue-800'
                                    }`}>
                                      {t.approvalStatus || 'CHỜ DUYỆT'}
                                    </span>
                                    {t.approvalNotes && (
                                      <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                                        Ghi chú: {t.approvalNotes}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                                    <div>
                                      SĐT: <strong className="text-slate-700 font-mono">{t.user?.phone || 'Chưa rõ'}</strong> | CCCD: <strong className="font-mono text-slate-700">{t.identityNumber}</strong> | Trình độ: {t.qualification} | Nghề nghiệp: {t.occupation}
                                    </div>
                                    {(pub.university || pub.major || pub.teachingAreas?.length > 0) && (
                                      <div className="text-[11px] text-indigo-700">
                                        {pub.university ? `🎓 ${pub.university}` : ''}{pub.major ? ` (${pub.major})` : ''}
                                        {pub.experienceYears ? ` • ${pub.experienceYears} năm KN` : ''}
                                        {pub.teachingAreas?.length ? ` • 📍 ${pub.teachingAreas.join(', ')}` : ''}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    onClick={() => setTutorDetailModal({ isOpen: true, tutor: t })}
                                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl cursor-pointer transition-colors"
                                  >
                                    <Eye size={13} className="inline mr-1" /> Chi Tiết 360°
                                  </button>
                                  <button
                                    onClick={() => setReviewTutorModal({ isOpen: true, tutor: t, status: 'APPROVED', reason: '' })}
                                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
                                  >
                                    ✓ Phê Duyệt
                                  </button>
                                  <button
                                    onClick={() => setReviewTutorModal({ isOpen: true, tutor: t, status: 'NEED_UPDATE', reason: '' })}
                                    className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
                                  >
                                    Yêu Cầu Bổ Sung
                                  </button>
                                  <button
                                    onClick={() => setReviewTutorModal({ isOpen: true, tutor: t, status: 'REJECTED', reason: '' })}
                                    className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
                                  >
                                    Từ Chối
                                  </button>
                                </div>
                              </div>

                              {/* Ảnh minh chứng CCCD, Selfie & Bằng cấp */}
                              <div>
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Ảnh Minh Chứng KYC Đã Nộp:</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                  {[
                                    { key: 'idFront', title: 'CCCD Mặt Trước' },
                                    { key: 'idBack', title: 'CCCD Mặt Sau' },
                                    { key: 'selfieWithId', title: 'Selfie Cầm CCCD' },
                                    { key: 'degree', title: 'Thẻ SV / Bằng Tốt Nghiệp' },
                                  ].map((slot) => (
                                    <div key={slot.key} className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-1.5 text-center">
                                      <span className="text-[10px] font-bold text-slate-500 uppercase block">{slot.title}</span>
                                      {docs[slot.key] ? (
                                        <div
                                          className="h-28 flex items-center justify-center overflow-hidden rounded-lg bg-slate-100 cursor-pointer"
                                          onClick={() => setPreviewImage({ url: docs[slot.key], title: slot.title })}
                                        >
                                          <img src={docs[slot.key]} alt={slot.title} className="max-h-full object-contain hover:scale-105 transition-transform" />
                                        </div>
                                      ) : (
                                        <div className="h-28 flex items-center justify-center text-slate-300 text-xs italic">Chưa tải ảnh</div>
                                      )}
                                    </div>
                                  ))}
                                </div>

                                {Array.isArray(docs.extraDocs) && docs.extraDocs.length > 0 && (
                                  <div className="mt-3 flex flex-wrap gap-2">
                                    {docs.extraDocs.map((ed: any, idx: number) => (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setPreviewImage({ url: ed.url, title: ed.title || 'Chứng chỉ bổ sung' })}
                                        className="px-3 py-1.5 bg-white border border-indigo-200 rounded-xl text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 cursor-pointer flex items-center gap-1.5"
                                      >
                                        <Eye size={12} /> {ed.title || `Chứng chỉ #${idx + 1}`}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 🔄 TAB 3: ĐIỀU PHỐI GHÉP LỚP (UC-ADM-11..13) */}
                {activeTab === 'matching' && (
                  <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-800">Điều Phối Ghép Lớp & Xử Lý Hoàn Cọc</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Tiếp nhận yêu cầu tìm gia sư, điều phối ghép lớp và xử lý giải tỏa cọc ký quỹ (Escrow)</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <Link
                          to="/admin-crm/matching"
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
                        >
                          <RefreshCw size={14} /> Mở Sàn Ghép Lớp Chuyên Sâu
                        </Link>
                      </div>
                    </div>

                    {/* Sub-tabs: Requests vs Refund Slips vs Payouts */}
                    <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl w-fit border border-slate-200/80 text-xs font-bold">
                      <button
                        onClick={() => { setMatchingSubTab('requests'); setRequestPage(1); }}
                        className={`px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${matchingSubTab === 'requests' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                      >
                        <ClipboardList size={14} /> Yêu Cầu Ghép Lớp ({tutorRequests.length})
                      </button>
                      <button
                        onClick={() => setMatchingSubTab('refund-slips')}
                        className={`px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${matchingSubTab === 'refund-slips' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                      >
                        <Wallet size={14} /> Phiếu Hoàn Cọc ({refundSlips.length})
                      </button>
                      <button
                        onClick={() => setMatchingSubTab('payouts')}
                        className={`px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${matchingSubTab === 'payouts' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'}`}
                      >
                        <DollarSign size={14} /> Quyết Toán Ví Gia Sư ({tutors.filter(t => Number(t.walletBalance || 0) > 0).length})
                      </button>
                    </div>

                    {/* SUBTAB 1: TUTOR REQUESTS (UC-ADM-11..12) */}
                    {matchingSubTab === 'requests' && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500">
                            Hiển thị {paginatedRequests.length} / {filteredRequests.length} yêu cầu tìm gia sư
                          </span>
                          <select
                            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
                            value={requestStatusFilter}
                            onChange={(e) => { setRequestStatusFilter(e.target.value); setRequestPage(1); }}
                          >
                            <option value="ALL">Tất cả trạng thái</option>
                            <option value="NEW">Mới tạo (NEW)</option>
                            <option value="CONSULTING">Đang tư vấn / Ghép (CONSULTING)</option>
                            <option value="MATCHED">Đã đề xuất gia sư (MATCHED)</option>
                            <option value="CANCELLED">Đã hủy (CANCELLED)</option>
                          </select>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-slate-200">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                              <tr>
                                <th className="px-5 py-3.5">Mã YC / Môn Học</th>
                                <th className="px-5 py-3.5">Học Sinh & Phụ Huynh</th>
                                <th className="px-5 py-3.5">Lịch Học & Địa Chỉ</th>
                                <th className="px-5 py-3.5">Học Phí / Buổi</th>
                                <th className="px-5 py-3.5">Tiền Cọc Giữ Chỗ</th>
                                <th className="px-5 py-3.5">Trạng Thái</th>
                                <th className="px-5 py-3.5 text-center">Điều Phối</th>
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
                                    <td className="px-5 py-3.5">
                                      <div className="font-bold text-slate-800">{req.subject} - {req.grade}</div>
                                      <div className="font-mono text-[10px] text-indigo-600">#{req.id.slice(0, 8)}</div>
                                      {appliedCount > 0 && !req.proposedTutorId && (
                                        <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                          ✋ {appliedCount} GS ứng tuyển
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-5 py-3.5">
                                      <div className="font-bold text-slate-800">{req.student?.fullName || 'Học sinh'}</div>
                                      <div className="text-[11px] text-slate-400">PH: {req.parent?.fullName} ({req.parent?.user?.phone || req.parent?.phone})</div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                      <div className="font-semibold text-slate-700">{req.sessionsPerWeek} buổi/tuần</div>
                                      <div className="text-[11px] text-slate-400 max-w-[180px] truncate" title={req.scheduleNotes}>{req.scheduleNotes || req.address}</div>
                                    </td>
                                    <td className="px-5 py-3.5 font-mono font-bold text-emerald-600">
                                      {Number(req.budgetPerSession || 0).toLocaleString()} đ
                                    </td>
                                    <td className="px-5 py-3.5 font-mono font-bold text-amber-600">
                                      {escrowDeposit.toLocaleString()} đ
                                    </td>
                                    <td className="px-5 py-3.5">
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        req.status === 'NEW' ? 'bg-blue-100 text-blue-800' :
                                        req.status === 'CONSULTING' ? 'bg-amber-100 text-amber-800' :
                                        req.status === 'MATCHED' ? 'bg-purple-100 text-purple-800' :
                                        'bg-slate-100 text-slate-600'
                                      }`}>
                                        {req.status === 'NEW' ? 'Mới mở' :
                                         req.status === 'CONSULTING' ? 'Đang ghép' :
                                         req.status === 'MATCHED' ? 'Đã đề xuất' : req.status}
                                      </span>
                                      {isNewOver24h && (
                                        <div className="mt-1 text-[10px] font-bold text-rose-600">⚠️ Chờ ghép &gt; 24h</div>
                                      )}
                                      {isParentOver24h && (
                                        <div className="mt-1 text-[10px] font-bold text-amber-700">⏰ PH chưa duyệt &gt; 24h</div>
                                      )}
                                      {isDepositOver24h && (
                                        <div className="mt-1 text-[10px] font-bold text-rose-600">⚠️ GS chưa cọc &gt; 24h</div>
                                      )}
                                    </td>
                                    <td className="px-5 py-3.5 text-center">
                                      <button
                                        onClick={() => handleOpenSuggestModal(req)}
                                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                      >
                                        🔍 Ghép Lớp
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* SUBTAB 2: REFUND SLIPS (UC-ADM-13) */}
                    {matchingSubTab === 'refund-slips' && (
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="px-5 py-3.5">Mã Phiếu</th>
                              <th className="px-5 py-3.5">Gia Sư & Lý Do Hoàn</th>
                              <th className="px-5 py-3.5">Tài Khoản Ngân Hàng Nhận</th>
                              <th className="px-5 py-3.5 text-right">Số Tiền Hoàn</th>
                              <th className="px-5 py-3.5">Trạng Thái</th>
                              <th className="px-5 py-3.5 text-center">Thao Tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {refundSlips.map((slip) => (
                              <tr key={slip.id} className="hover:bg-slate-50/70">
                                <td className="px-5 py-3.5 font-mono font-bold text-indigo-600">
                                  #{slip.id.substring(0, 8).toUpperCase()}
                                </td>
                                <td className="px-5 py-3.5">
                                  <div className="font-bold text-slate-800">{slip.tutor?.fullName}</div>
                                  <div className="text-[11px] text-slate-400">{slip.reasonType || slip.reasonNote}</div>
                                </td>
                                <td className="px-5 py-3.5 font-mono text-slate-700">
                                  {slip.tutor?.tutorBankAccounts?.[0] ? (
                                    <div>
                                      <div className="font-bold text-slate-800">{slip.tutor.tutorBankAccounts[0].bankName}</div>
                                      <div className="text-indigo-600">{slip.tutor.tutorBankAccounts[0].accountNumber}</div>
                                    </div>
                                  ) : 'Chưa có STK'}
                                </td>
                                <td className="px-5 py-3.5 text-right font-mono font-bold text-emerald-600 text-sm">
                                  +{Number(slip.amount).toLocaleString()} đ
                                </td>
                                <td className="px-5 py-3.5">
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
                                <td className="px-5 py-3.5 text-center">
                                  {slip.status === 'PENDING_TRANSFER' && (
                                    <button
                                      onClick={() => setTransferModal({ isOpen: true, slip, transferRefCode: '', receiptUrl: '' })}
                                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                    >
                                      Xác Nhận Chuyển Tiền
                                    </button>
                                  )}
                                  {slip.status === 'DISPUTED' && (
                                    <button
                                      onClick={() => setDisputeModal({ isOpen: true, slip, resolutionNote: '', action: 'RESOLVED_SUCCESS' })}
                                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                    >
                                      Xử Lý Khiếu Nại
                                    </button>
                                  )}
                                  {slip.status === 'COMPLETED' && (
                                    <span className="text-xs text-emerald-600 font-semibold flex items-center justify-center gap-1">
                                      <CheckCircle2 size={13} /> Hoàn tất
                                    </span>
                                  )}
                                  {slip.status === 'TRANSFERRED' && (
                                    <span className="text-xs text-cyan-700 font-semibold">Chờ GS bấm nhận</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* SUBTAB 3: PAYOUTS */}
                    {matchingSubTab === 'payouts' && (
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="px-5 py-3.5">Gia Sư</th>
                              <th className="px-5 py-3.5">Điện Thoại</th>
                              <th className="px-5 py-3.5 text-right">Số Dư Khả Dụng</th>
                              <th className="px-5 py-3.5 text-center">Hành Động Kế Toán</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {tutors.filter(t => Number(t.walletBalance || 0) > 0).map(t => (
                              <tr key={t.id} className="hover:bg-slate-50/70">
                                <td className="px-5 py-3.5 font-bold text-slate-800">{t.fullName}</td>
                                <td className="px-5 py-3.5 font-semibold text-slate-700">{t.user?.phone}</td>
                                <td className="px-5 py-3.5 text-right font-mono font-bold text-emerald-600 text-sm">
                                  {Number(t.walletBalance || 0).toLocaleString()} đ
                                </td>
                                <td className="px-5 py-3.5 text-center">
                                  <button
                                    onClick={() => handlePayout(t.id)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    Duyệt Chi Trả Lương
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* 🏫 TAB 4: QUẢN LÝ LỚP HỌC (UC-ADM-14..15) */}
                {activeTab === 'classes' && (
                  <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-4 text-left">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-800">Quản Lý & Tra Cứu Lớp Học</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Theo dõi chi tiết lịch học, điểm danh, nhật ký học tập và đối soát cọc toàn hệ thống</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
                          value={classStatusFilter}
                          onChange={(e) => { setClassStatusFilter(e.target.value); setClassPage(1); }}
                        >
                          <option value="ALL">Tất cả trạng thái</option>
                          <option value="TEACHING">Đang dạy chính thức</option>
                          <option value="TRIAL">Đang dạy thử</option>
                          <option value="DEPOSIT">Chờ nộp cọc</option>
                          <option value="CLOSED">Đã kết thúc / Hủy</option>
                        </select>
                        <button
                          onClick={() => setClassViewMode(classViewMode === 'kanban' ? 'table' : 'kanban')}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
                        >
                          {classViewMode === 'kanban' ? <List size={14} /> : <LayoutGrid size={14} />}
                          <span>{classViewMode === 'kanban' ? 'Dạng Bảng' : 'Dạng Kanban'}</span>
                        </button>
                      </div>
                    </div>

                        {classViewMode === 'kanban' ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                            {[
                              { status: 'DEPOSIT', title: 'Chờ nộp cọc', badgeCls: 'bg-amber-100 text-amber-800', borderCls: 'border-amber-200' },
                              { status: 'TRIAL', title: 'Đang dạy thử', badgeCls: 'bg-indigo-100 text-indigo-800', borderCls: 'border-indigo-200' },
                              { status: 'TEACHING', title: 'Dạy chính thức', badgeCls: 'bg-emerald-100 text-emerald-800', borderCls: 'border-emerald-200' },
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
                                              {Number(cls.tutorWageRate || cls.hourlyRate || 0).toLocaleString()}đ/b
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
                        ) : (
                          <div className="space-y-4">
                            <div className="overflow-x-auto rounded-xl border border-slate-200">
                              <table className="w-full text-left text-xs">
                                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                                  <tr>
                                    <th className="px-5 py-3.5">Mã Lớp / Môn</th>
                                    <th className="px-5 py-3.5">Học Sinh</th>
                                    <th className="px-5 py-3.5">Gia Sư Đảm Nhiệm</th>
                                    <th className="px-5 py-3.5">Thù Lao / Buổi</th>
                                    <th className="px-5 py-3.5">Trạng Thái</th>
                                    <th className="px-5 py-3.5 text-center">Buổi Đã Dạy</th>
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
                                      <td className="px-5 py-3.5">
                                        <div className="font-bold text-slate-800">{cls.student?.fullName || 'Chưa rõ'}</div>
                                        <div className="text-[11px] text-slate-400">PH: {cls.parent?.fullName}</div>
                                      </td>
                                      <td className="px-5 py-3.5">
                                        <div className="font-bold text-slate-800">{cls.tutor?.fullName || 'Chưa phân công'}</div>
                                      </td>
                                      <td className="px-5 py-3.5 font-mono font-bold text-emerald-600">
                                        {Number(cls.tutorWageRate || cls.hourlyRate || 0).toLocaleString()} đ/b
                                      </td>
                                      <td className="px-5 py-3.5">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                          cls.status === 'TEACHING' ? 'bg-emerald-100 text-emerald-800' :
                                          cls.status === 'TRIAL' ? 'bg-indigo-100 text-indigo-800' :
                                          cls.status === 'DEPOSIT' ? 'bg-amber-100 text-amber-800' :
                                          'bg-slate-100 text-slate-600'
                                        }`}>
                                          {cls.status}
                                        </span>
                                      </td>
                                      <td className="px-5 py-3.5 text-center font-bold text-slate-700">
                                        {cls._count?.sessions || 0} buổi
                                      </td>
                                      <td className="px-5 py-3.5 text-center">
                                        <button
                                          onClick={() => handleOpenClassDetail(cls.id)}
                                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                                        >
                                          <Eye size={13} /> Xem Chi Tiết 360°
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
                )}

                {/* ⭐ TAB 5: QUẢN LÝ ĐÁNH GIÁ (UC-ADM-16) */}
                {activeTab === 'disputes' && (
                  <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-5 text-left">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-800">Quản Lý Đánh Giá Của Phụ Huynh</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Theo dõi chất lượng dạy học thực tế, phản hồi ý kiến phụ huynh và giải quyết khiếu nại</p>
                      </div>

                      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                        <button
                          onClick={() => setDisputeSubTab('reviews')}
                          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                            disputeSubTab === 'reviews' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-800'
                          }`}
                        >
                          ⭐ Đánh Giá Phụ Huynh ({reviewsList.length})
                        </button>
                        <button
                          onClick={() => setDisputeSubTab('disputes')}
                          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                            disputeSubTab === 'disputes' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-800'
                          }`}
                        >
                          Khiếu Nại Ca Dạy ({disputesList.length})
                        </button>
                      </div>
                    </div>

                    {/* Kiểm duyệt đánh giá (UC-ADM-16) */}
                    {disputeSubTab === 'reviews' && (
                      <div className="space-y-4">
                        {reviewsList.length === 0 ? (
                          <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                            <Star size={36} className="mx-auto text-amber-400 mb-2 opacity-60" />
                            <h4 className="text-sm font-bold text-slate-700">Chưa có đánh giá nào từ phụ huynh!</h4>
                            <p className="text-xs text-slate-400">Các đánh giá sau buổi học sẽ hiển thị tại đây.</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {reviewsList.map((rev) => (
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
                                      onClick={() => handleToggleReviewVisibility(rev.id)}
                                      className="text-xs text-slate-600 hover:text-indigo-600 font-semibold cursor-pointer"
                                    >
                                      {rev.status !== 'HIDDEN' ? 'Ẩn đánh giá' : 'Hiện đánh giá'}
                                    </button>
                                    <button
                                      onClick={() => setReviewReplyModal({ isOpen: true, reviewId: rev.id, parentName: rev.parent?.fullName, response: '' })}
                                      className="text-xs text-indigo-600 font-bold hover:underline cursor-pointer"
                                    >
                                      Phản hồi từ Admin
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Khiếu nại buổi dạy */}
                    {disputeSubTab === 'disputes' && (
                      <div className="space-y-4">
                        {disputesList.length === 0 ? (
                          <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                            <CheckCircle2 size={36} className="mx-auto text-emerald-500 mb-2 opacity-60" />
                            <h4 className="text-sm font-bold text-slate-700">Không có khiếu nại buổi dạy nào!</h4>
                            <p className="text-xs text-slate-400">Tất cả các ca dạy đều diễn ra bình thường.</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 gap-4">
                            {disputesList.map((dis) => (
                              <div key={dis.id} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                                  <div className="font-bold text-sm text-slate-800">
                                    Lớp: {dis.session?.class?.student?.fullName} ({dis.session?.class?.tutorRequest?.subject})
                                  </div>
                                  <span className="text-xs text-slate-400">
                                    {formatDate(dis.createdAt)}
                                  </span>
                                </div>
                                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                                  <strong>Lý do khiếu nại từ Phụ huynh:</strong> {dis.reason}
                                </div>
                                <div className="flex justify-end gap-2 pt-1">
                                  <button
                                    onClick={() => handleResolveSessionDispute(dis.id, 'RESOLVED_CANCEL')}
                                    className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    Hủy Ca Dạy (Hoàn tiền PH)
                                  </button>
                                  <button
                                    onClick={() => handleResolveSessionDispute(dis.id, 'RESOLVED_CONFIRM')}
                                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    Công Nhận Hợp Lệ (Tính lương GS)
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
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
                      <button
                        onClick={handleExportCSV}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-2 transition-colors"
                      >
                        <Download size={14} /> Xuất Báo Cáo Excel (.CSV)
                      </button>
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
                  </div>
                )}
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
                  <option value="TUTOR">👨‍🏫 Gia Sư (TUTOR)</option>
                  <option value="PARENT">👨‍👩‍👧 Phụ Huynh (PARENT)</option>
                  <option value="ADMIN">🛡️ Quản Trị Viên (ADMIN)</option>
                  <option value="SALES">💼 Tư Vấn Viên (SALES)</option>
                  <option value="ACADEMIC">📚 Học Vụ (ACADEMIC)</option>
                  <option value="ACCOUNTANT">💵 Kế Toán (ACCOUNTANT)</option>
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
                <label className="block text-xs font-bold text-slate-700 mb-1">Mật Khẩu Khởi Tạo</label>
                <input
                  type="password"
                  placeholder="Mặc định: 123456"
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
                    <option value="ADMIN">ADMIN</option>
                    <option value="SALES">SALES</option>
                    <option value="ACADEMIC">ACADEMIC</option>
                    <option value="ACCOUNTANT">ACCOUNTANT</option>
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
              <div><strong>Số dư ví:</strong> <span className="font-mono font-bold text-emerald-600">{Number(tutorDetailModal.tutor.walletBalance || 0).toLocaleString()} đ</span></div>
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
                          <img src={url} alt={label} className="max-h-full object-contain" />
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
                        📄 {ed.title || `Chứng chỉ #${idx + 1}`}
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
                  return (
                    <div
                      key={candId}
                      className={`p-4 border rounded-2xl flex items-center justify-between gap-3 ${
                        cand.hasApplied
                          ? 'bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-800 text-sm">{candName}</span>
                          {cand.hasApplied && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold border border-emerald-200">
                              ✅ Đã chủ động ứng tuyển lớp này
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {cand.qualification || cand.tutor?.qualification || cand.occupation || 'Gia sư đã duyệt'} | Điểm đánh giá: ⭐{' '}
                          {Number(cand.ratingAvg || cand.tutor?.ratingAvg || 5).toFixed(1)}
                        </div>
                        <div className="text-[11px] text-indigo-600 font-semibold mt-0.5">
                          Điểm phù hợp hệ thống: {cand.matchScore ?? 90} điểm
                          {cand.hasApplied && ' • Sẵn sàng nhận lớp & lịch học'}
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
              <button onClick={() => setClassDetailModal({ isOpen: false, classData: null, loading: false })} className="text-slate-400 hover:text-slate-600">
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
                        Thứ {sch.dayOfWeek === 1 ? 'Chủ Nhật' : sch.dayOfWeek} ({sch.slotStart} - {sch.slotEnd})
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
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Link Ảnh Biên Lai Chuyển Khoản (Bill URL)</label>
                <input
                  type="url"
                  placeholder="https://example.com/bill-transfer.png"
                  value={transferModal.receiptUrl}
                  onChange={(e) => setTransferModal(prev => ({ ...prev, receiptUrl: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                />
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
              <img src={previewImage.url} alt={previewImage.title} className="max-w-full max-h-[60vh] object-contain rounded-lg" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
