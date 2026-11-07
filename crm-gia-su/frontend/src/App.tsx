import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './portals/auth/Login';
import Register from './portals/auth/Register';
import ForgotPassword from './portals/auth/ForgotPassword';
import ProfileSelect from './portals/auth/ProfileSelect';
import { ProtectedRoute } from './components/ProtectedRoute';
import PortalSelector from './portals/shared/PortalSelector';
import ClientPortal from './portals/client/ClientPortal';
import TutorPortal from './portals/tutor/TutorPortal';
import TutorProfile from './portals/tutor/TutorProfile';
import LandingPage from './pages/LandingPage';
import RequestTutor from './portals/client/RequestTutor';
import MyChildren from './portals/client/MyChildren';
import TutorJobs from './portals/tutor/TutorJobs';
import SalesMatching from './portals/admin-crm/SalesMatching';
import TutorAttendance from './portals/tutor/TutorAttendance';
import ParentAttendance from './portals/client/ParentAttendance';
import AcademicDisputes from './portals/admin-crm/AcademicDisputes';
import LeavesManager from './portals/shared/LeavesManager';
import AdminCRM from './portals/admin-crm/AdminCRM';
import AdminPortalWrapper from './portals/admin-crm/AdminPortalWrapper';
import MyRequests from './portals/client/MyRequests';
import TutorTransactions from './portals/tutor/TutorTransactions';
import TutorReviews from './portals/tutor/TutorReviews';
import TutorClassDetails from './portals/tutor/TutorClassDetails';

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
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
          <ProtectedRoute allowedRoles={['PARENT', 'STUDENT']}>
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
        <Route path="/client/children" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <MyChildren />
          </ProtectedRoute>
        } />
        <Route path="/client/attendance" element={
          <ProtectedRoute allowedRoles={['PARENT']}>
            <ParentAttendance />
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
            <TutorJobs />
          </ProtectedRoute>
        } />
        <Route path="/tutor/attendance" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorAttendance />
          </ProtectedRoute>
        } />
        <Route path="/tutor/leaves" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <LeavesManager />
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
        <Route path="/tutor/classes/:id" element={
          <ProtectedRoute allowedRoles={['TUTOR']}>
            <TutorClassDetails />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
