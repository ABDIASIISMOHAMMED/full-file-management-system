import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import BackButton from '../components/BackButton';
import { useToast } from '../context/ToastContext';

const planQuotaGB = { basic: 50, professional: 100, enterprise: 200 };

function EditOffice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [officeType, setOfficeType] = useState('legal');
  const [subscriptionPlan, setSubscriptionPlan] = useState('basic');
  const [storageQuotaGB, setStorageQuotaGB] = useState(50);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const inputClass = "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClass = "block text-sm font-medium text-slate-600 mb-1";

  useEffect(() => {
    const fetchOffice = async () => {
      try {
        const response = await api.get('/offices');
        const office = response.data.find((o) => o._id === id);
        if (office) {
          setName(office.name);
          setOfficeType(office.officeType);
          setSubscriptionPlan(office.subscriptionPlan);
          setStorageQuotaGB(Math.round(office.storageQuotaMB / 1024));
        }
      } catch (err) {
        setError('Failed to load office');
      } finally {
        setLoading(false);
      }
    };
    fetchOffice();
  }, [id]);

  const handlePlanChange = (plan) => {
    setSubscriptionPlan(plan);
    setStorageQuotaGB(planQuotaGB[plan]); // suggest new default; still editable after
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/offices/${id}`, {
        name,
        officeType,
        subscriptionPlan,
        storageQuotaMB: storageQuotaGB * 1024,
      });
      showToast('Office updated');
      navigate('/offices');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update office');
    }
  };

  if (loading) return <p className="text-slate-500">Loading...</p>;

  return (
    <div className="max-w-lg">
      <BackButton to="/offices" />
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Edit Office</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
        <div>
          <label className={labelClass}>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Type</label>
          <select value={officeType} onChange={(e) => setOfficeType(e.target.value)} className={inputClass}>
            <option value="notary">Notary</option>
            <option value="legal">Legal</option>
            <option value="law_firm">Law Firm</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Subscription Plan</label>
          <select value={subscriptionPlan} onChange={(e) => handlePlanChange(e.target.value)} className={inputClass}>
            <option value="basic">Basic (50 GB)</option>
            <option value="professional">Professional (100 GB)</option>
            <option value="enterprise">Enterprise (200 GB)</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Storage Quota (GB)</label>
          <input
            type="number"
            value={storageQuotaGB}
            onChange={(e) => setStorageQuotaGB(Number(e.target.value))}
            className={inputClass}/>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        <button type="submit" className="bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Update
        </button>
      </form>
    </div>
  );
}

export default EditOffice;