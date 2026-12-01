import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api from '../services/api';
import PendingApprovals from '../components/PendingApprovals';
import { getErrorMessage } from '../utils/errorHelpers';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState({ total: 0, documents: [] });
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    const [statsResult, pendingResult] = await Promise.allSettled([
      api.get('/dashboard/office'),
      api.get('/dashboard/pending-documents'),
    ]);

    if (statsResult.status === 'rejected') {
      setError(getErrorMessage(statsResult.reason, 'Failed to load dashboard'));
      return;
    }

    setStats(statsResult.value.data);
    setError('');

    // The approvals list is optional: if it fails, the rest of the dashboard still works
    if (pendingResult.status === 'fulfilled') {
      setPending(pendingResult.value.data);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-600">
        {error}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="py-10 text-center text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  const cards = [
    {
      label: 'Waiting for approval',
      value: pending.total,
      color: 'bg-amber-50 text-amber-700',
      to: '/documents?status=pending',
      highlight: pending.total > 0,
    },
    {
      label: 'Total Clients',
      value: stats.totalClients,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Active Cases',
      value: stats.activeCases,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Total Documents',
      value: stats.totalDocuments,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Staff Count',
      value: stats.staffCount,
      color: 'bg-cyan-50 text-cyan-700',
    },
    {
      label: 'Storage Used',
      value: `${(stats.totalStorageMB / 1024).toFixed(2)} GB`,
      color: 'bg-slate-100 text-slate-700',
    },
  ];

  const overviewData = [
    { name: 'Clients', value: stats.totalClients },
    { name: 'Cases', value: stats.activeCases },
    { name: 'Documents', value: stats.totalDocuments },
    { name: 'Staff', value: stats.staffCount },
  ];

  const caseDocumentData = [
    { name: 'Cases', value: stats.activeCases },
    { name: 'Documents', value: stats.totalDocuments },
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Office Dashboard
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Overview of your office activity
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Wrapper = card.to ? Link : 'div';
          const wrapperProps = card.to ? { to: card.to } : {};

          return (
            <Wrapper
              key={card.label}
              {...wrapperProps}
              className={`rounded-xl border bg-white p-5 shadow-sm ${
                card.highlight ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'
              } ${card.to ? 'transition-shadow hover:shadow-md' : ''}`}
            >
              <div
                className={`mb-4 inline-flex rounded-lg px-3 py-2 text-sm font-medium ${card.color}`}
              >
                {card.label}
              </div>

              <p className="text-3xl font-bold text-slate-800">
                {card.value}
              </p>
            </Wrapper>
          );
        })}
      </div>

      {/* Documents waiting for the manager's review */}
      <PendingApprovals
        documents={pending.documents}
        total={pending.total}
        onChanged={loadDashboard}
      />

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Office Overview */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-slate-800">
              Office Overview
            </h3>

            <p className="text-sm text-slate-500">
              Clients, cases, documents and staff
            </p>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overviewData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar
                  dataKey="value"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                  barSize={45}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cases vs Documents */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-slate-800">
              Cases & Documents
            </h3>

            <p className="text-sm text-slate-500">
              Comparison of active cases and documents
            </p>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={caseDocumentData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={100}
                  innerRadius={55}
                  paddingAngle={3}
                >
                  <Cell fill="#f59e0b" />
                  <Cell fill="#10b981" />
                </Pie>

                <Tooltip />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Storage */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex justify-between text-sm text-slate-600 mb-2">
          <span>
            Storage: {(stats.totalStorageMB / 1024).toFixed(2)} GB used
          </span>

          <span>
            {(stats.storageQuotaMB / 1024).toFixed(0)} GB limit
          </span>
        </div>

        <div className="w-full bg-slate-100 rounded-full h-3">
          <div
            className={`h-3 rounded-full ${
              stats.storagePercentUsed > 90
                ? 'bg-red-500'
                : 'bg-blue-500'
            }`}
            style={{
              width: `${Math.min(stats.storagePercentUsed, 100)}%`,
            }}
          />
        </div>
      </div>

    </div>
  );
}

export default Dashboard;