import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LogOut,
  User,
  LayoutDashboard,
  Users,
  BookOpen,
  Calendar,
  ClipboardList,
  PlusCircle,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Wallet,
  Star,
  UserCheck,
  Phone,
  Briefcase,
  Clock,
  FileText,
  Settings,
  Check,
  ShieldCheck,
  Mail,
  Home,
  KeyRound,
  Bell,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AnimatedStudyBackground from './AnimatedStudyBackground';
import ThemeToggle from './ThemeToggle';
import api from '../services/api';
import toast from 'react-hot-toast';

interface PageTemplateProps {
  title: string;
  subtitle?: string;
  badge?: string;
  colorClass?: string;
  children: React.ReactNode;
}

interface NavChildItem {
  label: string;
  path: string;
  matchFn?: (pathname: string, query: URLSearchParams) => boolean;
}

interface NavItem {
  id?: string;
  label: string;
  path?: string;
  icon: any;
  exact?: boolean;
  isHighlight?: boolean;
  children?: NavChildItem[];
}

interface NavSection {
  group: string;
  items: NavItem[];
}

export default function PageTemplate({ title, subtitle, badge, children }: PageTemplateProps) {
  const { activeProfile, logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isClientPortal = location.pathname.startsWith('/client');
  const isTutorPortal = location.pathname.startsWith('/tutor');
  const hasSidebar = isClientPortal || isTutorPortal;

  // Giữ trạng thái thu gọn sidebar cố định xuyên suốt khi chuyển chức năng
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sneat_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  // Dropdown menu tài khoản góc trên bên phải
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  // Modal Thông tin tài khoản & Đổi mật khẩu
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [changePwdModalOpen, setChangePwdModalOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdSaving, setPwdSaving] = useState(false);

  // Notification Bell
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; desc: string; link: string; tone: string; isDb?: boolean }>>([]);
  const notifRef = useRef<HTMLDivElement | null>(null);

  // Modal Hồ sơ gia đình (dùng cho Cổng Phụ Huynh ở mọi trang)
  const [familyModalOpen, setFamilyModalOpen] = useState(false);
  const [familyLoading, setFamilyLoading] = useState(false);
  const [familySaving, setFamilySaving] = useState(false);
  const [familyForm, setFamilyForm] = useState({
    fullName: '',
    email: '',
    address: '',
    district: '',
    province: '',
    occupation: '',
    contactTimePref: 'ANYTIME',
    preferredContactMethod: 'CALL',
    familyNotes: '',
  });

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sneat_sidebar_collapsed', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    setUserMenuOpen(false);
    setNotifOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!hasSidebar) return;
    let cancelled = false;
    const loadNotifs = async () => {
      const items: Array<{ id: string; title: string; desc: string; link: string; tone: string; isDb?: boolean }> = [];
      try {
        // Lấy thông báo chưa đọc từ bảng notifications trong DB
        const dbNotifRes = await api.get('/api/v1/notifications?limit=15').catch(() => null);
        const dbNotifs = Array.isArray(dbNotifRes?.data?.items) ? dbNotifRes.data.items : [];
        dbNotifs
          .filter((n: any) => !n.isRead)
          .forEach((n: any) => {
            items.push({
              id: n.id,
              title: n.title,
              desc: n.content,
              link: n.deepLink || (isClientPortal ? '/client' : '/tutor'),
              tone: 'indigo',
              isDb: true,
            });
          });

        if (isClientPortal) {
          const [reqsRes, leavesRes, clsRes] = await Promise.allSettled([
            api.get('/api/v1/tutor-requests/my'),
            api.get('/api/v1/leaves'),
            api.get('/api/v1/crm/parent/classes'),
          ]);
          const reqs = reqsRes.status === 'fulfilled' && Array.isArray(reqsRes.value.data) ? reqsRes.value.data : [];
          reqs.forEach((r: any) => {
            if (r.proposedTutorId && !r.clientApprovedAt && !r.depositPaid && r.status !== 'CANCELLED') {
              items.push({ id: `prop-${r.id}`, title: `Duyệt gia sư môn ${r.subject}`, desc: `GS ${r.proposedTutor?.fullName || ''} đang chờ bạn duyệt`, link: '/client/requests', tone: 'amber' });
            } else if (r.proposedTutorId && r.depositPaid && !r.trialScheduleClient && r.status !== 'CANCELLED') {
              items.push({ id: `sched-${r.id}`, title: `Chọn lịch dạy thử ${r.subject}`, desc: 'Gia sư đã xác nhận nhận lớp, mời bạn đề xuất lịch thử', link: '/client/requests', tone: 'indigo' });
            } else if (r.proposedTutorId && r.trialCompleted && r.clientTrialPassed === null && r.status !== 'CANCELLED' && r.status !== 'MATCHED') {
              items.push({ id: `eval-${r.id}`, title: `Đánh giá dạy thử ${r.subject}`, desc: 'Gia sư đã dạy thử xong, mời bạn đánh giá', link: '/client/requests', tone: 'emerald' });
            }
          });
          const tLeaves = leavesRes.status === 'fulfilled' ? leavesRes.value.data?.tutorLeaves || [] : [];
          tLeaves.filter((l: any) => l.status === 'PENDING').forEach((l: any) => {
            items.push({ id: `tl-${l.id}`, title: 'Gia sư xin nghỉ / dời lịch', desc: l.reason || 'Chờ bạn duyệt lịch bù', link: '/client/leaves', tone: 'sky' });
          });
          const clss = clsRes.status === 'fulfilled' && Array.isArray(clsRes.value.data) ? clsRes.value.data : [];
          const attCount = clss.reduce((sum: number, c: any) => sum + (c.sessions?.filter((s: any) => s.status === 'ATTENDED').length || 0), 0);
          if (attCount > 0) {
            items.push({ id: 'att-pend', title: `${attCount} buổi học chờ xác nhận`, desc: 'Kiểm tra nhật ký và xác nhận hoàn thành', link: '/client/attendance', tone: 'amber' });
          }
        } else if (isTutorPortal) {
          const [clsRes, assignedRes, leavesRes, slipRes] = await Promise.allSettled([
            api.get('/api/v1/crm/tutor/classes'),
            api.get('/api/v1/tutor-requests/assigned'),
            api.get('/api/v1/leaves'),
            api.get('/api/v1/finance/refund-slips/my'),
          ]);
          const clss = clsRes.status === 'fulfilled' && Array.isArray(clsRes.value.data) ? clsRes.value.data : [];
          clss.filter((c: any) => c.status === 'DEPOSIT').forEach((c: any) => {
            items.push({ id: `dep-${c.id}`, title: `Chờ nộp cọc lớp ${c.tutorRequest?.subject || ''}`, desc: 'Nộp cọc để mở khóa SĐT & địa chỉ phụ huynh', link: `/tutor/classes/${c.id}`, tone: 'amber' });
          });
          const assigned = assignedRes.status === 'fulfilled' && Array.isArray(assignedRes.value.data) ? assignedRes.value.data : [];
          assigned
            .filter((r: any) => r.status === 'CONSULTING' && Boolean(r.clientApprovedAt) && !r.depositPaid && !r.depositReceiptUrl)
            .forEach((r: any) => {
              items.push({
                id: `req-dep-${r.id}`,
                title: `Chờ nộp cọc lớp ${r.subject || ''}`,
                desc: 'Phụ huynh đã duyệt hồ sơ — tải bill cọc để mở khóa liên hệ',
                link: `/tutor/trials?detailId=${r.id}`,
                tone: 'amber',
              });
            });
          assigned
            .filter((r: any) => r.status === 'CONSULTING' && Boolean(r.depositPaid) && r.clientTrialPassed === true && r.tutorOfficialAccepted === null)
            .forEach((r: any) => {
              items.push({
                id: `req-off-${r.id}`,
                title: `Chờ chốt lớp chính thức ${r.subject || ''}`,
                desc: 'Phụ huynh đã đánh giá dạy thử ĐẠT — bấm xác nhận mở lớp',
                link: `/tutor/trials?detailId=${r.id}`,
                tone: 'emerald',
              });
            });
          const sLeaves = leavesRes.status === 'fulfilled' ? leavesRes.value.data?.studentLeaves || [] : [];
          sLeaves.filter((l: any) => l.status === 'PENDING').forEach((l: any) => {
            items.push({ id: `sl-${l.id}`, title: 'Học sinh xin nghỉ / học bù', desc: l.reason || 'Chờ bạn xác nhận lịch bù', link: '/tutor/leaves', tone: 'sky' });
          });
          const slips = slipRes.status === 'fulfilled' && Array.isArray(slipRes.value.data) ? slipRes.value.data : [];
          slips.filter((s: any) => s.status === 'TRANSFERRED').forEach((s: any) => {
            items.push({ id: `rf-${s.id}`, title: 'Đã chuyển tiền hoàn cọc', desc: `Mã GD: ${s.transferTxCode || s.transferRefCode || 'Đã chuyển'} • Xác nhận đã nhận`, link: '/tutor/refund-slips', tone: 'emerald' });
          });
        }
      } catch {
        // ignore notification fetch errors
      }
      if (!cancelled) setNotifications(items);
    };
    loadNotifs();
    return () => {
      cancelled = true;
    };
  }, [hasSidebar, isClientPortal, isTutorPortal, location.pathname]);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOut = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClickOut);
    return () => document.removeEventListener('mousedown', handleClickOut);
  }, [notifOpen]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [userMenuOpen]);

  const openFamilyModal = async () => {
    setUserMenuOpen(false);
    setFamilyModalOpen(true);
    setFamilyLoading(true);
    try {
      const res = await api.get('/api/v1/crm/parent/profile');
      const pData = res.data;
      setFamilyForm({
        fullName: pData?.fullName || activeProfile?.name || '',
        email: pData?.user?.email || user?.email || '',
        address: pData?.address || '',
        district: pData?.district || '',
        province: pData?.province || '',
        occupation: pData?.occupation || '',
        contactTimePref: pData?.contactTimePref || 'ANYTIME',
        preferredContactMethod: pData?.preferredContactMethod || 'CALL',
        familyNotes: pData?.familyNotes || '',
      });
    } catch {
      toast.error('Không thể tải hồ sơ gia đình');
    } finally {
      setFamilyLoading(false);
    }
  };

  const handleSaveFamilyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFamilySaving(true);
    try {
      await api.post('/api/v1/crm/parent/profile', familyForm);
      toast.success('Đã cập nhật hồ sơ gia đình!');
      setFamilyModalOpen(false);
      window.dispatchEvent(new Event('parent-profile-updated'));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật hồ sơ thất bại');
    } finally {
      setFamilySaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdForm.newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }
    setPwdSaving(true);
    try {
      const res = await api.post('/api/v1/auth/change-password', {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      toast.success(res.data?.message || 'Đổi mật khẩu thành công!');
      setChangePwdModalOpen(false);
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Đổi mật khẩu thất bại');
    } finally {
      setPwdSaving(false);
    }
  };

  // Helper check active link
  const queryParams = new URLSearchParams(location.search);
  const isActive = (path?: string, exact = false) => {
    if (!path) return false;
    if (exact) return location.pathname === path;
    return location.pathname === path || (path !== '/client' && path !== '/tutor' && location.pathname.startsWith(path));
  };
  const isChildActive = (child: NavChildItem) => {
    if (child.matchFn) return child.matchFn(location.pathname, queryParams);
    return location.pathname === child.path;
  };

  // 1. Phân hệ Phụ Huynh (Client Portal Navigation — chia mục con sổ xuống đồng bộ Admin & Gia sư)
  const clientNavSections: NavSection[] = [
    {
      group: 'TỔNG QUAN & GIA ĐÌNH',
      items: [
        { label: 'Tổng quan học tập', path: '/client', icon: LayoutDashboard, exact: true },
        { label: 'Quản lý hồ sơ con', path: '/client/children', icon: Users },
      ],
    },
    {
      group: 'HỌC TẬP',
      items: [
        {
          id: 'client-find',
          label: 'Tìm gia sư',
          icon: ClipboardList,
          children: [
            {
              label: 'Đăng tìm gia sư',
              path: '/client/request-tutor',
              matchFn: (p) => p === '/client/request-tutor' || p.endsWith('/edit'),
            },
            {
              label: 'Yêu cầu tìm gia sư',
              path: '/client/requests',
              matchFn: (p) => p === '/client/requests' || (p.startsWith('/client/requests/') && !p.endsWith('/edit')),
            },
          ],
        },
        {
          id: 'client-classes',
          label: 'Quản lý lớp học',
          icon: BookOpen,
          children: [
            {
              label: 'Danh sách lớp học',
              path: '/client/classes',
              matchFn: (p) => p === '/client/classes' || p.startsWith('/client/classes/'),
            },
            {
              label: 'Lịch học & Điểm danh',
              path: '/client/attendance',
              matchFn: (p, q) => p === '/client/attendance' && q.get('view') !== 'MONTHLY',
            },
            {
              label: 'Tổng hợp học phí tháng',
              path: '/client/tuition',
              matchFn: (p, q) => p === '/client/tuition' || (p === '/client/attendance' && q.get('view') === 'MONTHLY'),
            },
            {
              label: 'Đơn báo nghỉ & học bù',
              path: '/client/leaves',
              matchFn: (p) => p === '/client/leaves',
            },
          ],
        },
      ],
    },
  ];

  // 2. Phân hệ Gia Sư (Tutor Portal Navigation — phân mục con sổ xuống đồng bộ với Admin)
  const tutorNavSections: NavSection[] = [
    {
      group: 'TỔNG QUAN & HỒ SƠ',
      items: [
        { label: 'Tổng quan giảng dạy', path: '/tutor', icon: LayoutDashboard, exact: true },
        { label: 'Hồ sơ năng lực & KYC', path: '/tutor/profile', icon: UserCheck },
      ],
    },
    {
      group: 'GIẢNG DẠY',
      items: [
        {
          id: 'tutor-recruit',
          label: 'Nhận lớp',
          icon: Briefcase,
          children: [
            {
              label: 'Danh sách lớp tuyển',
              path: '/tutor/jobs',
              matchFn: (p) => p === '/tutor/jobs',
            },
            {
              label: 'Đơn đã ứng tuyển',
              path: '/tutor/applications',
              matchFn: (p, q) => p === '/tutor/applications' && q.get('view') !== 'assigned',
            },
            {
              label: 'Lớp được chọn & Dạy thử',
              path: '/tutor/trials',
              matchFn: (p, q) => p === '/tutor/trials' || (p === '/tutor/applications' && q.get('view') === 'assigned'),
            },
          ],
        },
        {
          id: 'tutor-teaching',
          label: 'Quản lý giảng dạy',
          icon: BookOpen,
          children: [
            {
              label: 'Lớp đang giảng dạy',
              path: '/tutor/classes',
              matchFn: (p) => p === '/tutor/classes' || p.startsWith('/tutor/classes/'),
            },
            {
              label: 'Lịch dạy & Điểm danh',
              path: '/tutor/attendance',
              matchFn: (p, q) => p === '/tutor/attendance' && q.get('tab') !== 'LEAVES',
            },
            {
              label: 'Quản lý dời lịch',
              path: '/tutor/leaves',
              matchFn: (p, q) => p === '/tutor/leaves' || (p === '/tutor/attendance' && q.get('tab') === 'LEAVES'),
            },
          ],
        },
      ],
    },
    {
      group: 'TÀI CHÍNH & ĐÁNH GIÁ',
      items: [
        {
          id: 'tutor-finance',
          label: 'Tài chính & Ký quỹ',
          icon: Wallet,
          children: [
            {
              label: 'Tiền cọc & Lịch sử ví',
              path: '/tutor/deposits',
              matchFn: (p, q) =>
                p === '/tutor/deposits' ||
                (p === '/tutor/transactions' && (!q.get('tab') || q.get('tab') === 'deposits' || q.get('tab') === 'history')),
            },
            {
              label: 'Phiếu hoàn cọc',
              path: '/tutor/refund-slips',
              matchFn: (p, q) => p === '/tutor/refund-slips' || (p === '/tutor/transactions' && q.get('tab') === 'slips'),
            },
            {
              label: 'Đối soát thu nhập tháng',
              path: '/tutor/earnings',
              matchFn: (p, q) => p === '/tutor/earnings' || (p === '/tutor/transactions' && q.get('tab') === 'earnings'),
            },
          ],
        },
        { label: 'Đánh giá từ phụ huynh', path: '/tutor/reviews', icon: Star },
      ],
    },
  ];

  const navSections = isClientPortal ? clientNavSections : tutorNavSections;

  // Trạng thái đóng/mở mục cha trên Sidebar (tự động mở nhóm chứa trang đang xem)
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    [...clientNavSections, ...tutorNavSections].forEach((sec) => {
      sec.items.forEach((it) => {
        if (it.id && it.children?.some((c) => isChildActive(c))) {
          initial[it.id] = true;
        }
      });
    });
    return initial;
  });

  useEffect(() => {
    if (!hasSidebar) return;
    const qp = new URLSearchParams(location.search);
    const activeSections = isClientPortal ? clientNavSections : tutorNavSections;
    setOpenMenus((prev) => {
      let changed = false;
      const next = { ...prev };
      activeSections.forEach((sec) => {
        sec.items.forEach((it) => {
          if (it.id && it.children?.some((c) => (c.matchFn ? c.matchFn(location.pathname, qp) : location.pathname === c.path))) {
            if (!next[it.id]) {
              next[it.id] = true;
              changed = true;
            }
          }
        });
      });
      return changed ? next : prev;
    });
  }, [hasSidebar, isClientPortal, location.pathname, location.search]);

  const roleDisplayName =
    user?.role === 'PARENT'
      ? 'Phụ huynh'
      : user?.role === 'TUTOR'
      ? 'Gia sư đối tác'
      : user?.role || 'Thành viên';

  // Fallback layout nếu không ở Client/Tutor portal
  if (!hasSidebar) {
    return (
      <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-700 flex flex-col selection:bg-indigo-500/20 selection:text-indigo-600 relative overflow-hidden">
        <AnimatedStudyBackground intensity="subtle" position="fixed" showIcons={true} />
        <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 px-6 py-3.5 shadow-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/portals" className="flex items-center gap-2.5 group">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-sm group-hover:bg-indigo-700 transition-colors">
                  E
                </div>
                <span className="text-base font-bold text-slate-800 tracking-tight hidden sm:inline">
                  EduMatch
                </span>
              </Link>
              <div className="h-5 w-[1px] bg-slate-200 mx-1 hidden sm:block" />
              <div className="flex flex-col justify-center">
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-semibold text-slate-800 leading-tight">{title}</h1>
                  {badge && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100/80 leading-normal">
                      {badge}
                    </span>
                  )}
                </div>
                {subtitle && <p className="text-xs text-slate-500 hidden md:block mt-0.5 leading-normal">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              {activeProfile && (
                <div className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-slate-200">
                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-semibold text-slate-800">{activeProfile.name}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-medium tracking-wider">
                      {activeProfile.subType || activeProfile.type}
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-semibold text-xs relative border border-indigo-100">
                    <User size={15} />
                    <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 border border-white rounded-full"></span>
                  </div>
                </div>
              )}

              <button
                onClick={logout}
                className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                title="Đăng xuất"
              >
                <LogOut size={17} />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8 relative z-10">{children}</main>

        <footer className="py-2.5 px-6 border-t border-slate-200/80 bg-white text-center text-[11px] text-slate-400 shrink-0">
          © 2026 EduMatch — Hệ thống CRM Kết nối & Quản lý Gia Sư
        </footer>
      </div>
    );
  }

  // --- APP SHELL SIDEBAR LAYOUT ---
  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans text-slate-700 overflow-hidden selection:bg-indigo-500/20 selection:text-indigo-600">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* 1. Fixed App Shell Sidebar */}
      <aside
        className={`
          print:hidden
          fixed inset-y-0 left-0 z-50 bg-white border-r border-slate-200/80 flex flex-col shrink-0 transition-all duration-200 ease-in-out
          lg:static lg:z-20
          ${mobileOpen ? 'translate-x-0 w-64 shadow-xl' : '-translate-x-full lg:translate-x-0'}
          ${collapsed ? 'lg:w-20' : 'lg:w-64'}
        `}
      >
        {/* Brand & Logo Header + Nút Thu Gọn Sidebar ở trên đầu */}
        <div
          className={`h-16 flex items-center border-b border-slate-100 shrink-0 ${
            collapsed ? 'justify-between px-2.5' : 'justify-between px-4 sm:px-5'
          }`}
        >
          <Link to={isClientPortal ? '/client' : '/tutor'} className="flex items-center gap-3 overflow-hidden group">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-base shadow-sm group-hover:bg-indigo-700 transition-colors shrink-0">
              E
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-base font-bold text-slate-800 tracking-tight leading-none truncate">
                  EduMatch
                </span>
                <span className="text-[10px] text-indigo-600 font-semibold tracking-wider uppercase mt-1 truncate">
                  {isClientPortal ? 'Phụ huynh' : 'Gia sư'}
                </span>
              </div>
            )}
          </Link>

          {/* Desktop Collapse / Expand Toggle ở ngay đầu sidebar */}
          <button
            type="button"
            onClick={toggleCollapsed}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer shrink-0"
            title={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Identity Pill in Sidebar (Hidden when collapsed) */}
        {!collapsed && (
          <div className="p-3.5 mx-3 mt-3 bg-slate-50 border border-slate-200/70 rounded-xl flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
              {activeProfile?.name ? activeProfile.name.slice(0, 2).toUpperCase() : 'PH'}
            </div>
            <div className="overflow-hidden min-w-0">
              <div className="text-xs font-semibold text-slate-800 truncate">
                {activeProfile?.name || 'Tài khoản Phụ Huynh'}
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>{isClientPortal ? 'Phụ huynh học sinh' : 'Gia sư đối tác'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Menu Links */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-5">
          {navSections.map((section, sIdx) => (
            <div key={sIdx} className="space-y-1">
              {!collapsed && (
                <div className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {section.group}
                </div>
              )}
              {section.items.map((item, iIdx) => {
                const IconComponent = item.icon;

                if (item.children && item.children.length > 0) {
                  const groupKey = item.id || `${sIdx}-${iIdx}`;
                  const hasActiveChild = item.children.some((c) => isChildActive(c));
                  const isExpanded = Boolean(openMenus[groupKey]);

                  return (
                    <div key={groupKey} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (collapsed) {
                            navigate(item.children![0].path);
                            setMobileOpen(false);
                          } else {
                            setOpenMenus((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
                          }
                        }}
                        title={collapsed ? item.label : undefined}
                        className={`
                          w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all group relative cursor-pointer
                          ${
                            hasActiveChild
                              ? 'bg-indigo-50 text-indigo-700 font-semibold'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }
                          ${collapsed ? 'justify-center px-0' : ''}
                        `}
                      >
                        <IconComponent
                          size={17}
                          className={`shrink-0 ${
                            hasActiveChild
                              ? 'text-indigo-600'
                              : 'text-slate-400 group-hover:text-slate-600'
                          }`}
                        />
                        {!collapsed && (
                          <>
                            <span className="truncate flex-1 text-left">{item.label}</span>
                            <ChevronDown
                              size={14}
                              className={`shrink-0 text-slate-400 transition-transform duration-150 ${
                                isExpanded ? 'rotate-180 text-indigo-500' : ''
                              }`}
                            />
                          </>
                        )}
                      </button>

                      {!collapsed && isExpanded && (
                        <div className="ml-4 pl-3 border-l border-slate-200/90 space-y-1">
                          {item.children.map((child, cIdx) => {
                            const childActive = isChildActive(child);
                            return (
                              <Link
                                key={cIdx}
                                to={child.path}
                                onClick={() => setMobileOpen(false)}
                                className={`
                                  flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all
                                  ${
                                    childActive
                                      ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                                  }
                                `}
                              >
                                <span className="truncate flex-1">{child.label}</span>
                                {childActive && <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0"></span>}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                const active = isActive(item.path, item.exact);
                return (
                  <Link
                    key={iIdx}
                    to={item.path || '#'}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all group relative
                      ${
                        active
                          ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                          : item.isHighlight
                          ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold border border-indigo-200/70'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }
                      ${collapsed ? 'justify-center px-0' : ''}
                    `}
                  >
                    <IconComponent
                      size={17}
                      className={`shrink-0 ${
                        active
                          ? 'text-white'
                          : item.isHighlight
                          ? 'text-indigo-600'
                          : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {active && !collapsed && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white"></span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Fixed Compact Sidebar Bottom Bar (Cố định theo mọi trang, không đổi theo chức năng) */}
        <div className="h-[42px] px-4 border-t border-slate-100 shrink-0 flex items-center justify-center text-[11px] text-slate-400 bg-slate-50/40">
          {collapsed ? (
            <span className="font-semibold text-slate-400">EM</span>
          ) : (
            <span className="truncate">EduMatch • Kết nối gia sư 1:1</span>
          )}
        </div>
      </aside>

      {/* 2. Main Content Canvas */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0 relative">
        <AnimatedStudyBackground intensity="subtle" position="absolute" showIcons={true} />
        {/* Top Header Navbar */}
        <header className="print:hidden h-16 shrink-0 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between shadow-sm z-20">
          {/* Left: Mobile Toggle & Page Info */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu size={20} />
            </button>

            <div className="flex flex-col justify-center min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold text-slate-800 leading-tight truncate">
                  {isClientPortal ? 'Cổng Học Tập Phụ Huynh' : 'Cổng Giảng Dạy Gia Sư'}
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100 shrink-0">
                  {isClientPortal ? 'Phụ Huynh' : 'Gia Sư'}
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden md:block truncate mt-0.5">
                {isClientPortal
                  ? 'Quản lý hồ sơ con, đăng yêu cầu tìm gia sư, theo dõi lịch học và đánh giá chất lượng'
                  : 'Quản lý hồ sơ năng lực, nhận lớp, lịch dạy điểm danh và đối soát thu nhập'}
              </p>
            </div>
          </div>

          {/* Right: Theme Toggle, Notification Bell & Interactive Account Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                title="Thông báo cần xử lý"
              >
                <Bell size={18} />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
                    {notifications.length > 9 ? '9+' : notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200/80 py-2 z-50 overflow-hidden">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Thông báo ({notifications.length})</span>
                    {notifications.some((n) => n.isDb) ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await api.patch('/api/v1/notifications/read-all').catch(() => {});
                          setNotifications((prev) => prev.filter((n) => !n.isDb));
                        }}
                        className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
                      >
                        Đọc tất cả
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400">Việc cần xử lý</span>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">Không có thông báo mới.</div>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          to={n.link}
                          onClick={async () => {
                            setNotifOpen(false);
                            if (n.isDb) {
                              await api.patch(`/api/v1/notifications/${n.id}/read`).catch(() => {});
                              setNotifications((prev) => prev.filter((item) => item.id !== n.id));
                            }
                          }}
                          className="block px-4 py-2.5 hover:bg-slate-50 transition-colors"
                        >
                          <div className="text-xs font-bold text-slate-800">{n.title}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.desc}</div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

          <div className="relative shrink-0" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200/80 transition-colors cursor-pointer"
            >
              <div className="text-right hidden sm:block">
                <div className="text-xs font-semibold text-slate-800 truncate max-w-[160px]">
                  {activeProfile?.name || 'Tài khoản người dùng'}
                </div>
                <div className="text-[10px] text-slate-400">{user?.phone || 'Chưa cập nhật SĐT'}</div>
              </div>

              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center font-bold text-xs relative">
                {activeProfile?.name ? activeProfile.name.slice(0, 2).toUpperCase() : 'U'}
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 border border-white rounded-full"></span>
              </div>

              <ChevronDown
                size={14}
                className={`text-slate-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {/* Dropdown Menu: Thông tin tài khoản, Hồ sơ gia đình, Đăng xuất */}
            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 text-left">
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <div className="text-xs font-bold text-slate-800 truncate">
                    {activeProfile?.name || 'Tài khoản người dùng'}
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center justify-between gap-2 mt-0.5">
                    <span>{user?.phone || 'Chưa có SĐT'}</span>
                    <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                      {roleDisplayName}
                    </span>
                  </div>
                </div>

                <div className="py-1.5 px-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      setAccountModalOpen(true);
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-700 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <User size={15} className="text-slate-400" />
                    <span>Thông tin tài khoản</span>
                  </button>

                  {isClientPortal && (
                    <button
                      type="button"
                      onClick={openFamilyModal}
                      className="w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-700 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Home size={15} className="text-slate-400" />
                      <span>Hồ sơ gia đình</span>
                    </button>
                  )}

                  {isTutorPortal && (
                    <Link
                      to="/tutor/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-700 flex items-center gap-2.5 transition-colors"
                    >
                      <UserCheck size={15} className="text-slate-400" />
                      <span>Hồ sơ năng lực & KYC</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                      setChangePwdModalOpen(true);
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-700 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <KeyRound size={15} className="text-slate-400" />
                    <span>Đổi mật khẩu</span>
                  </button>
                </div>

                <div className="border-t border-slate-100 mt-1 pt-1.5 px-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <LogOut size={15} />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          </div>
        </header>

        {/* 3. Scrollable Work Area (Không overflow-x để giữ bố cục/footer cố định) */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-7 relative z-10">
          <div className="max-w-7xl mx-auto w-full min-w-0">{children}</div>
        </main>

        {/* Fixed Global Footer */}
        <footer className="print:hidden h-[42px] px-6 border-t border-slate-200/80 bg-white flex items-center justify-center text-[11px] text-slate-400 shrink-0 relative z-20">
          © 2026 DATN CRM Gia Sư — Hệ thống Kết nối & Quản lý Học Tập
        </footer>
      </div>

      {/* Modal: Thông tin tài khoản */}
      {accountModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100">
            <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm shrink-0">
                  {activeProfile?.name ? activeProfile.name.slice(0, 2).toUpperCase() : 'U'}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-800">Thông Tin Tài Khoản</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Chi tiết phiên đăng nhập hiện tại</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAccountModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-500 inline-flex items-center gap-1.5">
                  <User size={14} className="text-indigo-500" /> Tên hiển thị
                </span>
                <span className="font-bold text-slate-800">{activeProfile?.name || 'Chưa cập nhật'}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-500 inline-flex items-center gap-1.5">
                  <Phone size={14} className="text-indigo-500" /> Số điện thoại
                </span>
                <span className="font-semibold text-slate-800">{user?.phone || 'Chưa cập nhật'}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-500 inline-flex items-center gap-1.5">
                  <Mail size={14} className="text-indigo-500" /> Email
                </span>
                <span className="font-medium text-slate-700">{user?.email || 'Chưa liên kết'}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-500 inline-flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-indigo-500" /> Vai trò
                </span>
                <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-[11px]">
                  {roleDisplayName}
                </span>
              </div>
            </div>

            <div className="px-6 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setAccountModalOpen(false)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Hồ Sơ Gia Đình (có thể mở ở mọi trang của Cổng Phụ Huynh) */}
      {familyModalOpen && (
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
                type="button"
                onClick={() => setFamilyModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {familyLoading ? (
              <div className="p-10 text-center text-xs text-slate-500">Đang tải hồ sơ gia đình...</div>
            ) : (
              <form onSubmit={handleSaveFamilyProfile} className="p-6 overflow-y-auto space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1.5">
                      <User size={13} className="text-indigo-500" />
                      <span>Họ và Tên Phụ Huynh *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={familyForm.fullName}
                      onChange={(e) => setFamilyForm({ ...familyForm, fullName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1.5">
                      <Mail size={13} className="text-indigo-500" />
                      <span>Email liên hệ</span>
                    </label>
                    <input
                      type="email"
                      placeholder="VD: phuhuynh@gmail.com"
                      value={familyForm.email}
                      onChange={(e) => setFamilyForm({ ...familyForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1.5">
                      <Phone size={13} className="text-indigo-500" />
                      <span>Kênh Liên Hệ Ưu Tiên</span>
                    </label>
                    <select
                      value={familyForm.preferredContactMethod}
                      onChange={(e) => setFamilyForm({ ...familyForm, preferredContactMethod: e.target.value })}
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
                      value={familyForm.contactTimePref}
                      onChange={(e) => setFamilyForm({ ...familyForm, contactTimePref: e.target.value })}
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
                    value={familyForm.occupation}
                    onChange={(e) => setFamilyForm({ ...familyForm, occupation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none"
                  />
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Địa Chỉ Chi Tiết *</label>
                    <input
                      type="text"
                      required
                      value={familyForm.address}
                      onChange={(e) => setFamilyForm({ ...familyForm, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">Quận / Huyện *</label>
                      <input
                        type="text"
                        required
                        value={familyForm.district}
                        onChange={(e) => setFamilyForm({ ...familyForm, district: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">Tỉnh / Thành Phố *</label>
                      <input
                        type="text"
                        required
                        value={familyForm.province}
                        onChange={(e) => setFamilyForm({ ...familyForm, province: e.target.value })}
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
                    value={familyForm.familyNotes}
                    onChange={(e) => setFamilyForm({ ...familyForm, familyNotes: e.target.value })}
                    className="w-full p-3 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setFamilyModalOpen(false)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 font-semibold rounded-xl cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={familySaving}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Check size={14} />
                    <span>{familySaving ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL ĐỔI MẬT KHẨU */}
      {changePwdModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <KeyRound size={17} className="text-indigo-600" />
                <span>Đổi mật khẩu</span>
              </h3>
              <button
                type="button"
                onClick={() => setChangePwdModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mật khẩu hiện tại *</label>
                <input
                  type="password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mật khẩu mới (≥ 6 ký tự) *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Xác nhận mật khẩu mới *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwdForm.confirmPassword}
                  onChange={(e) => setPwdForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setChangePwdModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={pwdSaving}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {pwdSaving ? 'Đang lưu...' : 'Cập nhật mật khẩu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
