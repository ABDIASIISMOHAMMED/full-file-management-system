import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      login(response.data.user, response.data.token);

      if (response.data.user.role === 'super_admin') {
        navigate('/super-admin-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to sign in. Please check your email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="h-screen overflow-hidden flex flex-col bg-cover bg-center bg-no-repeat relative"
      style={{ backgroundImage: "url('/image.png')" }}>
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-slate-950/55" />

      {/* Main */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-3 min-h-0">
        <div className="w-full max-w-md">

          {/* Logo / Brand */}
          <div className="text-center mb-4">

            <div className="flex justify-center mb-2">
              <img
                src="/DocuVaultSecurityLogo.png"
                alt="DocuVault Security Logo"
                className="h-20 sm:h-24 w-auto max-w-[380px] object-contain drop-shadow-lg" />
            </div>

            <p className="mt-1 text-sm sm:text-base font-medium text-white">
              Secure Legal Document Management
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-white/40 shadow-2xl p-6 sm:p-7">

            <div className="mb-5">
              <h2 className="text-xl font-semibold text-slate-900">
                Welcome back
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Sign in to securely manage your legal documents.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-700 mb-2">
                
                  Email address
                </label>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        d="M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </span>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"/>
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Password
                </label>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor">
                    
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        d="M15 11V7a3 3 0 00-6 0v4m-2 0h10a2 2 0 012 2v6a2 2 0 01-2 2H7a2 2 0 01-2-2v-6a2 2 0 012-2z" />
                    </svg>
                  </span>

                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full pl-10 pr-16 py-3 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"/>

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-blue-600 hover:text-blue-700 transition"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {/* Forgot Password */}
              <div className="text-right">
                <Link
                  to="/forgot-password"
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                
                  Forgot Password?
                </Link>
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                  <p className="text-sm text-red-700">
                    {error}
                  </p>
                </div>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-xl shadow-lg shadow-blue-600/20 transition-all duration-200">
              
                {loading ? 'Signing in...' : 'Sign in →'}
              </button>
            </form>

            {/* Register Office Link */}
            <p className="mt-4 text-center text-sm text-slate-500">
              New office?{' '}
              <Link
                to="/register-office"
                className="font-medium text-blue-600 hover:text-blue-800">
              
                Register your office
              </Link>
            </p>

            {/* Security Note */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                🔒 Your documents are securely managed
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-blue-600/95 text-white shrink-0">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">

            <p>
              © 2026{' '}
              <span className="font-semibold">
                DocuVault
              </span>
              . All rights reserved.
            </p>

            <div className="flex items-center gap-5">
              <a
                href="#"
                className="hover:text-blue-100 transition">
              
                Facebook
              </a>

              <a
                href="#"
                className="hover:text-blue-100 transition">
              
                Instagram
              </a>

              <a
                href="#"
                className="hover:text-blue-100 transition">
              
                LinkedIn
              </a>

              <button
                type="button"
                onClick={() => setShowTerms(true)}
                className="hover:text-blue-100 transition">
              
                Terms
              </button>

              <button
                type="button"
                onClick={() => setShowPrivacy(true)}
                className="hover:text-blue-100 transition">
              
                Privacy
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* =========================
          TERMS OF SERVICE MODAL
      ========================== */}
      {showTerms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4 py-6">

          <div className="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-white shadow-2xl overflow-hidden">

            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-700 to-blue-600 text-white px-6 py-5 flex items-center justify-between">

              <div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                    📄
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">
                      Terms of Service
                    </h2>

                    <p className="text-xs text-blue-100 mt-1">
                      DocuVault Legal Document Management Platform
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowTerms(false)}
                aria-label="Close Terms"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white text-2xl transition"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="max-h-[calc(90vh-145px)] overflow-y-auto px-6 py-6">

              <div className="space-y-6 text-sm text-slate-600 leading-7">

                {/* Intro */}
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="text-blue-900">
                    These Terms of Service govern your use of DocuVault,
                    a secure document management platform designed for
                    legal offices, notary offices, and legal consulting
                    organizations.
                  </p>
                </div>

                {/* 1 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    1. Acceptance of Terms
                  </h3>

                  <p>
                    By registering an office, creating a user account, or
                    accessing DocuVault, you agree to comply with these
                    Terms of Service and use the platform only for lawful
                    and authorized business purposes.
                  </p>
                </section>

                {/* 2 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    2. Office and Account Registration
                  </h3>

                  <p>
                    Organizations are responsible for providing accurate
                    information during registration and for maintaining
                    the security of their office account.
                  </p>

                  <p className="mt-2">
                    Office administrators are responsible for managing
                    authorized users and assigning appropriate roles and
                    permissions.
                  </p>
                </section>

                {/* 3 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    3. User Accounts and Responsibilities
                  </h3>

                  <p>
                    Each user is responsible for protecting their login
                    credentials and for all activity performed through
                    their account.
                  </p>

                  <ul className="mt-2 list-disc pl-5 space-y-1">
                    <li>Keep your password confidential.</li>
                    <li>Do not share your account with unauthorized users.</li>
                    <li>Use only your assigned account.</li>
                    <li>Report suspected unauthorized access.</li>
                  </ul>
                </section>

                {/* 4 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    4. Documents and Stored Information
                  </h3>

                  <p>
                    DocuVault allows authorized organizations to store and
                    manage documents, client information, case information,
                    and related business records.
                  </p>

                  <p className="mt-2">
                    Organizations remain responsible for the content they
                    upload and for ensuring that they have the necessary
                    rights and authorization to store and process such
                    information.
                  </p>
                </section>

                {/* 5 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    5. Roles and Permissions
                  </h3>

                  <p>
                    DocuVault may provide role-based access controls to
                    help organizations control access to documents, clients,
                    cases, and other information.
                  </p>

                  <p className="mt-2">
                    Users must not attempt to bypass permissions, access
                    another user's account, or access information for which
                    they do not have authorization.
                  </p>
                </section>

                {/* 6 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    6. Prohibited Activities
                  </h3>

                  <ul className="list-disc pl-5 space-y-1">
                    <li>Unauthorized access to accounts or documents.</li>
                    <li>Attempting to bypass security controls.</li>
                    <li>Uploading malicious or unlawful content.</li>
                    <li>Using the platform for fraudulent activities.</li>
                    <li>Attempting to disrupt or compromise the service.</li>
                    <li>Misusing information obtained through the platform.</li>
                  </ul>
                </section>

                {/* 7 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    7. Security and Audit
                  </h3>

                  <p>
                    DocuVault is designed to support secure document
                    management and controlled access. Certain user or
                    security activities may be recorded for security,
                    auditing, troubleshooting, and accountability purposes.
                  </p>
                </section>

                {/* 8 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    8. Storage and Usage Limits
                  </h3>

                  <p>
                    Accounts may be subject to storage limits, quotas,
                    or other usage restrictions depending on the
                    organization's plan or configuration.
                  </p>
                </section>

                {/* 9 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    9. Account Suspension or Termination
                  </h3>

                  <p>
                    Access may be suspended or terminated where necessary
                    to protect the platform, its users, or stored information,
                    or where a user or organization violates these Terms.
                  </p>
                </section>

                {/* 10 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    10. Service Availability
                  </h3>

                  <p>
                    DocuVault aims to provide reliable access to the platform,
                    but continuous or uninterrupted availability cannot be
                    guaranteed. Maintenance, updates, technical problems,
                    or circumstances outside our control may temporarily
                    affect availability.
                  </p>
                </section>

                {/* 11 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    11. Changes to the Service
                  </h3>

                  <p>
                    DocuVault may modify, improve, or update platform
                    functionality, security features, and system
                    configurations when necessary.
                  </p>
                </section>

                {/* 12 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    12. Changes to These Terms
                  </h3>

                  <p>
                    These Terms may be updated from time to time. Updated
                    versions will be made available through the platform.
                    Continued use of DocuVault after an update indicates
                    acceptance of the revised Terms.
                  </p>
                </section>

                {/* Contact */}
                <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    Questions?
                  </h3>

                  <p>
                    For questions regarding these Terms of Service,
                    please contact the DocuVault administration or
                    support team.
                  </p>
                </section>

              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-200 px-6 py-4 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setShowTerms(false)}
                className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition">
              
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =========================
          PRIVACY POLICY MODAL
      ========================== */}
      {showPrivacy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4 py-6">

          <div className="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-white shadow-2xl overflow-hidden">

            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-700 to-blue-600 text-white px-6 py-5 flex items-center justify-between">

              <div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                    🔒
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">
                      Privacy Policy
                    </h2>

                    <p className="text-xs text-blue-100 mt-1">
                      Your privacy and information security matter to us
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPrivacy(false)}
                aria-label="Close Privacy Policy"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white text-2xl transition"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="max-h-[calc(90vh-145px)] overflow-y-auto px-6 py-6">

              <div className="space-y-6 text-sm text-slate-600 leading-7">

                {/* Intro */}
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="text-blue-900">
                    DocuVault is designed to help organizations securely
                    manage legal documents, clients, cases, users, and
                    related information. This Privacy Policy explains
                    how information may be collected, used, protected,
                    and managed through the platform.
                  </p>
                </div>

                {/* 1 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    1. Information We Collect
                  </h3>

                  <p>
                    Depending on how DocuVault is used, the platform may
                    process the following types of information:
                  </p>

                  <ul className="mt-2 list-disc pl-5 space-y-1">
                    <li>Office and organization information.</li>
                    <li>User names and email addresses.</li>
                    <li>Login and authentication information.</li>
                    <li>Client information entered by authorized users.</li>
                    <li>Case-related information.</li>
                    <li>Documents and files uploaded to the platform.</li>
                    <li>User activity and security information.</li>
                    <li>Information required to operate the service.</li>
                  </ul>
                </section>

                {/* 2 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    2. How We Use Information
                  </h3>

                  <ul className="list-disc pl-5 space-y-1">
                    <li>Provide document management services.</li>
                    <li>Authenticate users and manage accounts.</li>
                    <li>Manage offices and authorized users.</li>
                    <li>Control access according to assigned permissions.</li>
                    <li>Store and manage documents and related information.</li>
                    <li>Maintain platform security.</li>
                    <li>Detect and prevent unauthorized activity.</li>
                    <li>Provide technical support.</li>
                    <li>Improve reliability and functionality.</li>
                  </ul>
                </section>

                {/* 3 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    3. Documents, Clients, and Cases
                  </h3>

                  <p>
                    Documents, client information, and case information
                    stored through DocuVault are intended to remain
                    accessible only to authorized users according to
                    the permissions assigned by the organization.
                  </p>

                  <p className="mt-2">
                    Organizations are responsible for ensuring that they
                    have the appropriate authorization and legal basis to
                    store and process information entered into the platform.
                  </p>
                </section>

                {/* 4 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    4. User Roles and Access Control
                  </h3>

                  <p>
                    DocuVault may use role-based access controls to help
                    organizations restrict access to information.
                  </p>

                  <p className="mt-2">
                    Access may depend on the user's assigned role,
                    permissions, office membership, and other security
                    controls configured within the system.
                  </p>
                </section>

                {/* 5 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    5. Security
                  </h3>

                  <p>
                    We use reasonable technical and organizational measures
                    designed to protect information against unauthorized
                    access, alteration, disclosure, loss, or misuse.
                  </p>

                  <p className="mt-2">
                    However, no internet-based service can guarantee
                    absolute security.
                  </p>
                </section>

                {/* 6 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    6. Activity and Security Logs
                  </h3>

                  <p>
                    DocuVault may record certain activities and security
                    events to support auditing, troubleshooting,
                    accountability, and protection against unauthorized
                    activity.
                  </p>
                </section>

                {/* 7 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    7. Data Storage
                  </h3>

                  <p>
                    Information and uploaded documents may be stored using
                    infrastructure and services required to operate
                    DocuVault.
                  </p>

                  <p className="mt-2">
                    Access to stored information is intended to be limited
                    according to account permissions and applicable
                    security controls.
                  </p>
                </section>

                {/* 8 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    8. Third-Party Service Providers
                  </h3>

                  <p>
                    DocuVault may rely on trusted third-party infrastructure
                    or service providers for hosting, storage, authentication,
                    monitoring, communication, or other technical services.
                  </p>

                  <p className="mt-2">
                    Such providers may process information only as necessary
                    to provide the services required to operate the platform.
                  </p>
                </section>

                {/* 9 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    9. Data Retention
                  </h3>

                  <p>
                    Information may be retained for as long as necessary
                    to provide the service, maintain security, support
                    auditing, comply with applicable requirements, or
                    fulfill legitimate business purposes.
                  </p>
                </section>

                {/* 10 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    10. Data Deletion
                  </h3>

                  <p>
                    Organizations may request or manage deletion of
                    information according to their account configuration,
                    applicable policies, and applicable legal requirements.
                  </p>
                </section>

                {/* 11 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    11. User Responsibilities
                  </h3>

                  <ul className="list-disc pl-5 space-y-1">
                    <li>Protect login credentials.</li>
                    <li>Use authorized accounts only.</li>
                    <li>Assign appropriate permissions.</li>
                    <li>Report suspected security incidents.</li>
                    <li>Ensure uploaded information is authorized for use.</li>
                  </ul>
                </section>

                {/* 12 */}
                <section>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    12. Privacy Policy Changes
                  </h3>

                  <p>
                    This Privacy Policy may be updated from time to time
                    to reflect changes to the platform, security practices,
                    operational requirements, or applicable obligations.
                  </p>

                  <p className="mt-2">
                    The latest version will be made available through
                    DocuVault.
                  </p>
                </section>

                {/* Contact */}
                <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    Privacy Questions?
                  </h3>

                  <p>
                    If you have questions, concerns, or requests regarding
                    this Privacy Policy or information processed through
                    DocuVault, please contact the DocuVault administration
                    or support team.
                  </p>
                </section>

              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-200 px-6 py-4 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPrivacy(false)}
                className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default Login;