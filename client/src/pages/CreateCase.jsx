import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import BackButton from '../components/BackButton';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errorHelpers';



function CreateCase() {
  const [clients, setClients] = useState([]);
  const [caseNumber, setCaseNumber] = useState('');
  const [title, setTitle] = useState('');
  const [clientId, setClientId] = useState('');
  const [caseType, setCaseType] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const inputClass = "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClass = "block text-sm font-medium text-slate-600 mb-1";

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await api.get('/clients');
        setClients(response.data);
      } catch (err) {
        setError('Failed to load clients');
      }
    };
    fetchClients();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/cases', { caseNumber, title, clientId, caseType, description });
      showToast('Case added successfully');
      navigate('/cases');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create case'));
    }
  };

  return (
    <div className="max-w-lg">
      <BackButton to="/cases" />
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Add Case</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
        <div>
          <label className={labelClass}>Case Number</label>
          <input value={caseNumber} onChange={(e) => setCaseNumber(e.target.value)} required className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Client</label>
          <select value={clientId} onChange={(e) => setClientId(e.target.value)} required className={inputClass}>
            <option value="">-- Select a client --</option>
            {clients.map((client) => (
              <option key={client._id} value={client._id}>{client.fullName}</option>))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Case Type</label>
          <input value={caseType} onChange={(e) => setCaseType(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Description</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        <button type="submit" className="bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Save Case
        </button>
      </form>
    </div>
  );
}

export default CreateCase;