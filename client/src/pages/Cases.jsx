import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import BackButton from '../components/BackButton';

const statusColors = {
  open: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700',
  closed: 'bg-slate-100 text-slate-600',
  archived: 'bg-slate-100 text-slate-400',
};

function Cases() {
  const { showToast } = useToast();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchCases = async (title = '') => {
    setLoading(true);
    try {
      const response = await api.get('/cases/search', { params: { title } });
      setCases(response.data.cases);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load cases');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCases(searchTerm);
  };

  const handleArchive = async (id) => {
    if (!window.confirm('Archive this case?')) return;
    try {
      await api.delete(`/cases/${id}`);
      showToast('Case archived');
      fetchCases(searchTerm);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to archive case', 'error');
    }
  };

  if (loading) return <p className="text-slate-500">Loading...</p>;
  if (error) return <p className="text-red-600 bg-red-50 px-4 py-3 rounded-lg">{error}</p>;

  return (
    <div>
      <BackButton to="/dashboard" />
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Cases</h2>
        <Link to="/create-case" className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
          + Add Case
        </Link>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Search by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 max-w-sm px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button type="submit" className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors">
          Search
        </button>
      </form>

      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {['Case Number', 'Title', 'Client', 'Status', 'Created', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cases.length === 0 ? (
              <tr><td colSpan="6" className="px-4 py-6 text-center text-slate-400">No cases found</td></tr>
            ) : (
              cases.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm text-slate-700">{c.caseNumber}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{c.title}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{c.clientId?.fullName || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[c.status] || 'bg-slate-100 text-slate-600'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-sm whitespace-nowrap">
                    <Link to={`/edit-case/${c._id}`} className="text-blue-600 hover:text-blue-800 font-medium">Edit</Link>
                    <span className="mx-2 text-slate-300">|</span>
                    <button onClick={() => handleArchive(c._id)} className="text-red-500 hover:text-red-700 font-medium">Archive</button>
                    <span className="mx-2 text-slate-300">|</span>
                    <Link to={`/documents?caseId=${c._id}`} className="text-slate-600 hover:text-slate-800 font-medium">Documents</Link>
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

export default Cases;