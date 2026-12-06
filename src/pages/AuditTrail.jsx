
import { useMemo, useState } from 'react';
import {
  ScrollText,
  ShieldAlert,
  Users,
  Search,
  Download,
  Eye,
  Clock,
  Filter,
  CheckCircle,
  XCircle,
} from 'lucide-react';

const DEMO_EVENTS = [
  {
    id: 'AUD-001',
    admin: 'Admin_01',
    action: 'Login',
    description: 'Administrator logged into the E-RAKSHA portal.',
    module: 'Authentication',
    risk: 'Low',
    date: '2026-12-01 09:15',
    result: 'Success',
  },
  {
    id: 'AUD-002',
    admin: 'Admin_02',
    action: 'Record Modification',
    description: 'Modified scholarship application amount.',
    module: 'Scholarship Monitoring',
    risk: 'High',
    date: '2026-12-01 10:30',
    result: 'Flagged',
  },
  {
    id: 'AUD-003',
    admin: 'Admin_01',
    action: 'Data Access',
    description: 'Viewed welfare beneficiary records.',
    module: 'Welfare Monitoring',
    risk: 'Low',
    date: '2026-12-01 11:05',
    result: 'Success',
  },
  {
    id: 'AUD-004',
    admin: 'Admin_03',
    action: 'Failed Login',
    description: 'Multiple unsuccessful login attempts detected.',
    module: 'Authentication',
    risk: 'High',
    date: '2026-12-02 08:45',
    result: 'Blocked',
  },
  {
    id: 'AUD-005',
    admin: 'Admin_02',
    action: 'Status Update',
    description: 'Changed a beneficiary record status.',
    module: 'Welfare Monitoring',
    risk: 'Medium',
    date: '2026-12-02 10:20',
    result: 'Success',
  },
  {
    id: 'AUD-006',
    admin: 'Admin_01',
    action: 'Data Export',
    description: 'Exported scholarship monitoring report.',
    module: 'Reports',
    risk: 'Medium',
    date: '2026-12-02 12:10',
    result: 'Success',
  },
  {
    id: 'AUD-007',
    admin: 'Admin_03',
    action: 'Record Deletion',
    description: 'Attempted to delete an administrative record.',
    module: 'Data Management',
    risk: 'High',
    date: '2026-12-03 09:40',
    result: 'Flagged',
  },
  {
    id: 'AUD-008',
    admin: 'Admin_02',
    action: 'Login',
    description: 'Administrator logged into the portal.',
    module: 'Authentication',
    risk: 'Low',
    date: '2026-12-03 10:00',
    result: 'Success',
  },
  {
    id: 'AUD-009',
    admin: 'Admin_01',
    action: 'Permission Change',
    description: 'Attempted to modify an administrator permission.',
    module: 'Admin Management',
    risk: 'High',
    date: '2026-12-03 14:25',
    result: 'Flagged',
  },
  {
    id: 'AUD-010',
    admin: 'Admin_03',
    action: 'Data Access',
    description: 'Accessed cyber fraud incident information.',
    module: 'Cyber Fraud Monitoring',
    risk: 'Medium',
    date: '2026-12-04 11:30',
    result: 'Success',
  },
];

const RISK_STYLES = {
  High: 'bg-red-500/10 text-red-300 border-red-500/20',
  Medium: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  Low: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
};

function MetricCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon className="size-5 text-blue-400" />
      </div>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function exportCSV(records) {
  const columns = [
    'id',
    'admin',
    'action',
    'description',
    'module',
    'risk',
    'date',
    'result',
  ];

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
  link.download = 'eraksha-audit-trail.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export default function AuditTrail() {
  const [events] = useState(DEMO_EVENTS);
  const [search, setSearch] = useState('');
  const [adminFilter, setAdminFilter] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        event.id,
        event.admin,
        event.action,
        event.description,
        event.module,
      ].some((value) => value.toLowerCase().includes(query));

      return (
        matchesSearch &&
        (adminFilter === 'All' || event.admin === adminFilter) &&
        (actionFilter === 'All' || event.action === actionFilter) &&
        (riskFilter === 'All' || event.risk === riskFilter)
      );
    });
  }, [events, search, adminFilter, actionFilter, riskFilter]);

  const totalEvents = events.length;
  const flaggedEvents = events.filter(
    (event) => event.result === 'Flagged'
  ).length;
  const uniqueAdmins = new Set(events.map((event) => event.admin)).size;
  const highRiskEvents = events.filter(
    (event) => event.risk === 'High'
  ).length;

  const selectClass =
    'rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold">Audit Trail</h2>
          <p className="mt-1 text-sm text-slate-400">
            Monitor administrative activities and review suspicious system events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportCSV(filteredEvents)}
          disabled={filteredEvents.length === 0}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="size-4" />
          Export CSV
        </button>
      </div>

      <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-200">
        Demonstration data only. Production audit logs must be generated and
        securely stored by the backend.
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Events"
          value={totalEvents}
          icon={ScrollText}
          description="Recorded demonstration events"
        />
        <MetricCard
          title="Flagged Events"
          value={flaggedEvents}
          icon={ShieldAlert}
          description="Events requiring review"
        />
        <MetricCard
          title="Admin Accounts"
          value={uniqueAdmins}
          icon={Users}
          description="Unique demo administrators"
        />
        <MetricCard
          title="High Risk Events"
          value={highRiskEvents}
          icon={Clock}
          description="Events marked high risk"
        />
      </div>

      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="size-4 text-blue-400" />
          <h3 className="font-semibold">Search and Filters</h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search audit events..."
              className="w-full rounded-lg border border-white/10 bg-navy-950 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={adminFilter}
            onChange={(event) => setAdminFilter(event.target.value)}
            className={selectClass}
          >
            <option value="All">All Administrators</option>
            <option value="Admin_01">Admin_01</option>
            <option value="Admin_02">Admin_02</option>
            <option value="Admin_03">Admin_03</option>
          </select>

          <select
            value={actionFilter}
            onChange={(event) => setActionFilter(event.target.value)}
            className={selectClass}
          >
            <option value="All">All Actions</option>
            {[...new Set(events.map((event) => event.action))].map((action) => (
              <option key={action} value={action}>{action}</option>
            ))}
          </select>

          <select
            value={riskFilter}
            onChange={(event) => setRiskFilter(event.target.value)}
            className={selectClass}
          >
            <option value="All">All Risk Levels</option>
            <option value="High">High Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>
          </select>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Showing {filteredEvents.length} of {totalEvents} events
        </p>
      </section>

      <section className="overflow-hidden rounded-xl border border-white/10 bg-navy-900">
        <div className="border-b border-white/10 p-5">
          <h3 className="font-semibold">Chronological Event Log</h3>
          <p className="mt-1 text-xs text-slate-400">
            Review who performed an action, what changed and when.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3">Event ID</th>
                <th className="px-5 py-3">Administrator</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Date & Time</th>
                <th className="px-5 py-3">Risk</th>
                <th className="px-5 py-3">Result</th>
                <th className="px-5 py-3">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredEvents.map((event) => (
                <tr key={event.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-4 font-medium text-blue-300">
                    {event.id}
                  </td>
                  <td className="px-5 py-4">{event.admin}</td>
                  <td className="px-5 py-4">{event.action}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-slate-400">
                    {event.date}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full border px-2.5 py-1 text-xs ${RISK_STYLES[event.risk]}`}>
                      {event.risk}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`flex items-center gap-1.5 text-xs ${
                      event.result === 'Flagged'
                        ? 'text-red-300'
                        : event.result === 'Blocked'
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                    }`}>
                      {event.result === 'Success'
                        ? <CheckCircle className="size-3.5" />
                        : <XCircle className="size-3.5" />}
                      {event.result}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(event)}
                      className="flex items-center gap-1.5 text-blue-300 hover:text-blue-200"
                    >
                      <Eye className="size-4" />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredEvents.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-10 text-center text-slate-400">
                    No matching audit events found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedEvent && (
        <section className="rounded-xl border border-blue-500/20 bg-navy-900 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-blue-300">EVENT DETAILS</p>
              <h3 className="mt-1 text-lg font-semibold">{selectedEvent.id}</h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 hover:bg-white/5"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['Administrator', selectedEvent.admin],
              ['Action', selectedEvent.action],
              ['Module', selectedEvent.module],
              ['Date & Time', selectedEvent.date],
              ['Risk Level', selectedEvent.risk],
              ['Result', selectedEvent.result],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-white/[0.03] p-3">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-1 text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-lg bg-white/[0.03] p-4">
            <p className="text-xs text-slate-500">Event Description</p>
            <p className="mt-2 text-sm text-slate-200">
              {selectedEvent.description}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
