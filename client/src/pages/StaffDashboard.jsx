import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errorHelpers';

const accessLabel = { read: 'Read only', write: 'Full access' };

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  approved: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
};

function StaffDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/dashboard/staff');
        setData(response.data);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load dashboard'));
      }
    };
    fetchData();
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-600">{error}</div>
    );
  }

  if (!data) {
    return <div className="py-10 text-center text-slate-500">Loading dashboard...</div>;
  }

  const perms = data.permissions;
  const hasClients = perms.clients !== 'none';
  const hasCases = perms.cases !== 'none';
  const hasDocuments = perms.documents !== 'none';

  const cards = [];
  if (hasClients) {
    cards.push({ label: 'Clients', value: data.totalClients, to: '/clients', access: perms.clients, color: 'bg-blue-50 text-blue-700' });
  }
  if (hasCases) {
    cards.push({ label: 'Open Cases', value: data.openCases, to: '/cases', access: perms.cases, color: 'bg-amber-50 text-amber-700' });
  }
  if (hasDocuments) {
    cards.push({ label: 'Documents', value: data.totalDocuments, to: '/documents', access: perms.documents, color: 'bg-emerald-50 text-emerald-700' });
  }

  const actions = [];
  if (perms.documents === 'write') actions.push({ label: 'Upload Document', to: '/documents' });
  if (perms.clients === 'write') actions.push({ label: 'Add Client', to: '/create-client' });
  if (perms.cases === 'write') actions.push({ label: 'Add Case', to: '/create-case' });

  const myStatus = [
    { key: 'pending', label: 'Pending review', value: data.myPending, style: statusStyles.pending },
    { key: 'approved', label: 'Approved', value: data.myApproved, style: statusStyles.approved },
    { key: 'rejected', label: 'Rejected', value: data.myRejected, style: statusStyles.rejected },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Welcome back, {user?.name}</h2>
        <p className="mt-1 text-sm text-slate-500">Here is what you have access to today</p>
      </div>

      {cards.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
          <p className="font-medium text-slate-700">You don't have access to any areas yet.</p>
          <p className="mt-1 text-sm text-slate-500">Ask your office administrator to update your permissions.</p>
        </div>
      )}

      {cards.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.label}
              to={card.to}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className={`inline-flex rounded-lg px-3 py-2 text-sm font-medium ${card.color}`}>
                  {card.label}
                </span>
                <span className="text-xs text-slate-400">{accessLabel[card.access]}</span>
              </div>
              <p className="text-3xl font-bold text-slate-800">{card.value}</p>
            </Link>
          ))}
        </div>
      )}

      {actions.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-semibold text-slate-800">Quick actions</h3>
          <div className="flex flex-wrap gap-3">
            {actions.map((a) => (
              <Link
                key={a.label}
                to={a.to}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
              >
                + {a.label}
              </Link>
            ))}
          </div>
        </div>
      )}

      {hasDocuments && (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-1 text-base font-semibold text-slate-800">My uploads</h3>
            <p className="mb-4 text-xs text-slate-400">Click a box to see those documents</p>
            <div className="grid grid-cols-3 gap-3">
              {myStatus.map((s) => (
                <Link
                  key={s.key}
                  to={`/documents?status=${s.key}&mine=1`}
                  className={`rounded-lg p-4 text-center transition-shadow hover:shadow-md ${s.style}`}
                >
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="mt-1 text-xs font-medium">{s.label}</p>
                </Link>
              ))}
            </div>
          </div>

          {data.needsAttention.length > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5">
              <h3 className="mb-1 text-base font-semibold text-red-800">Needs your attention</h3>
              <p className="mb-3 text-sm text-red-700">
                Your manager rejected these documents. Upload a corrected version to send them for review again.
              </p>
              <ul className="space-y-2">
                {data.needsAttention.map((doc) => (
                  <li key={doc._id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-700">{doc.fileName}</p>
                      <p className="text-xs text-red-600">Reason: {doc.rejectionReason || 'No reason given'}</p>
                    </div>
                    {perms.documents === 'write' && (
                      <Link
                        to={`/documents/${doc._id}/versions`}
                        className="text-sm font-medium text-blue-600 hover:text-blue-800"
                      >
                        Fix and resubmit
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-800">Recent uploads</h3>
              <Link to="/documents?mine=1" className="text-sm font-medium text-blue-600 hover:text-blue-800">
                View all mine
              </Link>
            </div>

            {data.recentUploads.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-400">You haven't uploaded any documents yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.recentUploads.map((doc) => {
                  const status = doc.approvalStatus || 'pending';
                  return (
                    <li key={doc._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-700">{doc.fileName}</p>
                        <p className="text-xs text-slate-400">
                          {doc.clientId?.fullName || '—'} · {doc.caseId?.title || '—'} ·{' '}
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[status]}`}>
                        {status}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default StaffDashboard;