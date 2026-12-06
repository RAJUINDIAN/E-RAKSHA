
import { useMemo, useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Activity,
  LockKeyhole,
  Search,
  Filter,
  MapPin,
  Monitor,
  FileSearch,
} from 'lucide-react';

const DEMO_INCIDENTS = [
  {
    id: 'CYB001',
    type: 'Multiple Failed Logins',
    user: 'Admin Account A',
    portal: 'Scholarship Portal',
    district: 'Bengaluru Urban',
    attempts: 18,
    risk: 'High',
    status: 'Under Investigation',
    description: 'Repeated unsuccessful login attempts detected.',
  },
  {
    id: 'CYB002',
    type: 'Unusual Admin Access',
    user: 'Admin Account B',
    portal: 'Welfare Portal',
    district: 'Mysuru',
    attempts: 7,
    risk: 'Medium',
    status: 'Pending Review',
    description: 'Unusual administrative access pattern detected.',
  },
  {
    id: 'CYB003',
    type: 'Suspicious Record Modification',
    user: 'Admin Account C',
    portal: 'Scholarship Portal',
    district: 'Bengaluru Urban',
    attempts: 12,
    risk: 'High',
    status: 'Under Investigation',
    description: 'Unusual changes to scholarship records require verification.',
  },
  {
    id: 'CYB004',
    type: 'Repeated Login Failures',
    user: 'User Account D',
    portal: 'Welfare Portal',
    district: 'Ballari',
    attempts: 5,
    risk: 'Low',
    status: 'Valid',
    description: 'Login failures require routine security review.',
  },
  {
    id: 'CYB005',
    type: 'Unusual Data Access',
    user: 'Admin Account E',
    portal: 'Scholarship Portal',
    district: 'Mysuru',
    attempts: 24,
    risk: 'High',
    status: 'Pending Review',
    description: 'High-volume record access requires authorization checks.',
  },
  {
    id: 'CYB006',
    type: 'Suspicious Login Pattern',
    user: 'User Account F',
    portal: 'Welfare Portal',
    district: 'Dharwad',
    attempts: 9,
    risk: 'Medium',
    status: 'Valid',
    description: 'Login pattern differs from the normal account activity.',
  },
  {
    id: 'CYB007',
    type: 'Unauthorized Access Indicator',
    user: 'Admin Account G',
    portal: 'Scholarship Portal',
    district: 'Ballari',
    attempts: 15,
    risk: 'High',
    status: 'Under Investigation',
    description: 'Access permission mismatch requires verification.',
  },
  {
    id: 'CYB008',
    type: 'Unusual Login Frequency',
    user: 'User Account H',
    portal: 'Welfare Portal',
    district: 'Hassan',
    attempts: 4,
    risk: 'Low',
    status: 'Pending Review',
    description: 'Login frequency flagged for routine review.',
  },
];

const STATUS_OPTIONS = [
  'All Statuses',
  'Under Investigation',
  'Pending Review',
  'Valid',
  'Duplicate',
];

function SummaryCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon className="size-5 text-blue-400" />
      </div>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    'Under Investigation': 'bg-red-500/10 text-red-300 border-red-400/20',
    'Pending Review': 'bg-amber-500/10 text-amber-300 border-amber-400/20',
    Valid: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20',
    Duplicate: 'bg-purple-500/10 text-purple-300 border-purple-400/20',
  };

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs ${styles[status] || 'border-white/10 text-slate-300'}`}>
      {status}
    </span>
  );
}

export default function CyberFraudMonitoring() {
  const [incidents, setIncidents] = useState(DEMO_INCIDENTS);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All Risks');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [selectedIncident, setSelectedIncident] = useState(null);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        incident.id,
        incident.type,
        incident.user,
        incident.portal,
        incident.district,
        incident.description,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesRisk =
        riskFilter === 'All Risks' || incident.risk === riskFilter;

      const matchesStatus =
        statusFilter === 'All Statuses' ||
        incident.status === statusFilter;

      return matchesSearch && matchesRisk && matchesStatus;
    });
  }, [incidents, search, riskFilter, statusFilter]);

  const totalIncidents = incidents.length;

  const highRiskCount = incidents.filter(
    (item) => item.risk === 'High'
  ).length;

  const suspiciousLogins = incidents.filter(
    (item) =>
      item.type.toLowerCase().includes('login') ||
      item.type.toLowerCase().includes('failed')
  ).length;

  const pendingCount = incidents.filter(
    (item) =>
      item.status === 'Pending Review' ||
      item.status === 'Under Investigation'
  ).length;

  const districtCounts = Object.entries(
    incidents.reduce((result, incident) => {
      result[incident.district] = (result[incident.district] || 0) + 1;
      return result;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const categoryCounts = Object.entries(
    incidents.reduce((result, incident) => {
      result[incident.type] = (result[incident.type] || 0) + 1;
      return result;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const updateStatus = (id, newStatus) => {
    setIncidents((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );

    setSelectedIncident((current) =>
      current?.id === id ? { ...current, status: newStatus } : current
    );
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="size-6 text-blue-400" />
            <h2 className="text-xl font-semibold text-white">
              Cyber Fraud Monitoring
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Monitor suspicious digital activities across government portals.
          </p>
        </div>

        <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs text-amber-300">
          Fictional Demo Dataset
        </span>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Incidents"
          value={totalIncidents}
          icon={Activity}
          description="Records in demo dataset"
        />
        <SummaryCard
          title="High Risk Incidents"
          value={highRiskCount}
          icon={AlertTriangle}
          description="Require closer verification"
        />
        <SummaryCard
          title="Login-related Incidents"
          value={suspiciousLogins}
          icon={LockKeyhole}
          description="Login activity indicators"
        />
        <SummaryCard
          title="Pending Cases"
          value={pendingCount}
          icon={FileSearch}
          description="Awaiting review or investigation"
        />
      </div>

      {/* CATEGORY AND DISTRICT ANALYSIS */}
      <div className="grid gap-4 lg:grid-cols-2">

        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <div className="flex items-center gap-2">
            <Monitor className="size-5 text-blue-400" />
            <h3 className="font-semibold text-white">
              Incident Category Analysis
            </h3>
          </div>

          <div className="mt-5 space-y-4">
            {categoryCounts.map(([category, count]) => (
              <div key={category}>
                <div className="mb-1 flex justify-between gap-2 text-sm">
                  <span className="text-slate-300">{category}</span>
                  <span className="text-slate-400">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{
                      width: `${(count / totalIncidents) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <div className="flex items-center gap-2">
            <MapPin className="size-5 text-purple-400" />
            <h3 className="font-semibold text-white">
              District-wise Cyber Incidents
            </h3>
          </div>

          <div className="mt-5 space-y-4">
            {districtCounts.map(([district, count]) => (
              <div key={district}>
                <div className="mb-1 flex justify-between gap-2 text-sm">
                  <span className="text-slate-300">{district}</span>
                  <span className="text-slate-400">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-purple-500"
                    style={{
                      width: `${(count / totalIncidents) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Distribution of fictional cyber incident records.
          </p>
        </section>
      </div>

      {/* SEARCH AND FILTERS */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="size-5 text-blue-400" />
          <h3 className="font-semibold text-white">
            Search and Filter Incidents
          </h3>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ID, incident, account..."
              className="w-full rounded-lg border border-white/10 bg-navy-950 py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={riskFilter}
            onChange={(event) => setRiskFilter(event.target.value)}
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
          >
            <option>All Risks</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>
      </section>

      {/* INCIDENT TABLE */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-navy-900">
        <div className="border-b border-white/10 p-5">
          <h3 className="font-semibold text-white">
            Cyber Security Incident Queue
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Showing {filteredIncidents.length} of {totalIncidents} incidents
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">Incident ID</th>
                <th className="px-5 py-4">Incident Type</th>
                <th className="px-5 py-4">Account</th>
                <th className="px-5 py-4">Portal</th>
                <th className="px-5 py-4">District</th>
                <th className="px-5 py-4">Attempts</th>
                <th className="px-5 py-4">Risk</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredIncidents.map((incident) => (
                <tr key={incident.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-4 font-medium text-blue-300">
                    {incident.id}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {incident.type}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {incident.user}
                  </td>
                  <td className="px-5 py-4 text-slate-400">
                    {incident.portal}
                  </td>
                  <td className="px-5 py-4 text-slate-400">
                    {incident.district}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {incident.attempts}
                  </td>
                  <td className="px-5 py-4">
                    <span className={
                      incident.risk === 'High'
                        ? 'text-red-400'
                        : incident.risk === 'Medium'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }>
                      {incident.risk}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={incident.status} />
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedIncident(incident)}
                      className="rounded-lg border border-blue-400/30 px-3 py-1.5 text-xs text-blue-300 hover:bg-blue-500/10"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}

              {filteredIncidents.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-5 py-10 text-center text-slate-500">
                    No matching cyber incidents found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* INCIDENT DETAILS */}
      {selectedIncident && (
        <section className="rounded-xl border border-blue-400/20 bg-navy-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">
                Incident Details – {selectedIncident.id}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Review the incident and update its investigation status.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedIncident(null)}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Incident Type</p>
              <p className="mt-1 text-sm text-white">{selectedIncident.type}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Account</p>
              <p className="mt-1 text-sm text-white">{selectedIncident.user}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Government Portal</p>
              <p className="mt-1 text-sm text-white">{selectedIncident.portal}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">District</p>
              <p className="mt-1 text-sm text-white">{selectedIncident.district}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Recorded Attempts</p>
              <p className="mt-1 text-sm text-white">{selectedIncident.attempts}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Risk Level</p>
              <p className="mt-1 text-sm text-white">{selectedIncident.risk}</p>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-white/10 bg-navy-950 p-4">
            <p className="text-xs text-slate-500">Incident Description</p>
            <p className="mt-2 text-sm text-slate-300">
              {selectedIncident.description}
            </p>
          </div>

          <div className="mt-5 max-w-sm">
            <label className="mb-2 block text-xs text-slate-400">
              Update Incident Status
            </label>
            <select
              value={selectedIncident.status}
              onChange={(event) =>
                updateStatus(selectedIncident.id, event.target.value)
              }
              className="w-full rounded-lg border border-white/10 bg-navy-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            >
              {STATUS_OPTIONS.slice(1).map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Demo only: status changes remain in browser memory and reset on refresh.
            Suspicious activity indicators are not proof of a cyberattack.
          </p>
        </section>
      )}

      
    </div>
  );
}
