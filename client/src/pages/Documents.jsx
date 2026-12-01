import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BackButton from '../components/BackButton';
import RejectDialog from '../components/RejectDialog';
import { getErrorMessage } from '../utils/errorHelpers';

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  approved: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
};

function Documents() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const filterCaseId = searchParams.get('caseId');
  const filterClientId = searchParams.get('clientId');
  const statusFilter = searchParams.get('status') || '';
  const mineOnly = searchParams.get('mine') === '1';

  const isManager = user?.role === 'office_admin';

  const [documents, setDocuments] = useState([]);
  const [clients, setClients] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [file, setFile] = useState(null);
  const [category, setCategory] = useState('other');
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState('');
  const [caseId, setCaseId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejecting, setRejecting] = useState(false);

  const setParam = (key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  };

  const clearLinkFilter = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('caseId');
      next.delete('clientId');
      return next;
    });
  };

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      let response;
      if (filterCaseId || filterClientId) {
        response = await api.get('/documents/search', {
          params: { caseId: filterCaseId || undefined, clientId: filterClientId || undefined },
        });
        setDocuments(response.data.documents);
      } else {
        response = await api.get('/documents');
        setDocuments(response.data);
      }
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load documents'));
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await api.get('/clients');
      setClients(response.data);
    } catch (err) {
      console.error('Failed to load clients for dropdown');
    }
  };

  const fetchCases = async () => {
    try {
      const response = await api.get('/cases');
      setCases(response.data);
    } catch (err) {
      console.error('Failed to load cases for dropdown');
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchClients();
    fetchCases();
  }, [filterCaseId, filterClientId]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file first');
      return;
    }
    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    formData.append('description', description);
    formData.append('clientId', clientId);
    formData.append('caseId', caseId);

    try {
      await api.post('/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast(isManager ? 'Document uploaded and approved' : 'Document uploaded — waiting for manager approval');
      setFile(null);
      setDescription('');
      setClientId('');
      setCaseId('');
      const fileInput = document.getElementById('document-file');
      if (fileInput) fileInput.value = '';
      fetchDocuments();
    } catch (err) {
      setError(getErrorMessage(err, 'Upload failed'));
    } finally {
      setUploading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/documents/${id}/approve`);
      showToast('Document approved');
      fetchDocuments();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to approve document'), 'error');
    }
  };

  const confirmReject = async (reason) => {
    setRejecting(true);
    try {
      await api.put(`/documents/${rejectTarget._id}/reject`, { reason });
      showToast('Document rejected');
      setRejectTarget(null);
      fetchDocuments();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to reject document'), 'error');
    } finally {
      setRejecting(false);
    }
  };

  const handleView = async (id) => {
    try {
      const response = await api.get(`/documents/${id}/download`, { responseType: 'blob' });
      const fileURL = window.URL.createObjectURL(response.data);
      window.open(fileURL, '_blank');
      setTimeout(() => window.URL.revokeObjectURL(fileURL), 10000);
    } catch (err) {
      showToast('Failed to open document', 'error');
    }
  };

  const handleDownload = async (id, fileName) => {
    try {
      const response = await api.get(`/documents/${id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showToast('Download failed', 'error');
    }
  };

  const handleArchive = async (id) => {
    if (!window.confirm('Archive this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      showToast('Document archived');
      fetchDocuments();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to archive document'), 'error');
    }
  };

  const handlePrint = async (id) => {
    try {
      const response = await api.get(`/documents/${id}/download`, { responseType: 'blob' });
      const fileURL = window.URL.createObjectURL(response.data);
      const printWindow = window.open(fileURL);
      if (printWindow) {
        printWindow.onload = () => printWindow.print();
      } else {
        showToast('Please allow pop-ups to print this document', 'error');
      }
    } catch (err) {
      showToast('Print failed', 'error');
    }
  };

  const inputClass = 'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  const visibleDocuments = documents.filter((d) => {
    if (statusFilter && (d.approvalStatus || 'pending') !== statusFilter) return false;
    if (mineOnly && String(d.uploadedBy) !== String(user?.id)) return false;
    return true;
  });

  const pendingCount = documents.filter((d) => (d.approvalStatus || 'pending') === 'pending').length;
  const filtersActive = !!(statusFilter || mineOnly);

  if (loading) {
    return <div className="py-6 text-center text-slate-500">Loading...</div>;
  }

  return (
    <div className="w-full">
      <BackButton to="/dashboard" />

      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">Documents</h2>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">Upload and manage office documents</p>
      </div>

      {isManager && pendingCount > 0 && statusFilter !== 'pending' && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-800">
          <span>{pendingCount} document{pendingCount !== 1 ? 's' : ''} waiting for your review</span>
          <button onClick={() => setParam('status', 'pending')} className="font-medium underline hover:text-amber-900">
            Show pending
          </button>
        </div>
      )}

      {(filterCaseId || filterClientId) && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-blue-50 px-4 py-2 text-sm text-blue-700">
          <span>Showing documents filtered by {filterCaseId ? 'case' : 'client'}</span>
          <button onClick={clearLinkFilter} className="font-medium underline hover:text-blue-900">Clear filter</button>
        </div>
      )}

      {mineOnly && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-slate-100 px-4 py-2 text-sm text-slate-700">
          <span>Showing only your uploads</span>
          <button onClick={() => setParam('mine', '')} className="font-medium underline hover:text-slate-900">
            Show everyone's
          </button>
        </div>
      )}

      <form onSubmit={handleUpload} className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h4 className="mb-4 text-base font-semibold text-slate-700 sm:text-lg">Upload Document</h4>

        <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            id="document-file"
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            required
            className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-blue-700`}
          />

          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
            <option value="identification">Identification</option>
            <option value="contracts">Contracts</option>
            <option value="agreements">Agreements</option>
            <option value="certificates">Certificates</option>
            <option value="legal">Legal</option>
            <option value="case_documents">Case Documents</option>
            <option value="financial">Financial</option>
            <option value="other">Other</option>
          </select>

          <select value={clientId} onChange={(e) => setClientId(e.target.value)} required className={inputClass}>
            <option value="">-- Select a client --</option>
            {clients.map((client) => (
              <option key={client._id} value={client._id}>{client.fullName}</option>
            ))}
          </select>

          <select value={caseId} onChange={(e) => setCaseId(e.target.value)} required className={inputClass}>
            <option value="">-- Select a case --</option>
            {cases.map((c) => (
              <option key={c._id} value={c._id}>{c.title}</option>
            ))}
          </select>
        </div>

        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={`${inputClass} mb-3`}
        />

        {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={uploading}
          className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </form>

      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-slate-600">Status</label>
        <select
          value={statusFilter}
          onChange={(e) => setParam('status', e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        {filtersActive && (
          <span className="text-xs text-slate-400">
            Showing {visibleDocuments.length} of {documents.length}
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-[1100px] w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {['File Name', 'Category', 'Client', 'Case', 'Status', 'Size', 'Uploaded', 'Action'].map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {visibleDocuments.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-4 py-8 text-center text-sm text-slate-400">
                  {filtersActive ? 'No documents match these filters' : 'No documents found'}
                </td>
              </tr>
            ) : (
              visibleDocuments.map((doc) => {
                const status = doc.approvalStatus || 'pending';
                return (
                  <tr key={doc._id} className="transition-colors hover:bg-slate-50">
                    <td className="max-w-[220px] px-4 py-3 text-sm text-slate-700">
                      <span className="block truncate">{doc.fileName}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm capitalize text-slate-700">
                      {doc.category.replace('_', ' ')}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      {doc.clientId?.fullName || '—'}
                    </td>
                    <td className="max-w-[180px] px-4 py-3 text-sm text-slate-700">
                      <span className="block truncate">{doc.caseId?.title || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[status]}`}>
                        {status}
                      </span>
                      {status === 'rejected' && doc.rejectionReason && (
                        <p className="mt-1 max-w-[200px] text-xs text-red-500" title={doc.rejectionReason}>
                          {doc.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-500">
                      {(doc.fileSize / 1024).toFixed(1)} KB
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-500">
                      {new Date(doc.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-3 whitespace-nowrap">
                        {isManager && status !== 'approved' && (
                          <button onClick={() => handleApprove(doc._id)} className="font-medium text-emerald-600 hover:text-emerald-800">
                            Approve
                          </button>
                        )}
                        {isManager && status !== 'rejected' && (
                          <button onClick={() => setRejectTarget(doc)} className="font-medium text-amber-600 hover:text-amber-800">
                            Reject
                          </button>
                        )}
                        <button onClick={() => handleView(doc._id)} className="font-medium text-slate-600 hover:text-slate-800">
                          View
                        </button>
                        <button onClick={() => handleDownload(doc._id, doc.fileName)} className="font-medium text-blue-600 hover:text-blue-800">
                          Download
                        </button>
                        <button onClick={() => handlePrint(doc._id)} className="font-medium text-slate-600 hover:text-slate-800">
                          Print
                        </button>
                        <button onClick={() => handleArchive(doc._id)} className="font-medium text-red-500 hover:text-red-700">
                          Archive
                        </button>
                        <Link to={`/documents/${doc._id}/versions`} className="font-medium text-slate-600 hover:text-slate-800">
                          Versions
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {documents.length > 0 && (
        <p className="mt-2 text-xs text-slate-400 sm:hidden">Swipe left or right to view the full documents table.</p>
      )}

      <RejectDialog
        open={!!rejectTarget}
        fileName={rejectTarget?.fileName}
        submitting={rejecting}
        onCancel={() => setRejectTarget(null)}
        onConfirm={confirmReject}
      />
    </div>
  );
}

export default Documents;