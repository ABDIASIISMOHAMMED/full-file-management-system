import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { getErrorMessage } from '../utils/errorHelpers';

function RegisterOffice() {
  const [officeName, setOfficeName] = useState('');
  const [officeType, setOfficeType] = useState('legal');
  const [adminName, setAdminName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const inputClass = 'w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';
  const labelClass = 'block text-sm font-medium text-slate-600 mb-1';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register-office', { officeName, officeType, adminName, email, password });
      setSubmitted(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-md border border-slate-100">
        {submitted ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
              ✓
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Registration received</h2>
            <p className="text-sm text-slate-500 mb-6">
              Your office <span className="font-medium text-slate-700">{officeName}</span> is waiting for approval.
              You will be able to sign in as soon as it is approved.
            </p>
            <Link to="/login" className="text-sm font-medium text-blue-600 hover:text-blue-800">
              ← Back to Login
            </Link>
          </div>): (
          <>
            <h2 className="text-2xl font-bold text-slate-800 mb-1">Register your office</h2>
            <p className="text-sm text-slate-500 mb-6">
              Apply to use DocuVault. A platform administrator will review your request.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className={labelClass}>Office name</label>
                <input value={officeName} onChange={(e) => setOfficeName(e.target.value)} required className={inputClass} />
              </div>

              <div>
                <label className={labelClass}>Office type</label>
                <select value={officeType} onChange={(e) => setOfficeType(e.target.value)} className={inputClass}>
                  <option value="notary">Notary</option>
                  <option value="legal">Legal</option>
                  <option value="law_firm">Law Firm</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Your full name</label>
                <input value={adminName} onChange={(e) => setAdminName(e.target.value)} required className={inputClass} />
              </div>

              <div>
                <label className={labelClass}>Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
              </div>

              <div>
                <label className={labelClass}>Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className={inputClass} />
              </div>

              <div>
                <label className={labelClass}>Confirm password</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className={inputClass} />
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
              
                {loading ? 'Submitting...' : 'Submit registration'}
              </button>

              <Link to="/login" className="text-center text-sm text-slate-500 hover:text-slate-700">
                Already approved? Sign in
              </Link>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default RegisterOffice;