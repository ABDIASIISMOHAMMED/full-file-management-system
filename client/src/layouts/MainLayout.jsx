import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // User Roles
  const isSuperAdmin = user?.role === 'super_admin';
  const isOfficeAdmin = user?.role === 'office_admin';

  // Shared navigation style
  const linkClass = (path) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
      location.pathname === path
        ? 'bg-slate-800 text-white border border-slate-300'
        : 'text-slate-200 hover:bg-slate-700 hover:text-white'
    }`;

  // Close sidebar on mobile after navigation
  const handleLinkClick = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 overflow-hidden">

      {/* ========================================
          MOBILE OVERLAY
      ======================================== */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ========================================
          SIDEBAR
      ======================================== */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          w-64 bg-slate-900 text-white
          flex flex-col p-4 shrink-0
          transform transition-transform duration-300 ease-in-out
          lg:static lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >

        {/* ========================================
            LOGO
        ======================================== */}
        <div>
          <div className="flex items-center justify-between mb-8 px-2">

            <h3 className="text-2xl font-bold">
              DocuVault
            </h3>

            {/* Close Button - Mobile */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white"
              aria-label="Close menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

          </div>

          {/* ========================================
              NAVIGATION
          ======================================== */}
          <nav className="flex flex-col gap-1">

            {/* ========================================
                SUPER ADMIN NAVIGATION
            ======================================== */}
            {isSuperAdmin ? (
              <>
                <Link
                  to="/super-admin-dashboard"
                  className={linkClass('/super-admin-dashboard')}
                  onClick={handleLinkClick}
                >
                  {/* Dashboard Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-blue-400 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 13h8V3H3v10zm10 8h8V3h-8v18zM3 21h8v-6H3v6z"
                    />
                  </svg>

                  <span>Platform Dashboard</span>
                </Link>

                <Link
                  to="/offices"
                  className={linkClass('/offices')}
                  onClick={handleLinkClick}
                >
                  {/* Offices Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-emerald-400 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 21h18M5 21V5a2 2 0 012-2h10a2 2 0 012 2v16M9 7h2m-2 4h2m-2 4h2m4-8h2m-2 4h2m-2 4h2"
                    />
                  </svg>

                  <span>Offices</span>
                </Link>

                {/* Audit Logs */}
                <Link
                  to="/audit-logs"
                  className={linkClass('/audit-logs')}
                  onClick={handleLinkClick}
                >
                  {/* Audit Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-amber-400 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h6l4 4v12a2 2 0 01-2 2z"
                    />
                  </svg>

                  <span>Audit Logs</span>
                </Link>
              </>
            ) : (
              <>
                {/* ========================================
                    OFFICE USERS
                ======================================== */}

                <Link
                  to="/dashboard"
                  className={linkClass('/dashboard')}
                  onClick={handleLinkClick}
                >
                  {/* Dashboard */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-blue-400 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 13h8V3H3v10zm10 8h8V3h-8v18zM3 21h8v-6H3v6z"
                    />
                  </svg>

                  <span>Dashboard</span>
                </Link>

                <Link
                  to="/clients"
                  className={linkClass('/clients')}
                  onClick={handleLinkClick}
                >
                  {/* Clients */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-cyan-400 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2m6-8a4 4 0 100-8 4 4 0 000 8zm10 8v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
                    />
                  </svg>

                  <span>Clients</span>
                </Link>

                <Link
                  to="/cases"
                  className={linkClass('/cases')}
                  onClick={handleLinkClick}
                >
                  {/* Cases */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-violet-400 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5h6m-7 4h8m-8 4h8m-8 4h5M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2z"
                    />
                  </svg>

                  <span>Cases</span>
                </Link>

                <Link
                  to="/documents"
                  className={linkClass('/documents')}
                  onClick={handleLinkClick}
                >
                  {/* Documents */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-yellow-400 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 3h7l5 5v13H7a2 2 0 01-2-2V5a2 2 0 012-2z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14 3v6h5M9 13h6m-6 4h6"
                    />
                  </svg>

                  <span>Documents</span>
                </Link>

                {/* Staff
                    Office Admin only */}
                {isOfficeAdmin && (
                  <Link
                    to="/staff"
                    className={linkClass('/staff')}
                    onClick={handleLinkClick}
                  >
                    {/* Staff */}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5 text-pink-400 shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2m7-8a4 4 0 100-8 4 4 0 000 8zm7-1a3 3 0 100-6m4 15v-2a4 4 0 00-3-3.87"
                      />
                    </svg>

                    <span>Staff</span>
                  </Link>
                )}

                {/* Audit Logs
                    Office Admin only */}
                {isOfficeAdmin && (
                  <Link
                    to="/audit-logs"
                    className={linkClass('/audit-logs')}
                    onClick={handleLinkClick}
                  >
                    {/* Audit Logs */}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5 text-orange-400 shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h6l4 4v12a2 2 0 01-2 2z"
                      />
                    </svg>

                    <span>Audit Logs</span>
                  </Link>
                )}

                <Link
                  to="/profile"
                  className={linkClass('/profile')}
                  onClick={handleLinkClick}
                >
                  {/* Profile */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-indigo-400 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 6.75a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 21a7.5 7.5 0 0115 0"
                    />
                  </svg>

                  <span>My Profile</span>
                </Link>
              </>
            )}

          </nav>
        </div>

        {/* ========================================
            BOTTOM USER + LOGOUT
        ======================================== */}
        <div className="mt-auto pt-4 border-t border-slate-700">

          {/* User Information */}
          <div className="px-3 py-3 mb-2">
            <div className="flex items-center gap-3">

              {/* Avatar */}
              <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold shrink-0 shadow-sm">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>

              {/* User Details */}
              <div className="min-w-0">

                <p className="text-sm font-semibold text-white truncate">
                  {user?.name}
                </p>

                <p className="text-xs text-slate-400 truncate">
                  {user?.role}
                </p>

              </div>

            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-300 hover:bg-red-600 hover:text-white transition-colors font-medium"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6A2.25 2.25 0 005.25 5.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 12h9m0 0l-3-3m3 3l-3 3"
              />
            </svg>

            <span>Logout</span>
          </button>

        </div>
      </aside>

      {/* ========================================
          MAIN CONTENT
      ======================================== */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* ========================================
            HEADER
        ======================================== */}
        <header className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-white border-b border-slate-200 shadow-sm shrink-0">

          {/* Mobile Menu Button */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
            aria-label="Open menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          {/* Welcome Message */}
          <span className="text-slate-700 font-medium text-sm sm:text-base truncate">
            Welcome, {user?.name}
          </span>

          {/* User Role */}
          <span className="text-xs sm:text-sm text-slate-400 capitalize whitespace-nowrap">
            {user?.role?.replace('_', ' ')}
          </span>

        </header>

        {/* ========================================
            PAGE CONTENT
        ======================================== */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default MainLayout;