import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import BackButton from '../components/BackButton';
import { useToast } from '../context/ToastContext';

function EditCase() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [caseType, setCaseType] = useState('');
  const [status, setStatus] = useState('open');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const inputClass = "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClass = "block text-sm font-medium text-slate-600 mb-1";

  useEffect(() => {
    const fetchCase = async () => {
      try {
        const response = await api.get(`/cases/${id}`);
        setTitle(response.data.title);
        setCaseType(response.data.caseType || '');
        setStatus(response.data.status);
        setDescription(response.data.description || '');
      } catch (err) {
        setError('Failed to load case');
      } finally {
        setLoading(false);
      }
    };
    fetchCase();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/cases/${id}`, { title, caseType, status, description });
      showToast('Case updated successfully');
      navigate('/cases');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update case');
    }
  };

  if (loading) return <p className="text-slate-500">Loading...</p>;

  return (
    <div className="max-w-lg">
      <BackButton to="/cases" />
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Edit Case</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
        <div>
          <label className={labelClass}>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Case Type</label>
          <input value={caseType} onChange={(e) => setCaseType(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
            <option value="open">Open</option>
            <option value="pending">Pending</option>
            <option value="closed">Closed</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Description</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        <button type="submit" className="bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Update
        </button>
      </form>
    </div>
  );
}

export default EditCase;