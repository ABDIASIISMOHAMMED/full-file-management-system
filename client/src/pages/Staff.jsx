import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import BackButton from '../components/BackButton';
import { getErrorMessage } from '../utils/errorHelpers';

const permBadge = {
  none: 'bg-slate-100 text-slate-400',
  read: 'bg-amber-50 text-amber-700',
  write: 'bg-emerald-50 text-emerald-700',
};

function Staff() {
  const { showToast } = useToast();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [clientsPerm, setClientsPerm] = useState('write');
  const [casesPerm, setCasesPerm] = useState('write');
  const [documentsPerm, setDocumentsPerm] = useState('write');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const response = await api.get('/users/staff');
      setStaff(response.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load staff'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.post('/users/staff', {
        name, email, password,
        permissions: { clients: clientsPerm, cases: casesPerm, documents: documentsPerm },
      });
      showToast('Staff member added');
      setName(''); setEmail(''); setPassword('');
      setClientsPerm('write'); setCasesPerm('write'); setDocumentsPerm('write');
      fetchStaff();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Failed to create staff'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this staff member? They will no longer be able to log in.')) return;
    try {
      await api.put(`/users/staff/${id}/deactivate`);
      showToast('Staff member deactivated');
      fetchStaff();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to deactivate'), 'error');
    }
  };

  const handleReactivate = async (id) => {
    try {
      await api.put(`/users/staff/${id}/reactivate`);
      showToast('Staff member reactivated');
      fetchStaff();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to reactivate'), 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Permanently delete "${name}"? This cannot be undone — their account will be removed from the database entirely.`)) return;
    try {
      await api.delete(`/users/staff/${id}`);
      showToast('Staff member permanently deleted');
      fetchStaff();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete staff member'), 'error');
    }
  };

  const inputClass = "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClass = "block text-sm font-medium text-slate-600 mb-1";

  if (loading) return <p className="text-slate-500">Loading...</p>;
  if (error) return <p className="text-red-600 bg-red-50 px-4 py-3 rounded-lg">{error}</p>;

  return (
    <div>
      <BackButton to="/dashboard" />
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Staff</h2>

      <form onSubmit={handleCreateStaff} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <h4 className="font-semibold text-slate-700 mb-4">Add Staff Member</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <input placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className={inputClass} />
        </div>

        <h5 className="text-sm font-semibold text-slate-600 mb-2">Permissions</h5>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div>
            <label className={labelClass}>Clients</label>
            <select value={clientsPerm} onChange={(e) => setClientsPerm(e.target.value)} className={inputClass}>
              <option value="none">Hidden</option>
              <option value="read">Read Only</option>
              <option value="write">Full Access</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Cases</label>
            <select value={casesPerm} onChange={(e) => setCasesPerm(e.target.value)} className={inputClass}>
              <option value="none">Hidden</option>
              <option value="read">Read Only</option>
              <option value="write">Full Access</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Documents</label>
            <select value={documentsPerm} onChange={(e) => setDocumentsPerm(e.target.value)} className={inputClass}>
              <option value="none">Hidden</option>
              <option value="read">Read Only</option>
              <option value="write">Full Access</option>
            </select>
          </div>
        </div>
        {formError && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-3">{formError}</p>}
        <button type="submit" disabled={submitting} className="px-5 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
          {submitting ? 'Adding...' : 'Add Staff'}
        </button>
      </form>

      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {['Name', 'Email', 'Clients', 'Cases', 'Documents', 'Status', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th> ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {staff.length === 0 ? (
              <tr><td colSpan="7" className="px-4 py-6 text-center text-slate-400">No staff found</td></tr>
            ) : (
              staff.map((s) => (
                <tr key={s._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm text-slate-700">{s.name}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{s.email}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${permBadge[s.permissions?.clients || 'write']}`}>{s.permissions?.clients || 'write'}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${permBadge[s.permissions?.cases || 'write']}`}>{s.permissions?.cases || 'write'}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${permBadge[s.permissions?.documents || 'write']}`}>{s.permissions?.documents || 'write'}</span></td>
                  <td className="px-4 py-3 text-sm">
                    <span className={s.isActive ? 'text-emerald-600' : 'text-slate-400'}>{s.isActive ? 'Active' : 'Deactivated'}</span>
                  </td>
                  <td className="px-4 py-3 text-sm whitespace-nowrap">
                    <Link to={`/edit-staff/${s._id}`} className="text-blue-600 hover:text-blue-800 font-medium">Edit</Link>
                    <span className="mx-2 text-slate-300">|</span>
                    {s.isActive ? (
                      <button onClick={() => handleDeactivate(s._id)} className="text-amber-600 hover:text-amber-700 font-medium">Deactivate</button>
                    ) : (
                      <button onClick={() => handleReactivate(s._id)} className="text-emerald-600 hover:text-emerald-800 font-medium">Reactivate</button>
                    )}
                    <span className="mx-2 text-slate-300">|</span>
                    <button onClick={() => handleDelete(s._id, s.name)} className="text-red-700 hover:text-red-900 font-medium">Delete</button>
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

export default Staff;