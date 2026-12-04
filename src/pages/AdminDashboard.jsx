// Overview page: summary cards and a chart ready to receive API data.
import { FileSearch, GraduationCap, HandHeart, ShieldAlert } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PagePlaceholder from '../components/PagePlaceholder.jsx';
import StatCard from '../components/StatCard.jsx';

// Category labels only. Fill "alerts" from the backend later; do not hard-code figures.
const chartData = [
  { category: 'Scholarship', alerts: null },
  { category: 'Welfare', alerts: null },
  { category: 'Cyber', alerts: null },
  { category: 'Admin', alerts: null },
];

export default function AdminDashboard() {
  return (
    <PagePlaceholder
      description="A summary of fraud alerts and open investigations across all monitored areas."
      sections={[
        { title: 'Recent alerts', text: 'Latest items flagged for review.' },
        { title: 'Risk trends', text: 'Change in flagged activity over time.' },
        { title: 'Pending actions', text: 'Cases waiting for an administrator.' },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Scholarship alerts" icon={GraduationCap} />
        <StatCard label="Welfare alerts" icon={HandHeart} />
        <StatCard label="Cyber fraud alerts" icon={ShieldAlert} />
        <StatCard label="Open investigations" icon={FileSearch} />
      </div>
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <h2 className="font-medium">Alerts by category</h2>
        <p className="mb-4 text-xs text-slate-500">No data yet</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="category" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} width={32} domain={[0, 10]} />
              <Tooltip contentStyle={{ background: '#0a1128', border: '1px solid #1e293b' }} />
              <Bar dataKey="alerts" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </PagePlaceholder>
  );
}
