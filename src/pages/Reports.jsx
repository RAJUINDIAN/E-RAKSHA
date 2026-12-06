
import { useMemo, useState } from 'react';
import {
  FileText,
  Download,
  ShieldAlert,
  GraduationCap,
  HandHeart,
  Activity,
  Search,
  Filter,
  BarChart3,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const REPORT_DATA = [
  { id: 'REP-001', category: 'Scholarship', district: 'Bengaluru Urban', risk: 'High', status: 'Under Investigation', date: '2026-12-01' },
  { id: 'REP-002', category: 'Welfare', district: 'Mysuru', risk: 'High', status: 'Pending Review', date: '2026-12-01' },
  { id: 'REP-003', category: 'Cyber Fraud', district: 'Ballari', risk: 'Medium', status: 'Under Investigation', date: '2026-12-02' },
  { id: 'REP-004', category: 'Scholarship', district: 'Tumakuru', risk: 'High', status: 'Pending Review', date: '2026-12-02' },
  { id: 'REP-005', category: 'Welfare', district: 'Dharwad', risk: 'Low', status: 'Valid', date: '2026-12-02' },
  { id: 'REP-006', category: 'Cyber Fraud', district: 'Bengaluru Urban', risk: 'High', status: 'Under Investigation', date: '2026-12-03' },
  { id: 'REP-007', category: 'Scholarship', district: 'Mandya', risk: 'Medium', status: 'Pending Review', date: '2026-12-03' },
  { id: 'REP-008', category: 'Welfare', district: 'Hassan', risk: 'Medium', status: 'Duplicate', date: '2026-12-03' },
  { id: 'REP-009', category: 'Cyber Fraud', district: 'Shivamogga', risk: 'Low', status: 'Valid', date: '2026-12-04' },
  { id: 'REP-010', category: 'Scholarship', district: 'Kolar', risk: 'Medium', status: 'Pending Review', date: '2026-12-04' },
  { id: 'REP-011', category: 'Welfare', district: 'Mysuru', risk: 'High', status: 'Under Investigation', date: '2026-12-05' },
  { id: 'REP-012', category: 'Cyber Fraud', district: 'Tumakuru', risk: 'Medium', status: 'Pending Review', date: '2026-12-05' },
];

const MONTHLY_DATA = [
  { month: 'Jan', cases: 12 },
  { month: 'Feb', cases: 18 },
  { month: 'Mar', cases: 15 },
  { month: 'Apr', cases: 24 },
  { month: 'May', cases: 20 },
  { month: 'Jun', cases: 29 },
];

const CATEGORIES = ['Scholarship', 'Welfare', 'Cyber Fraud'];

const RISK_STYLES = {
  High: 'bg-red-500/10 text-red-300 border-red-500/20',
  Medium: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  Low: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
};

function SummaryCard({ title, value, icon: Icon, note }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-900 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon className="size-5 text-blue-400" />
      </div>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{note}</p>
    </div>
  );
}

function exportReport(records) {
  const columns = ['id', 'category', 'district', 'risk', 'status', 'date'];

  const escapeCSV = (value) =>
    `"${String(value ?? '').replace(/"/g, '""')}"`;

  const csv = [
    columns.join(','),
    ...records.map((record) =>
      columns.map((column) => escapeCSV(record[column])).join(',')
    ),
  ].join('\n');

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'eraksha-fraud-report.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const [category, setCategory] = useState('All');
  const [risk, setRisk] = useState('All');
  const [search, setSearch] = useState('');

  const filteredData = useMemo(() => {
    const query = search.toLowerCase();

    return REPORT_DATA.filter((record) => {
      const matchesCategory =
        category === 'All' || record.category === category;

      const matchesRisk =
        risk === 'All' || record.risk === risk;

      const matchesSearch = [
        record.id,
        record.category,
        record.district,
        record.status,
      ].some((value) => value.toLowerCase().includes(query));

      return matchesCategory && matchesRisk && matchesSearch;
    });
  }, [category, risk, search]);

  const total = filteredData.length;
  const highRisk = filteredData.filter((item) => item.risk === 'High').length;
  const pending = filteredData.filter((item) =>
    ['Pending Review', 'Under Investigation'].includes(item.status)
  ).length;
  const confirmed = filteredData.filter(
    (item) => item.status === 'Confirmed Fraud'
  ).length;

  const categoryData = CATEGORIES.map((name) => ({
    category: name,
    cases: filteredData.filter((item) => item.category === name).length,
  }));

  const districtData = [...new Set(filteredData.map((item) => item.district))]
    .map((district) => ({
      district,
      cases: filteredData.filter((item) => item.district === district).length,
    }))
    .sort((a, b) => b.cases - a.cases);

  const selectClass =
    'rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold">Reports & Analytics</h2>
          <p className="mt-1 text-sm text-slate-400">
            Generate and analyse E-RAKSHA fraud monitoring reports.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportReport(filteredData)}
          disabled={filteredData.length === 0}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="size-4" />
          Export Report CSV
        </button>
      </div>

     

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Records"
          value={total}
          icon={FileText}
          note="Records matching current filters"
        />
        <SummaryCard
          title="High Risk"
          value={highRisk}
          icon={ShieldAlert}
          note="Records marked high risk"
        />
        <SummaryCard
          title="Pending Review"
          value={pending}
          icon={Activity}
          note="Pending or under investigation"
        />
        <SummaryCard
          title="Confirmed Fraud"
          value={confirmed}
          icon={BarChart3}
          note="Confirmed cases in this dataset"
        />
      </div>

      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="size-4 text-blue-400" />
          <h3 className="font-semibold">Report Filters</h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ID or district..."
              className="w-full rounded-lg border border-white/10 bg-navy-950 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={selectClass}
          >
            <option value="All">All Categories</option>
            <option value="Scholarship">Scholarship</option>
            <option value="Welfare">Welfare</option>
            <option value="Cyber Fraud">Cyber Fraud</option>
          </select>

          <select
            value={risk}
            onChange={(event) => setRisk(event.target.value)}
            className={selectClass}
          >
            <option value="All">All Risk Levels</option>
            <option value="High">High Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>
          </select>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <h3 className="font-semibold">Category-wise Report</h3>
          <p className="mb-4 mt-1 text-xs text-slate-500">
            Distribution of filtered records by category
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ background: '#0a1128', border: '1px solid #1e293b' }} />
                <Bar dataKey="cases" fill="#3b82f6" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <h3 className="font-semibold">District-wise Report</h3>
          <p className="mb-4 mt-1 text-xs text-slate-500">
            Records grouped by district
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="district" stroke="#94a3b8" fontSize={10} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ background: '#0a1128', border: '1px solid #1e293b' }} />
                <Bar dataKey="cases" fill="#8b5cf6" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <h3 className="font-semibold">Monthly Case Trend</h3>
        <p className="mb-4 mt-1 text-xs text-slate-500">
          Illustrative monthly trend — replace with backend data later
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MONTHLY_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: '#0a1128', border: '1px solid #1e293b' }} />
              <Line
                type="monotone"
                dataKey="cases"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-white/10 bg-navy-900">
        <div className="border-b border-white/10 p-5">
          <div className="flex items-center gap-2">
            <FileText className="size-5 text-blue-400" />
            <h3 className="font-semibold">Detailed Report Records</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {filteredData.length} matching records
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3">Report ID</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">District</th>
                <th className="px-5 py-3">Risk</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredData.map((record) => (
                <tr key={record.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-4 font-medium text-blue-300">{record.id}</td>
                  <td className="px-5 py-4">{record.category}</td>
                  <td className="px-5 py-4">{record.district}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full border px-2.5 py-1 text-xs ${RISK_STYLES[record.risk]}`}>
                      {record.risk}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-300">{record.status}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-slate-400">{record.date}</td>
                </tr>
              ))}

              {filteredData.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-400">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
