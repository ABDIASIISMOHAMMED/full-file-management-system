import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BackButton from '../components/BackButton';
import { getErrorMessage } from '../utils/errorHelpers';

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  approved: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
};

function DocumentVersions() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const isManager = user?.role === 'office_admin';

  const [data, setData] = useState(null);
  const [file, setFile] = useState(null);
  const [changeDescription, setChangeDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/documents/${id}/versions`);
      setData(response.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load version history'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [id]);

  const handleUploadVersion = async (e) => {
    e.preventDefault();
    setError('');
    if (!file) {
      setError('Please choose a file first');
      return;
    }
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('changeDescription', changeDescription);

    try {
      await api.post(`/documents/${id}/versions`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setFile(null);
      setChangeDescription('');
      showToast(isManager ? 'New version uploaded' : 'New version uploaded — sent to your manager for review');
      await fetchHistory();
      const fileInput = document.getElementById('version-file');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to upload new version'));
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadVersion = async (versionId, fileName) => {
    try {
      const response = await api.get(`/documents/versions/${versionId}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(response.data);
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

  if (loading) return <p className="text-slate-500">Loading version history...</p>;
  if (error && !data) {
    return (
      <div>
        <BackButton to="/documents" />
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">{error}</div>
        <button onClick={fetchHistory} className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Try Again</button>
      </div>
    );
  }
  if (!data) return <p className="text-slate-500">No version data available.</p>;

  const currentVersion = data.currentVersion;
  const previousVersions = data.previousVersions || [];
  const status = currentVersion.approvalStatus || 'pending';

  return (
    <div className="w-full">
      <BackButton to="/documents" />

      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">Version History</h2>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">Manage previous versions of this document</p>
      </div>

      {status === 'rejected' && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm font-semibold text-red-800">This document was rejected</p>
          <p className="mt-1 text-sm text-red-700">Reason: {currentVersion.rejectionReason || 'No reason given'}</p>
          {!isManager && (
            <p className="mt-1 text-xs text-red-600">
              Upload a corrected version below. It will be sent to your manager for review again.
            </p>
          )}
        </div>
      )}

      {status === 'pending' && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This document is waiting for manager review.
        </div>
      )}

      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleUploadVersion} className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h4 className="mb-4 text-base font-semibold text-slate-700 sm:text-lg">Upload New Version</h4>
        <div className="mb-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="version-file"
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-blue-700 sm:flex-1"
          />
          <input
            type="text"
            placeholder="What changed? (optional)"
            value={changeDescription}
            onChange={(e) => setChangeDescription(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 sm:flex-1"
          />
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {uploading ? 'Uploading...' : 'Upload New Version'}
        </button>
      </form>

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h4 className="font-semibold text-slate-700">Current Version</h4>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[status]}`}>{status}</span>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">v{currentVersion.versionNumber}</span>
          </div>
        </div>
        <div className="space-y-2 text-sm text-slate-600">
          <p className="break-words"><span className="font-medium">File:</span> {currentVersion.fileName}</p>
          <p><span className="font-medium">Size:</span> {(currentVersion.fileSize / 1024).toFixed(1)} KB</p>
          <p><span className="font-medium">Updated:</span> {new Date(currentVersion.updatedAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h4 className="font-semibold text-slate-700">Previous Versions</h4>
        <span className="text-xs text-slate-500 sm:text-sm">
          {previousVersions.length} version{previousVersions.length !== 1 ? 's' : ''}
        </span>
      </div>

      {previousVersions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-slate-400">No previous versions.</p>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">This is the original document upload.</p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-[750px] w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {['Version', 'File Name', 'Change Note', 'Uploaded', 'Action'].map((h) => (
                  <th key={h} className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {previousVersions.map((v) => (
                <tr key={v._id} className="transition-colors hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <span className="rounded-full bg-slate-100 px-2 py-1 font-medium text-slate-700">v{v.versionNumber}</span>
                  </td>
                  <td className="max-w-[220px] px-4 py-3 text-sm text-slate-700">
                    <span className="block truncate">{v.fileName}</span>
                  </td>
                  <td className="max-w-[260px] px-4 py-3 text-sm text-slate-500">
                    <span className="block truncate">{v.changeDescription || '—'}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-500">
                    {new Date(v.createdAt).toLocaleDateString()}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <button onClick={() => handleDownloadVersion(v._id, v.fileName)} className="font-medium text-blue-600 hover:text-blue-800">
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default DocumentVersions;