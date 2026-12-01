import { useEffect, useState } from 'react';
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

function SuperAdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/super-admin');
        setStats(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load dashboard'
        );
      }
    };

    fetchStats();
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-600">
        {error}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center py-12 text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  const totalStorageGB = (stats.totalStorageMB / 1024).toFixed(2);

  const cards = [
    {
      label: 'Total Offices',
      value: stats.totalOffices,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Active Offices',
      value: stats.activeOffices,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Suspended Offices',
      value: stats.suspendedOffices,
      color: 'bg-red-50 text-red-700',
    },
    {
      label: 'Total Users',
      value: stats.totalUsers,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Total Clients',
      value: stats.totalClients,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Total Documents',
      value: stats.totalDocuments,
      color: 'bg-cyan-50 text-cyan-700',
    },
    {
      label: 'Total Storage',
      value: `${totalStorageGB} GB`,
      color: 'bg-slate-100 text-slate-700',
    },
  ];

  const platformData = [
    {
      name: 'Offices',
      value: stats.totalOffices,
    },
    {
      name: 'Users',
      value: stats.totalUsers,
    },
    {
      name: 'Clients',
      value: stats.totalClients,
    },
    {
      name: 'Documents',
      value: stats.totalDocuments,
    },
  ];

  const officeStatusData = [
    {
      name: 'Active',
      value: stats.activeOffices,
    },
    {
      name: 'Suspended',
      value: stats.suspendedOffices,
    },
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Platform Dashboard
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Overview of your entire platform
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div
              className={`mb-4 inline-flex rounded-lg px-3 py-2 text-sm font-medium ${card.color}`}>
              {card.label}
            </div>

            <p className="text-3xl font-bold text-slate-800">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Platform Overview */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-slate-800">
              Platform Overview
            </h3>

            <p className="text-sm text-slate-500">
              Offices, users, clients and documents
            </p>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}/>

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false} />

                <YAxis
                  axisLine={false}
                  tickLine={false}/>

                <Tooltip />

                <Bar
                  dataKey="value"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                  barSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Office Status */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-slate-800">
              Office Status
            </h3>

            <p className="text-sm text-slate-500">
              Current status of all offices
            </p>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={officeStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={100}
                  innerRadius={55}
                  paddingAngle={3} >
                  <Cell fill="#10b981" />
                  <Cell fill="#ef4444" />
                </Pie>

                <Tooltip />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Storage */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              Storage Usage
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Total documents storage used across the platform
            </p>
          </div>

          <div className="text-right">
            <p className="text-2xl font-bold text-slate-800">
              {totalStorageGB} GB
            </p>

            <p className="text-sm text-slate-500">
              Total Storage
            </p>
          </div>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600"
            style={{
              width: `${Math.min(
                (parseFloat(totalStorageGB) / 350) * 100, // 350 GB = rough sum of default plan quotas, just for visual scale
                100
              )}%`,
            }}/>
        </div>
      </div>

    </div>
  );
}

export default SuperAdminDashboard;