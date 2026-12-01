
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import MainLayout from './layouts/MainLayout';

// Public Pages
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import RegisterOffice from './pages/RegisterOffice';

// Office Pages
import Dashboard from './pages/Dashboard';
import DashboardHome from './pages/DashboardHome';
import Clients from './pages/Clients';
import Cases from './pages/Cases';
import Documents from './pages/Documents';
import DocumentVersions from './pages/DocumentVersions';
import CreateClient from './pages/CreateClient';
import CreateCase from './pages/CreateCase';
import EditClient from './pages/EditClient';
import EditCase from './pages/EditCase';
import Staff from './pages/Staff';
import EditStaff from './pages/EditStaff';
import Profile from './pages/Profile';

// Super Admin Pages
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import Offices from './pages/Offices';
import EditOffice from './pages/EditOffice';

// Shared / Admin
import AuditLogs from './pages/AuditLogs';

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* ========================================
                PUBLIC ROUTES
            ======================================== */}

            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />

            {/* Register Office - Public Route */}
            <Route
              path="/register-office"
              element={<RegisterOffice />}
            />

            {/* Forgot Password */}
            <Route
              path="/forgot-password"
              element={<ForgotPassword />}
            />

            {/* Reset Password */}
            <Route
              path="/reset-password/:token"
              element={<ResetPassword />}
            />

            {/* ========================================
                PROTECTED ROUTES
                User must be authenticated
            ======================================== */}

            <Route
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              {/* ========================================
                  OFFICE DASHBOARD
                  Roles: office_admin, staff
              ======================================== */}

              <Route
                path="/dashboard"
                element={
                  <RoleRoute allowedRoles={['office_admin', 'staff']}>
                    <DashboardHome />
                  </RoleRoute>
                }
              />

              {/* ========================================
                  CLIENTS
              ======================================== */}

              <Route
                path="/clients"
                element={
                  <RoleRoute allowedRoles={['office_admin', 'staff']}>
                    <Clients />
                  </RoleRoute>
                }
              />

              <Route
                path="/create-client"
                element={
                  <RoleRoute allowedRoles={['office_admin', 'staff']}>
                    <CreateClient />
                  </RoleRoute>
                }
              />

              <Route
                path="/edit-client/:id"
                element={
                  <RoleRoute allowedRoles={['office_admin', 'staff']}>
                    <EditClient />
                  </RoleRoute>
                }
              />

              {/* ========================================
                  CASES
              ======================================== */}

              <Route
                path="/cases"
                element={
                  <RoleRoute allowedRoles={['office_admin', 'staff']}>
                    <Cases />
                  </RoleRoute>
                }
              />

              <Route
                path="/create-case"
                element={
                  <RoleRoute allowedRoles={['office_admin', 'staff']}>
                    <CreateCase />
                  </RoleRoute>
                }
              />

              <Route
                path="/edit-case/:id"
                element={
                  <RoleRoute allowedRoles={['office_admin', 'staff']}>
                    <EditCase />
                  </RoleRoute>
                }
              />

              {/* ========================================
                  DOCUMENTS
              ======================================== */}

              <Route
                path="/documents"
                element={
                  <RoleRoute allowedRoles={['office_admin', 'staff']}>
                    <Documents />
                  </RoleRoute>
                }
              />

              <Route
                path="/documents/:id/versions"
                element={
                  <RoleRoute allowedRoles={['office_admin', 'staff']}>
                    <DocumentVersions />
                  </RoleRoute>
                }
              />

              {/* ========================================
                  STAFF MANAGEMENT
                  Role: office_admin
              ======================================== */}

              <Route
                path="/staff"
                element={
                  <RoleRoute allowedRoles={['office_admin']}>
                    <Staff />
                  </RoleRoute>
                }
              />

              <Route
                path="/edit-staff/:id"
                element={
                  <RoleRoute allowedRoles={['office_admin']}>
                    <EditStaff />
                  </RoleRoute>
                }
              />

              {/* ========================================
                  PROFILE
                  Roles: office_admin, staff
              ======================================== */}

              <Route
                path="/profile"
                element={
                  <RoleRoute allowedRoles={['office_admin', 'staff']}>
                    <Profile />
                  </RoleRoute>
                }
              />

              {/* ========================================
                  AUDIT LOGS
                  Roles: super_admin, office_admin
              ======================================== */}

              <Route
                path="/audit-logs"
                element={
                  <RoleRoute
                    allowedRoles={['super_admin', 'office_admin']}
                  >
                    <AuditLogs />
                  </RoleRoute>
                }
              />

              {/* ========================================
                  SUPER ADMIN
                  Role: super_admin
              ======================================== */}

              <Route
                path="/super-admin-dashboard"
                element={
                  <RoleRoute allowedRoles={['super_admin']}>
                    <SuperAdminDashboard />
                  </RoleRoute>
                }
              />

              <Route
                path="/offices"
                element={
                  <RoleRoute allowedRoles={['super_admin']}>
                    <Offices />
                  </RoleRoute>
                }
              />

              <Route
                path="/edit-office/:id"
                element={
                  <RoleRoute allowedRoles={['super_admin']}>
                    <EditOffice />
                  </RoleRoute>
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
