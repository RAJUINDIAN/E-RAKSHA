// Reports page: report options and a trend chart ready to receive API data.
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PagePlaceholder from '../components/PagePlaceholder.jsx';

// Month labels only. Values come from the backend later.
const trendData = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month) => ({ month, cases: null }));

export default function Reports() {
  return (
    <PagePlaceholder
      description="Generate summaries of alerts, investigations and outcomes."
      sections={[
        { title: 'Report builder', text: 'Choose the module and date range.' },
        { title: 'Saved reports', text: 'Reopen previously generated reports.' },
        { title: 'Export', text: 'Download as PDF or CSV.' },
      ]}
    >
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <h2 className="font-medium">Case trend</h2>
        <p className="mb-4 text-xs text-slate-500">No data yet</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} width={32} domain={[0, 10]} />
              <Tooltip contentStyle={{ background: '#0a1128', border: '1px solid #1e293b' }} />
              <Line type="monotone" dataKey="cases" stroke="#3b82f6" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </PagePlaceholder>
  );
}
