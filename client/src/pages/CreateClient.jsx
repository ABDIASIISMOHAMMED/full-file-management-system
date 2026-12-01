import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import BackButton from '../components/BackButton';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errorHelpers';
import { isValidPhone, sanitizePhoneInput } from '../utils/validators';

function CreateClient() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const inputClass = "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClass = "block text-sm font-medium text-slate-600 mb-1";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError('Full name is required');
      return;
    }
    if (!phone.trim()) {
      setError('Phone is required');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Phone number must be at least 10 digits');
      return;
    }
    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    try {
      await api.post('/clients', { fullName, phone, email });
      showToast('Client added successfully');
      navigate('/clients');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create client'));
    }
  };

  return (
    <div className="max-w-lg">
      <BackButton to="/clients" />
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Add Client</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
        <div>
          <label className={labelClass}>Full Name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className={inputClass}/>
          
        </div>
        <div>
          <label className={labelClass}>Phone</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}
            maxLength={15}
            required
            placeholder="e.g. 0612345678"
            className={inputClass} />
          
        </div>
        <div>
          <label className={labelClass}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={inputClass}/>
          
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        <button type="submit" className="bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Save Client
        </button>
      </form>
    </div>
  );
}

export default CreateClient;