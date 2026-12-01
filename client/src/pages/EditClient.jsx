import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import BackButton from '../components/BackButton';
import { useToast } from '../context/ToastContext';
import { isValidPhone, sanitizePhoneInput } from '../utils/validators';

function EditClient() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const inputClass = "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClass = "block text-sm font-medium text-slate-600 mb-1";

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const response = await api.get(`/clients/${id}`);
        setFullName(response.data.fullName);
        setPhone(response.data.phone || '');
        setEmail(response.data.email || '');
        setAddress(response.data.address || '');
      } catch (err) {
        setError('Failed to load client');
      } finally {
        setLoading(false);
      }
    };
    fetchClient();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (phone && !isValidPhone(phone)) {
      setError('Phone number must be at least 10 digits');
      return;
    }

    try {
      await api.put(`/clients/${id}`, { fullName, phone, email, address });
      showToast('Client updated successfully');
      navigate('/clients');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update client');
    }
  };

  if (loading) return <p className="text-slate-500">Loading...</p>;

  return (
    <div className="max-w-lg">
      <BackButton to="/clients" />
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Edit Client</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
        <div>
          <label className={labelClass}>Full Name</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Phone</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}
            maxLength={15}
            className={inputClass}/>
          
        </div>
        <div>
          <label className={labelClass}>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Address</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} />
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        <button type="submit" className="bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Update
        </button>
      </form>
    </div>
  );
}

export default EditClient;