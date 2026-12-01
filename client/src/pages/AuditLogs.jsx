import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';

const actionColors = {
  LOGIN: 'bg-emerald-50 text-emerald-700',
  LOGIN_FAILED: 'bg-red-50 text-red-700',
  LOGOUT: 'bg-slate-100 text-slate-600',
  PASSWORD_CHANGED: 'bg-amber-50 text-amber-700',
  PASSWORD_RESET: 'bg-amber-50 text-amber-700',
  UNAUTHORIZED_ACCESS: 'bg-red-50 text-red-700',
  PERMISSION_DENIED: 'bg-red-50 text-red-700',

  CREATE_CLIENT: 'bg-blue-50 text-blue-700',
  UPDATE_CLIENT: 'bg-cyan-50 text-cyan-700',
  VIEW_CLIENT: 'bg-slate-50 text-slate-600',
  ARCHIVE_CLIENT: 'bg-slate-100 text-slate-600',
  DELETE_CLIENT: 'bg-red-50 text-red-700',
  RESTORE_CLIENT: 'bg-emerald-50 text-emerald-700',

  CREATE_CASE: 'bg-blue-50 text-blue-700',
  UPDATE_CASE: 'bg-cyan-50 text-cyan-700',
  VIEW_CASE: 'bg-slate-50 text-slate-600',
  ARCHIVE_CASE: 'bg-slate-100 text-slate-600',
  DELETE_CASE: 'bg-red-50 text-red-700',
  RESTORE_CASE: 'bg-emerald-50 text-emerald-700',
  CLOSE_CASE: 'bg-orange-50 text-orange-700',
  REOPEN_CASE: 'bg-emerald-50 text-emerald-700',

  UPLOAD_DOCUMENT: 'bg-purple-50 text-purple-700',
  VIEW_DOCUMENT: 'bg-slate-50 text-slate-600',
  DOWNLOAD_DOCUMENT: 'bg-indigo-50 text-indigo-700',
  UPDATE_DOCUMENT: 'bg-cyan-50 text-cyan-700',
  ARCHIVE_DOCUMENT: 'bg-slate-100 text-slate-600',
  DELETE_DOCUMENT: 'bg-red-50 text-red-700',
  RESTORE_DOCUMENT: 'bg-emerald-50 text-emerald-700',
  CREATE_DOCUMENT_VERSION: 'bg-purple-50 text-purple-700',
  VIEW_DOCUMENT_VERSION: 'bg-indigo-50 text-indigo-700',

  CREATE_STAFF: 'bg-blue-50 text-blue-700',
  UPDATE_STAFF: 'bg-cyan-50 text-cyan-700',
  DEACTIVATE_STAFF: 'bg-orange-50 text-orange-700',
  REACTIVATE_STAFF: 'bg-emerald-50 text-emerald-700',
  DELETE_STAFF: 'bg-red-50 text-red-700',
  RESET_STAFF_PASSWORD: 'bg-amber-50 text-amber-700',
  UPDATE_STAFF_PERMISSIONS: 'bg-indigo-50 text-indigo-700',
  GRANT_PERMISSION: 'bg-emerald-50 text-emerald-700',
  REVOKE_PERMISSION: 'bg-orange-50 text-orange-700',

  CREATE_OFFICE_ADMIN: 'bg-blue-50 text-blue-700',
  UPDATE_OFFICE_ADMIN: 'bg-cyan-50 text-cyan-700',
  RESET_OFFICE_ADMIN_PASSWORD: 'bg-amber-50 text-amber-700',
  DEACTIVATE_OFFICE_ADMIN: 'bg-orange-50 text-orange-700',
  REACTIVATE_OFFICE_ADMIN: 'bg-emerald-50 text-emerald-700',

  CREATE_OFFICE: 'bg-blue-50 text-blue-700',
  UPDATE_OFFICE: 'bg-cyan-50 text-cyan-700',
  SUSPEND_OFFICE: 'bg-orange-50 text-orange-700',
  ACTIVATE_OFFICE: 'bg-emerald-50 text-emerald-700',
  DELETE_OFFICE: 'bg-red-50 text-red-700',
  CHANGE_OFFICE_PLAN: 'bg-indigo-50 text-indigo-700',
  UPDATE_STORAGE_QUOTA: 'bg-purple-50 text-purple-700',

  STORAGE_QUOTA_UPDATED: 'bg-purple-50 text-purple-700',
  STORAGE_LIMIT_EXCEEDED: 'bg-orange-50 text-orange-700',
  DOCUMENT_UPLOAD_BLOCKED: 'bg-red-50 text-red-700',
  STORAGE_USAGE_UPDATED: 'bg-indigo-50 text-indigo-700',

  SUPER_ADMIN_VIEWED_OFFICE_DATA: 'bg-amber-50 text-amber-700',
  OFFICE_REGISTERED: 'bg-blue-50 text-blue-700',
  OFFICE_APPROVED: 'bg-emerald-50 text-emerald-700',
  OFFICE_REJECTED: 'bg-red-50 text-red-700',
};

function AuditLogs() {
  const { user } = useAuth();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [staffFilter, setStaffFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const isSuperAdmin = user?.role === 'super_admin';

  const endpoint = isSuperAdmin
    ? '/audit-logs/platform'
    : '/audit-logs/office';

  const backTo = isSuperAdmin
    ? '/super-admin-dashboard'
    : '/dashboard';

  // ========================================
  // FETCH AUDIT LOGS
  // ========================================

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get(endpoint);

        setLogs(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Failed to load audit logs'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [endpoint]);

  // ========================================
  // DELETE AUDIT LOG
  // ========================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this activity log?'
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError('');

      const deleteEndpoint = isSuperAdmin
        ? `/audit-logs/platform/${id}`
        : `/audit-logs/office/${id}`;

      await api.delete(deleteEndpoint);

      setLogs((prevLogs) =>
        prevLogs.filter((log) => log._id !== id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to delete audit log'
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ========================================
  // UNIQUE USERS / STAFF
  // ========================================

  const staffList = useMemo(() => {
    const users = new Map();

    logs.forEach((log) => {
      if (log.userId?._id) {
        users.set(log.userId._id, {
          id: log.userId._id,
          name: log.userId.name || 'Unknown',
          role: log.userId.role || '',
        });
      }
    });

    return Array.from(users.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [logs]);

  // ========================================
  // FILTER LOGS
  // ========================================

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const userName = log.userId?.name || '';
      const userEmail = log.userId?.email || '';
      const userRole = log.userId?.role || '';
      const action = log.action || '';

      const details = [
        log.metadata?.fileName,
        log.metadata?.email,
        log.metadata?.reason,
        log.metadata?.targetName,
        log.metadata?.targetEmail,
        log.metadata?.targetUserId,
        log.metadata?.clientName,
        log.metadata?.caseNumber,
        log.metadata?.documentName,
        log.metadata?.officeName,
        log.metadata?.message,
      ]
        .filter(Boolean)
        .join(' ');

      const searchText = `
        ${userName}
        ${userEmail}
        ${userRole}
        ${action}
        ${details}
      `.toLowerCase();

      // Search
      const matchesSearch =
        !search ||
        searchText.includes(search.toLowerCase().trim());

      // Staff/User
      const matchesStaff =
        !staffFilter ||
        log.userId?._id === staffFilter;

      // Date
      const logDate = new Date(log.createdAt);

      let matchesFromDate = true;
      let matchesToDate = true;

      if (fromDate) {
        const startDate = new Date(`${fromDate}T00:00:00`);
        matchesFromDate = logDate >= startDate;
      }

      if (toDate) {
        const endDate = new Date(`${toDate}T23:59:59.999`);
        matchesToDate = logDate <= endDate;
      }

      return (
        matchesSearch &&
        matchesStaff &&
        matchesFromDate &&
        matchesToDate
      );
    });
  }, [
    logs,
    search,
    staffFilter,
    fromDate,
    toDate,
  ]);

  // ========================================
  // CLEAR FILTERS
  // ========================================

  const clearFilters = () => {
    setSearch('');
    setStaffFilter('');
    setFromDate('');
    setToDate('');
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <p className="text-slate-500">
        Loading...
      </p>
    );
  }

  // ========================================
  // ERROR
  // ========================================

  if (error) {
    return (
      <p className="text-red-600 bg-red-50 px-4 py-3 rounded-lg">
        {error}
      </p>
    );
  }

  return (
    <div>

      {/* ========================================
          HEADER
      ======================================== */}

      <BackButton to={backTo} />

      <h2 className="text-2xl font-bold text-slate-800 mb-2">
        Activity Log
      </h2>

      <p className="text-sm text-slate-500 mb-6">
        {isSuperAdmin
          ? 'Recent activity across the entire platform'
          : 'Recent activity in your office'}
      </p>

      {/* ========================================
          FILTERS
      ======================================== */}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Search
            </label>

            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search activity..."
                className="w-full px-3 py-2.5 pl-10 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>

              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2">
            
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.04 6.04a7.5 7.5 0 0 0 10.61 10.61Z" />
              </svg>
            </div>
          </div>

          {/* Staff / User */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Staff / User
            </label>

            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            
              <option value="">
                All Users
              </option>

              {staffList.map((staff) => (
                <option
                  key={staff.id}
                  value={staff.id}
                >
                  {staff.name}
                  {staff.role
                    ? ` (${staff.role.replace('_', ' ')})`
                    : ''}
                </option>
              ))}
            </select>
          </div>

          {/* From Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              From Date
            </label>

            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
          </div>
          {/* To Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              To Date
            </label>

            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
          </div>

        </div>

        {/* Filter Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100">

          <p className="text-sm text-slate-500">
            Showing{' '}
            <span className="font-semibold text-slate-700">
              {filteredLogs.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-slate-700">
              {logs.length}
            </span>{' '}
            activities
          </p>

          {(search ||
            staffFilter ||
            fromDate ||
            toDate) && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
              Clear Filters
            </button>
          )}

        </div>
      </div>

      {/* ========================================
          ACTIVITY TABLE
      ======================================== */}

      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">

        <table className="min-w-full divide-y divide-slate-200">

          <thead className="bg-slate-50">

            <tr>
              {[
                'User',
                'Action',
                isSuperAdmin ? 'Office' : null,
                'Details',
                'When',
                'Delete',
              ]
                .filter(Boolean)
                .map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
            </tr>

          </thead>

          <tbody className="divide-y divide-slate-100">

            {/* No Results */}
            {filteredLogs.length === 0 ? (
              <tr>
                <td
                  colSpan={isSuperAdmin ? 6 : 5}
                  className="px-4 py-8 text-center text-slate-400"
                >
                  {logs.length === 0
                    ? 'No activity yet'
                    : 'No activity matches your filters'}
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (

                <tr
                  key={log._id}
                  className="hover:bg-slate-50">
                

                  {/* User */}
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {log.userId?.name || 'Unknown'}

                    <span className="text-slate-400 text-xs ml-1">
                      ({log.userId?.role || '—'})
                    </span>
                  </td>

                  {/* Action */}
                  <td className="px-4 py-3">

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        actionColors[log.action] ||
                        'bg-slate-100 text-slate-600'
                      }`}>
                      {log.action.replace(/_/g, ' ')}
                    </span>

                  </td>

                  {/* Office - Super Admin Only */}
                  {isSuperAdmin && (
                    <td className="px-4 py-3 text-sm text-slate-700">
                      {log.officeId?.name || 'Platform'}
                    </td>
                  )}

                  {/* Details */}
                  <td className="px-4 py-3 text-sm text-slate-500">
                    {log.metadata?.fileName ||
                      log.metadata?.email ||
                      log.metadata?.reason ||
                      log.metadata?.targetName ||
                      log.metadata?.targetEmail ||
                      log.metadata?.clientName ||
                      log.metadata?.caseNumber ||
                      log.metadata?.documentName ||
                      log.metadata?.officeName ||
                      log.metadata?.message ||
                      '—'}
                  </td>

                  {/* Date */}
                  <td className="px-4 py-3 text-sm text-slate-500 whitespace-nowrap">
                    {new Date(
                      log.createdAt
                    ).toLocaleString()}
                  </td>

                  {/* Delete */}
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(log._id)}
                      disabled={deletingId === log._id}
                      className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Delete activity log"
                    >
                      {deletingId === log._id
                        ? 'Deleting...'
                        : 'Delete'}
                    </button>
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

export default AuditLogs;