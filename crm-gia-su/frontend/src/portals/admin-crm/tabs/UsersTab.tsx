import React from 'react';
import {
  Users,
  RefreshCw,
  Plus,
  Search,
  RotateCcw,
  Edit,
  Lock,
  Unlock,
  GraduationCap,
  Star,
  Eye,
} from 'lucide-react';
import { formatDate } from '../../../utils/date';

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

export interface UsersTabProps {
  loading: boolean;
  userSubTab: 'all' | 'tutors' | 'parents' | 'staff';
  setUserSubTab: (sub: 'all' | 'tutors' | 'parents' | 'staff') => void;
  searchQuery: string;
  handleSearchChange: (val: string) => void;
  userStatusFilter: string;
  setUserStatusFilter: (val: string) => void;
  filteredUsers: any[];
  paginatedUsers: any[];
  userPage: number;
  totalUserPages: number;
  setUserPage: (p: number) => void;
  filteredTutors: any[];
  paginatedTutors: any[];
  tutorPage: number;
  totalTutorPages: number;
  setTutorPage: (p: number) => void;
  filteredParents: any[];
  paginatedParents: any[];
  parentPage: number;
  totalParentPages: number;
  setParentPage: (p: number) => void;
  fetchUsers: () => void;
  fetchTutors: () => void;
  fetchParents: () => void;
  handleOpenAddUser: (role: 'TUTOR' | 'PARENT') => void;
  handleOpenEditUser: (item: any, role: string) => void;
  handleOpenLockModal: (userObj: any, name: string, isTutor: boolean) => void;
  handleUnlockUser: (userId: string, name: string) => void;
  onNavigateTutor: (tutorId: string) => void;
  renderPagination: (
    current: number,
    totalPages: number,
    totalItems: number,
    setPage: (p: number) => void,
  ) => React.ReactNode;
}

export default function UsersTab(props: UsersTabProps) {
  const {
    loading,
    userSubTab,
    setUserSubTab,
    searchQuery,
    handleSearchChange,
    userStatusFilter,
    setUserStatusFilter,
    filteredUsers,
    paginatedUsers,
    userPage,
    totalUserPages,
    setUserPage,
    filteredTutors,
    paginatedTutors,
    tutorPage,
    totalTutorPages,
    setTutorPage,
    filteredParents,
    paginatedParents,
    parentPage,
    totalParentPages,
    setParentPage,
    fetchUsers,
    fetchTutors,
    fetchParents,
    handleOpenAddUser,
    handleOpenEditUser,
    handleOpenLockModal,
    handleUnlockUser,
    onNavigateTutor,
    renderPagination,
  } = props;

  const effectiveUserSubTab = userSubTab === 'staff' ? 'all' : userSubTab;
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

      {/* Thanh tìm kiếm & lọc */}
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

      {/* Table View: All Users */}
      {effectiveUserSubTab === 'all' ? (
        paginatedUsers.length === 0 ? (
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
                  {paginatedUsers.map((u) => {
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
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              !isLocked
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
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
            {renderPagination(userPage, totalUserPages, filteredUsers.length, setUserPage)}
          </div>
        )
      ) : userSubTab === 'tutors' ? (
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
                            onClick={() => onNavigateTutor(t.id)}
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
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                              t.tutorType === 'TEACHER'
                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                : 'bg-sky-50 text-sky-700 border-sky-200'
                            }`}
                          >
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
                              onClick={() => onNavigateTutor(t.id)}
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
      ) : /* Table View: Parents */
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
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            !isLocked
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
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
      )}
    </div>
  );
}
