import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import BackButton from '../components/BackButton';

const planQuotaGB = { basic: 50, professional: 100, enterprise: 200 };

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  active: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
  suspended: 'bg-slate-100 text-slate-600',
};

const statusRank = { pending: 0, active: 1, suspended: 2, rejected: 3 };

const Sep = () => <span className="mx-2 text-slate-300">|</span>;

function Offices() {
  const { showToast } = useToast();
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [officeName, setOfficeName] = useState('');
  const [officeType, setOfficeType] = useState('legal');
  const [subscriptionPlan, setSubscriptionPlan] = useState('basic');
  const [storageQuotaGB, setStorageQuotaGB] = useState(planQuotaGB.basic);
  const [officeError, setOfficeError] = useState('');

  const [adminOfficeId, setAdminOfficeId] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');

  const fetchOffices = async () => {
    setLoading(true);
    try {
      const response = await api.get('/offices');
      setOffices(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load offices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffices();
  }, []);

  const handlePlanChange = (plan) => {
    setSubscriptionPlan(plan);
    setStorageQuotaGB(planQuotaGB[plan]);
  };

  const handleCreateOffice = async (e) => {
    e.preventDefault();
    setOfficeError('');
    try {
      await api.post('/offices', {
        name: officeName,
        officeType,
        subscriptionPlan,
        storageQuotaMB: storageQuotaGB * 1024,
      });
      showToast('Office created');
      setOfficeName('');
      setSubscriptionPlan('basic');
      setStorageQuotaGB(planQuotaGB.basic);
      fetchOffices();
    } catch (err) {
      setOfficeError(err.response?.data?.message || 'Failed to create office');
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setAdminError('');
    try {
      await api.post('/users/office-admin', {
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        officeId: adminOfficeId,
      });
      showToast('Office Admin created');
      setAdminName('');
      setAdminEmail('');
      setAdminPassword('');
      setAdminOfficeId('');
    } catch (err) {
      setAdminError(err.response?.data?.message || 'Failed to create admin');
    }
  };

  const handleApprove = async (id, name) => {
    if (!window.confirm(`Approve "${name}"? Its admin will be able to sign in immediately.`)) return;
    try {
      await api.put(`/offices/${id}/approve`);
      showToast('Office approved');
      fetchOffices();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to approve office', 'error');
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Reason for rejecting this registration (required):');
    if (reason === null) return;
    if (!reason.trim()) {
      showToast('A rejection reason is required', 'error');
      return;
    }
    try {
      await api.put(`/offices/${id}/reject`, { reason });
      showToast('Registration rejected');
      fetchOffices();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to reject registration', 'error');
    }
  };

  const handleSuspend = async (id) => {
    if (!window.confirm('Suspend this office?')) return;
    try {
      await api.put(`/offices/${id}/suspend`);
      showToast('Office suspended');
      fetchOffices();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to suspend office', 'error');
    }
  };

  const handleActivate = async (id) => {
    try {
      await api.put(`/offices/${id}/activate`);
      showToast('Office activated');
      fetchOffices();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to activate office', 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Permanently delete "${name}"? This will NOT remove its Clients, Cases, or Documents from the database — only the Office record itself. This cannot be undone.`)) return;
    try {
      await api.delete(`/offices/${id}`);
      showToast('Office permanently deleted');
      fetchOffices();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete office', 'error');
    }
  };

  const inputClass = "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

  if (loading) return <p className="text-slate-500">Loading...</p>;
  if (error) return <p className="text-red-600 bg-red-50 px-4 py-3 rounded-lg">{error}</p>;

  const pendingCount = offices.filter((o) => o.status === 'pending').length;
  const sortedOffices = [...offices].sort(
    (a, b) => (statusRank[a.status] ?? 9) - (statusRank[b.status] ?? 9)
  );
  // Pending/rejected offices already have their own admin from registration
  const adminEligibleOffices = offices.filter((o) => o.status === 'active' || o.status === 'suspended');

  return (
    <div>
      <BackButton to="/super-admin-dashboard" />
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Offices</h2>

      {pendingCount > 0 && (
        <div className="mb-6 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {pendingCount} office registration{pendingCount !== 1 ? 's' : ''} waiting for your approval
        </div>
      )}

      <form onSubmit={handleCreateOffice} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <h4 className="font-semibold text-slate-700 mb-4">Create Office</h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <input
            placeholder="Office Name"
            value={officeName}
            onChange={(e) => setOfficeName(e.target.value)}
            required
            className={inputClass} />

          <select value={officeType} onChange={(e) => setOfficeType(e.target.value)} className={inputClass}>
            <option value="notary">Notary</option>
            <option value="legal">Legal</option>
            <option value="law_firm">Law Firm</option>
            <option value="other">Other</option>
          </select>

          <select value={subscriptionPlan} onChange={(e) => handlePlanChange(e.target.value)} className={inputClass}>
            <option value="basic">Basic (50 GB)</option>
            <option value="professional">Professional (100 GB)</option>
            <option value="enterprise">Enterprise (200 GB)</option>
          </select>

          <input
            type="number"
            placeholder="Storage Quota (GB)"
            value={storageQuotaGB}
            onChange={(e) => setStorageQuotaGB(Number(e.target.value))}
            className={inputClass} />
        </div>

        {officeError && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-3">{officeError}</p>}

        <button type="submit" className="px-5 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
          Create Office
        </button>
      </form>

      <form onSubmit={handleCreateAdmin} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <h4 className="font-semibold text-slate-700 mb-4">Create Office Admin</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <select value={adminOfficeId} onChange={(e) => setAdminOfficeId(e.target.value)} required className={inputClass}>
            <option value="">-- Select an office --</option>
            {adminEligibleOffices.map((office) => (
              <option key={office._id} value={office._id}>{office.name}</option>
            ))}
          </select>
          <input placeholder="Admin Name" value={adminName} onChange={(e) => setAdminName(e.target.value)} required className={inputClass} />
          <input type="email" placeholder="Admin Email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} required className={inputClass} />
          <input type="password" placeholder="Password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} required className={inputClass} />
        </div>
        {adminError && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-3">{adminError}</p>}
        <button type="submit" className="px-5 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
          Create Admin
        </button>
      </form>

      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {['Name', 'Type', 'Status', 'Plan', 'Quota (GB)', 'Created', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedOffices.length === 0 ? (
              <tr><td colSpan="7" className="px-4 py-6 text-center text-slate-400">No offices found</td></tr>
            ) : (
              sortedOffices.map((office) => (
                <tr key={office._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm text-slate-700">{office.name}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{office.officeType}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyles[office.status] || 'bg-slate-100 text-slate-600'}`}>
                      {office.status}
                    </span>
                    {office.status === 'rejected' && office.rejectionReason && (
                      <p className="mt-1 max-w-[200px] truncate text-xs text-red-500" title={office.rejectionReason}>
                        {office.rejectionReason}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">{office.subscriptionPlan}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{(office.storageQuotaMB / 1024).toFixed(0)}</td>
                  <td className="px-4 py-3 text-sm text-slate-500">{new Date(office.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-sm whitespace-nowrap">
                    {office.status === 'pending' && (
                      <>
                        <button onClick={() => handleApprove(office._id, office.name)} className="text-emerald-600 hover:text-emerald-800 font-medium">Approve</button>
                        <Sep />
                        <button onClick={() => handleReject(office._id)} className="text-amber-600 hover:text-amber-700 font-medium">Reject</button>
                      </>
                    )}

                    {office.status === 'rejected' && (
                      <>
                        <button onClick={() => handleApprove(office._id, office.name)} className="text-emerald-600 hover:text-emerald-800 font-medium">Approve</button>
                        <Sep />
                        <button onClick={() => handleDelete(office._id, office.name)} className="text-red-700 hover:text-red-900 font-medium">Delete</button>
                      </>
                    )}

                    {(office.status === 'active' || office.status === 'suspended') && (
                      <>
                        <Link to={`/edit-office/${office._id}`} className="text-blue-600 hover:text-blue-800 font-medium">Edit</Link>
                        <Sep />
                        {office.status === 'active' ? (
                          <button onClick={() => handleSuspend(office._id)} className="text-amber-600 hover:text-amber-700 font-medium">Suspend</button>
                        ) : (
                          <button onClick={() => handleActivate(office._id)} className="text-emerald-600 hover:text-emerald-800 font-medium">Activate</button>
                        )}
                        <Sep />
                        <button onClick={() => handleDelete(office._id, office.name)} className="text-red-700 hover:text-red-900 font-medium">Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Offices;