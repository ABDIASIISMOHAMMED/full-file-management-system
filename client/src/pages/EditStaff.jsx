import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import BackButton from '../components/BackButton';
import { useToast } from '../context/ToastContext';

function EditStaff() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [clientsPerm, setClientsPerm] = useState('write');
  const [casesPerm, setCasesPerm] = useState('write');
  const [documentsPerm, setDocumentsPerm] = useState('write');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const inputClass = "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClass = "block text-sm font-medium text-slate-600 mb-1";

  useEffect(() => {
    const fetchStaffMember = async () => {
      try {
        const response = await api.get(`/users/staff/${id}`);
        setName(response.data.name);
        setEmail(response.data.email);
        setClientsPerm(response.data.permissions?.clients || 'write');
        setCasesPerm(response.data.permissions?.cases || 'write');
        setDocumentsPerm(response.data.permissions?.documents || 'write');
      } catch (err) {
        setError('Failed to load staff member');
      } finally {
        setLoading(false);
      }
    };
    fetchStaffMember();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/users/staff/${id}`, {
        name, email,
        permissions: { clients: clientsPerm, cases: casesPerm, documents: documentsPerm },
      });
      showToast('Staff member updated');
      navigate('/staff');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update staff member');
    }
  };

  if (loading) return <p className="text-slate-500">Loading...</p>;

  return (
    <div className="max-w-lg">
      <BackButton to="/staff" />
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Edit Staff Member</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
        <div>
          <label className={labelClass}>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
        </div>

        <h5 className="text-sm font-semibold text-slate-600">Permissions</h5>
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
        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        <button type="submit" className="bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Update
        </button>
      </form>
    </div>
  );
}

export default EditStaff;