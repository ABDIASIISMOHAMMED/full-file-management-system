import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import RejectDialog from './RejectDialog';
import { getErrorMessage } from '../utils/errorHelpers';

const PREVIEW_COUNT = 5;

function PendingApprovals({ documents, total, onChanged }) {
  const { showToast } = useToast();
  const [busyId, setBusyId] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejecting, setRejecting] = useState(false);

  // Nothing waiting: the card above already says 0, so no extra panel
  if (total === 0) return null;

  const visible = showAll ? documents : documents.slice(0, PREVIEW_COUNT);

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

  const handleApprove = async (id) => {
    setBusyId(id);
    try {
      await api.put(`/documents/${id}/approve`);
      showToast('Document approved');
      await onChanged();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to approve document'), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const confirmReject = async (reason) => {
    setRejecting(true);
    try {
      await api.put(`/documents/${rejectTarget._id}/reject`, { reason });
      showToast('Document rejected');
      setRejectTarget(null);
      await onChanged();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to reject document'), 'error');
    } finally {
      setRejecting(false);
    }
  };

  return (
    <>
      <div className="rounded-xl border border-amber-200 bg-white shadow-sm">
        <div className="flex items-center justify-between rounded-t-xl border-b border-amber-100 bg-amber-50 px-5 py-3">
          <div>
            <h3 className="text-base font-semibold text-amber-900">Pending approvals</h3>
            <p className="text-xs text-amber-700">
              {total} document{total !== 1 ? 's' : ''} waiting for your review
            </p>
          </div>
          <Link to="/documents?status=pending" className="text-sm font-medium text-amber-800 underline hover:text-amber-900">
            Open in Documents
          </Link>
        </div>

        <ul className="divide-y divide-slate-100">
          {visible.map((doc) => (
            <li key={doc._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800">{doc.fileName}</p>
                <p className="text-xs text-slate-500">
                  Uploaded by {doc.uploadedBy?.name || 'Unknown'} · {doc.clientId?.fullName || '—'} ·{' '}
                  {doc.caseId?.title || '—'} · {new Date(doc.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-3 whitespace-nowrap text-sm">
                <button
                  onClick={() => handleDownload(doc._id, doc.fileName)}
                  className="font-medium text-blue-600 hover:text-blue-800"
                >
                  Download
                </button>
                <button
                  onClick={() => handleApprove(doc._id)}
                  disabled={busyId === doc._id}
                  className="font-medium text-emerald-600 hover:text-emerald-800 disabled:opacity-50"
                >
                  {busyId === doc._id ? 'Saving...' : 'Approve'}
                </button>
                <button
                  onClick={() => setRejectTarget(doc)}
                  disabled={busyId === doc._id}
                  className="font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>

        {documents.length > PREVIEW_COUNT && (
          <div className="border-t border-slate-100 px-5 py-3">
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              {showAll ? 'Show fewer' : `Show all ${documents.length}`}
            </button>
          </div>
        )}

        {total > documents.length && (
          <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
            Showing the oldest {documents.length} of {total}. Approve or reject some to see the rest.
          </p>
        )}
      </div>

      <RejectDialog
        open={!!rejectTarget}
        fileName={rejectTarget?.fileName}
        submitting={rejecting}
        onCancel={() => setRejectTarget(null)}
        onConfirm={confirmReject}
      />
    </>
  );
}

export default PendingApprovals;