import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BackButton from '../components/BackButton';

function Clients() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('name');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const canWrite = user?.role !== 'staff' || user?.permissions?.clients === 'write';

  const fetchClients = async (search = '', type = 'name', pageNumber = 1, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const params = {
        page: pageNumber,
        limit: 20,
      };

      if (search) {
        params[type] = search;
      }

      const response = await api.get('/clients/search', {
        params,
      });

      const newClients = response.data.clients || [];
      const pagination = response.data.pagination;

      if (append) {
        setClients((prev) => [...prev, ...newClients]);
      } else {
        setClients(newClients);
      }

      setPage(pageNumber);

      if (pagination) {
        setHasMore(pageNumber < pagination.totalPages);
      } else {
        setHasMore(newClients.length === 20);
      }

      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load clients');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchClients(searchTerm, searchType, 1, false);
  };

  const handleSeeMore = () => {
    fetchClients(searchTerm, searchType, page + 1, true);
  };

  const handleArchive = async (id) => {
    if (!window.confirm('Archive this client? This cannot be undone from the UI.')) return;
    try {
      await api.delete(`/clients/${id}`);
      showToast('Client archived');
      setPage(1);
      fetchClients(searchTerm, searchType, 1, false);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to archive client', 'error');
    }
  };

  if (loading) return <p className="text-slate-500">Loading...</p>;
  if (error) return <p className="text-red-600 bg-red-50 px-4 py-3 rounded-lg">{error}</p>;

  return (
    <div>
      <BackButton to="/dashboard" />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Clients</h2>

        {canWrite && (
          <Link
            to="/create-client"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
            + Add Client
          </Link>
        )}
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <select
          value={searchType}
          onChange={(e) => setSearchType(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option value="name">Name</option>
          <option value="phone">Phone</option>
        </select>

        <input
          type={searchType === 'phone' ? 'tel' : 'text'}
          placeholder={searchType === 'phone' ? 'Search by phone number...' : 'Search by name...'}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 max-w-sm px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>

        <button
          type="submit"
          className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors" >
          Search
        </button>
      </form>

      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {['Full Name', 'Phone', 'Email', 'Created', 'Actions'].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {clients.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-4 py-6 text-center text-slate-400">
                  No clients found
                </td>
              </tr>) : (
              clients.map((client) => (
                <tr key={client._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {client.fullName}
                  </td>

                  <td className="px-4 py-3 text-sm text-slate-700">
                    {client.phone}
                  </td>

                  <td className="px-4 py-3 text-sm text-slate-700">
                    {client.email}
                  </td>

                  <td className="px-4 py-3 text-sm text-slate-500">
                    {new Date(client.createdAt).toLocaleDateString()}
                  </td>

                  <td className="px-4 py-3 text-sm whitespace-nowrap">
                    {canWrite && (
                      <>
                        <Link
                          to={`/edit-client/${client._id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium">
                          Edit
                        </Link>

                        <span className="mx-2 text-slate-300">|</span>

                        <button
                          onClick={() => handleArchive(client._id)}
                          className="text-red-500 hover:text-red-700 font-medium">
                        
                          Archive
                        </button>

                        <span className="mx-2 text-slate-300">|</span>
                      </>)}

                    <Link
                      to={`/documents?clientId=${client._id}`}
                      className="text-slate-600 hover:text-slate-800 font-medium"
                    >
                      Documents
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div className="flex justify-center mt-6">
          <button
            onClick={handleSeeMore}
            disabled={loadingMore}
            className="px-6 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {loadingMore ? 'Loading...' : 'See More'}
          </button>
        </div>
      )}
    </div>
  );
}

export default Clients;