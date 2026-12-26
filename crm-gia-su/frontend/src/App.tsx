import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ProtectedRoute } from './components/ProtectedRoute';

const Login = lazy(() => import('./portals/auth/Login'));
const Register = lazy(() => import('./portals/auth/Register'));
const ForgotPassword = lazy(() => import('./portals/auth/ForgotPassword'));
const ProfileSelect = lazy(() => import('./portals/auth/ProfileSelect'));
const PortalSelector = lazy(() => import('./portals/shared/PortalSelector'));
const ClientPortal = lazy(() => import('./portals/client/ClientPortal'));
const TutorPortal = lazy(() => import('./portals/tutor/TutorPortal'));
const TutorProfile = lazy(() => import('./portals/tutor/TutorProfile'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const RequestTutor = lazy(() => import('./portals/client/RequestTutor'));
const MyChildren = lazy(() => import('./portals/client/MyChildren'));
const TutorJobs = lazy(() => import('./portals/tutor/TutorJobs'));
const TutorAttendance = lazy(() => import('./portals/tutor/TutorAttendance'));
const ParentClasses = lazy(() => import('./portals/client/ParentClasses'));
const ParentClassDetails = lazy(() => import('./portals/client/ParentClassDetails'));
const ParentAttendance = lazy(() => import('./portals/client/ParentAttendance'));
const LeavesManager = lazy(() => import('./portals/shared/LeavesManager'));
const AdminPortalWrapper = lazy(() => import('./portals/admin-crm/AdminPortalWrapper'));
const MyRequests = lazy(() => import('./portals/client/MyRequests'));
const TutorTransactions = lazy(() => import('./portals/tutor/TutorTransactions'));
const TutorReviews = lazy(() => import('./portals/tutor/TutorReviews'));
const TutorClasses = lazy(() => import('./portals/tutor/TutorClasses'));
const TutorClassDetails = lazy(() => import('./portals/tutor/TutorClassDetails'));

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#f8fafc] text-xs font-semibold text-slate-500">Đang tải...</div>}>
      <Routes>
        {/* 1. Trang giới thiệu Landing Page tại Root (/) */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/landing" element={<LandingPage />} />

        {/* 2. Đăng nhập & Đăng ký chung cho Phụ Huynh & Gia Sư */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* 3. Cổng Đăng nhập & Quản trị riêng biệt của Admin tại /admin */}
        <Route path="/admin" element={<AdminPortalWrapper />} />
        <Route path="/admin-crm" element={<AdminPortalWrapper />} />
        <Route path="/admin/tutors/:tutorId" element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminPortalWrapper />
          </ProtectedRoute>
        } />
        <Route path="/admin/requests/:requestId" element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminPortalWrapper />
          </ProtectedRoute>
        } />
        <Route path="/admin/requests/:requestId/candidates" element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminPortalWrapper />
          </ProtectedRoute>
        } />

        {/* Protected routes requiring login but no active profile (Profile selector itself) */}
        <Route path="/profile-select" element={
          <ProtectedRoute>
            <ProfileSelect />
          </ProtectedRoute>
        } />

        {/* Protected routes requiring login AND active profile */}
        <Route path="/portals" element={
          <ProtectedRoute>
            <PortalSelector />
          </ProtectedRoute>
        } />
        <Route path="/client" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <ClientPortal />
          </ProtectedRoute>
        } />
        <Route path="/client/request-tutor" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <RequestTutor />
          </ProtectedRoute>
        } />
        <Route path="/client/requests" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <MyRequests />
          </ProtectedRoute>
        } />
        <Route path="/client/requests/:requestId" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <MyRequests />
          </ProtectedRoute>
        } />
        <Route path="/client/requests/:requestId/edit" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <RequestTutor />
          </ProtectedRoute>
        } />
        <Route path="/client/children" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <MyChildren />
          </ProtectedRoute>
        } />
        <Route path="/client/children/new" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <MyChildren />
          </ProtectedRoute>
        } />
        <Route path="/client/children/:studentId/edit" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <MyChildren />
          </ProtectedRoute>
        } />
        <Route path="/client/classes" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <ParentClasses />
          </ProtectedRoute>
        } />
        <Route path="/client/classes/:id" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <ParentClassDetails />
          </ProtectedRoute>
        } />
        <Route path="/client/attendance" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <ParentAttendance forcedView="WEEKLY" />
          </ProtectedRoute>
        } />
        <Route path="/client/tuition" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <ParentAttendance forcedView="MONTHLY" />
          </ProtectedRoute>
        } />
        <Route path="/client/leaves" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <LeavesManager />
          </ProtectedRoute>
        } />
        <Route path="/tutor" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorPortal />
          </ProtectedRoute>
        } />
        <Route path="/tutor/profile" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorProfile />
          </ProtectedRoute>
        } />
        <Route path="/tutor/jobs" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorJobs mode="public" />
          </ProtectedRoute>
        } />
        <Route path="/tutor/applications" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorJobs mode="assigned" initialAppsView="submitted" />
          </ProtectedRoute>
        } />
        <Route path="/tutor/trials" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorJobs mode="assigned" initialAppsView="assigned" />
          </ProtectedRoute>
        } />
        <Route path="/tutor/attendance" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorAttendance forcedView="WEEKLY" />
          </ProtectedRoute>
        } />
        <Route path="/tutor/leaves" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <LeavesManager />
          </ProtectedRoute>
        } />
        <Route path="/tutor/deposits" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorTransactions initialTab="deposits" />
          </ProtectedRoute>
        } />
        <Route path="/tutor/refund-slips" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorTransactions initialTab="slips" />
          </ProtectedRoute>
        } />
        <Route path="/tutor/earnings" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorTransactions initialTab="earnings" />
          </ProtectedRoute>
        } />
        <Route path="/tutor/transactions" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorTransactions />
          </ProtectedRoute>
        } />
        <Route path="/tutor/reviews" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorReviews />
          </ProtectedRoute>
        } />
        <Route path="/tutor/classes" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorClasses />
          </ProtectedRoute>
        } />
        <Route path="/tutor/classes/:id" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorClassDetails />
          </ProtectedRoute>
        } />
      </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
