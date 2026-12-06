
import { useEffect, useState } from 'react';
import {
  FileSearch,
  GraduationCap,
  HandHeart,
  ShieldAlert,
  Clock3,
  Activity,
  ClipboardList,
} from 'lucide-react';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import PagePlaceholder from '../components/PagePlaceholder.jsx';
import StatCard from '../components/StatCard.jsx';

export default function AdminDashboard() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAlerts() {
      try {
        const response = await fetch('/data/alerts.csv');

        if (!response.ok) {
          throw new Error('Could not load alerts.csv');
        }

        const csvText = await response.text();
        const rows = csvText.trim().split(/\r?\n/);
        const headers = rows[0].split(',').map((item) => item.trim());

        const records = rows.slice(1).filter(Boolean).map((row) => {
          const values = row.split(',');
          return Object.fromEntries(
            headers.map((header, index) => [
              header,
              values[index]?.trim() ?? '',
            ])
          );
        });

        setAlerts(records);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadAlerts();
  }, []);

  const countCategory = (category) =>
    alerts.filter((alert) => alert.category === category).length;

  const openInvestigations = alerts.filter(
    (alert) => alert.status === 'Under Investigation'
  ).length;

  const chartData = [
    { category: 'Scholarship', alerts: countCategory('Scholarship') },
    { category: 'Welfare', alerts: countCategory('Welfare') },
    { category: 'Cyber', alerts: countCategory('Cyber Fraud') },
  ];

  return (
    <PagePlaceholder
      description="A central overview of fraud alerts and suspicious patterns across monitored government services."
      sections={[]}
    >
      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}. Check that public/data/alerts.csv exists.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Scholarship alerts"
          value={loading ? '...' : countCategory('Scholarship')}
          icon={GraduationCap}
          hint="CSV demonstration data"
        />
        <StatCard
          label="Welfare alerts"
          value={loading ? '...' : countCategory('Welfare')}
          icon={HandHeart}
          hint="CSV demonstration data"
        />
        <StatCard
          label="Cyber fraud alerts"
          value={loading ? '...' : countCategory('Cyber Fraud')}
          icon={ShieldAlert}
          hint="CSV demonstration data"
        />
        <StatCard
          label="Open investigations"
          value={loading ? '...' : openInvestigations}
          icon={FileSearch}
          hint="Under investigation"
        />
      </div>

      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <h2 className="font-semibold">Alerts by Category</h2>
        <p className="mb-4 mt-1 text-xs text-slate-500">
          {loading ? 'Loading CSV data...' : `${alerts.length} demonstration records loaded`}
        </p>

        <div className="h-64">
          {!loading && alerts.length > 0 && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: '#0a1128',
                    border: '1px solid #1e293b',
                  }}
                />
                <Bar dataKey="alerts" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Recent Alerts</h2>
            <p className="mt-1 text-xs text-slate-500">
              Fictional CSV demonstration records
            </p>
          </div>
          <Activity className="size-5 text-blue-400" />
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Loading alerts...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="border-b border-white/10 text-slate-400">
                <tr>
                  <th className="p-3">Alert ID</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Risk</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr key={alert.alert_id} className="border-b border-white/5">
                    <td className="p-3">{alert.alert_id}</td>
                    <td className="p-3">{alert.category}</td>
                    <td className="p-3">{alert.description}</td>
                    <td className="p-3">{alert.risk_level}</td>
                    <td className="p-3">{alert.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <div className="flex items-center gap-2">
            <Clock3 className="size-5 text-blue-400" />
            <h2 className="font-semibold">Risk Trends</h2>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            Historical risk trends will be added in the analytics module.
          </p>
        </section>

        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <div className="flex items-center gap-2">
            <ClipboardList className="size-5 text-blue-400" />
            <h2 className="font-semibold">Pending Actions</h2>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            Investigation assignments will appear here.
          </p>
        </section>
      </div>
    </PagePlaceholder>
  );
}
