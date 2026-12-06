
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  GraduationCap,
  Search,
  Users,
  Building2,
  IndianRupee,
  Filter,
  FileSearch,
} from 'lucide-react';

const DEMO_APPLICATIONS = [
  {
    id: 'SCH001',
    student: 'Student A',
    institution: 'ABC College',
    district: 'Bengaluru Urban',
    amount: 25000,
    issue: 'Repeated student details',
    risk: 'High',
    status: 'Under Investigation',
  },
  {
    id: 'SCH002',
    student: 'Student B',
    institution: 'XYZ Institute',
    district: 'Mysuru',
    amount: 18000,
    issue: 'Unusual scholarship amount',
    risk: 'Medium',
    status: 'Pending Review',
  },
  {
    id: 'SCH003',
    student: 'Student C',
    institution: 'ABC College',
    district: 'Bengaluru Urban',
    amount: 25000,
    issue: 'Repeated institution details',
    risk: 'High',
    status: 'Under Investigation',
  },
  {
    id: 'SCH004',
    student: 'Student D',
    institution: 'National College',
    district: 'Tumakuru',
    amount: 12000,
    issue: 'Missing supporting documents',
    risk: 'Low',
    status: 'Pending Review',
  },
  {
    id: 'SCH005',
    student: 'Student E',
    institution: 'XYZ Institute',
    district: 'Mysuru',
    amount: 18000,
    issue: 'Duplicate application pattern',
    risk: 'High',
    status: 'Duplicate',
  },
  {
    id: 'SCH006',
    student: 'Student F',
    institution: 'Government College',
    district: 'Dharwad',
    amount: 15000,
    issue: 'Eligibility details require review',
    risk: 'Medium',
    status: 'Valid',
  },
  {
    id: 'SCH007',
    student: 'Student G',
    institution: 'National College',
    district: 'Tumakuru',
    amount: 32000,
    issue: 'Unusual amount variation',
    risk: 'High',
    status: 'Pending Review',
  },
  {
    id: 'SCH008',
    student: 'Student H',
    institution: 'Government College',
    district: 'Dharwad',
    amount: 15000,
    issue: 'Missing supporting documents',
    risk: 'Low',
    status: 'Valid',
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

export default function ScholarshipMonitoring() {
  const [applications, setApplications] = useState(DEMO_APPLICATIONS);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All Risks');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [selectedApplication, setSelectedApplication] = useState(null);

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        application.id,
        application.student,
        application.institution,
        application.district,
        application.issue,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesRisk =
        riskFilter === 'All Risks' || application.risk === riskFilter;

      const matchesStatus =
        statusFilter === 'All Statuses' ||
        application.status === statusFilter;

      return matchesSearch && matchesRisk && matchesStatus;
    });
  }, [applications, search, riskFilter, statusFilter]);

  const totalApplications = applications.length;
  const highRiskCount = applications.filter((item) => item.risk === 'High').length;
  const duplicateCount = applications.filter((item) => item.status === 'Duplicate').length;
  const pendingCount = applications.filter(
    (item) => item.status === 'Pending Review' ||
      item.status === 'Under Investigation'
  ).length;

  const districtCounts = Object.entries(
    applications.reduce((result, application) => {
      result[application.district] = (result[application.district] || 0) + 1;
      return result;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const updateStatus = (id, newStatus) => {
    setApplications((current) =>
      current.map((application) =>
        application.id === id
          ? { ...application, status: newStatus }
          : application
      )
    );

    setSelectedApplication((current) =>
      current?.id === id
        ? { ...current, status: newStatus }
        : current
    );
  };

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap className="size-6 text-blue-400" />
            <h2 className="text-xl font-semibold text-white">
              Scholarship Monitoring
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Monitor scholarship applications and identify suspicious patterns.
          </p>
        </div>

        <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs text-amber-300">
          Fictional Demo Dataset
        </span>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Applications"
          value={totalApplications}
          icon={GraduationCap}
          description="Applications in demo dataset"
        />
        <SummaryCard
          title="High Risk Records"
          value={highRiskCount}
          icon={AlertTriangle}
          description="Require closer verification"
        />
        <SummaryCard
          title="Duplicate Cases"
          value={duplicateCount}
          icon={Users}
          description="Marked as duplicate"
        />
        <SummaryCard
          title="Pending Cases"
          value={pendingCount}
          icon={FileSearch}
          description="Awaiting review or investigation"
        />
      </div>

      {/* PATTERN INSIGHTS */}
      <div className="grid gap-4 lg:grid-cols-2">

        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <div className="flex items-center gap-2">
            <Building2 className="size-5 text-blue-400" />
            <h3 className="font-semibold text-white">
              Institution-wise Applications
            </h3>
          </div>

          <div className="mt-5 space-y-4">
            {Object.entries(
              applications.reduce((result, application) => {
                result[application.institution] =
                  (result[application.institution] || 0) + 1;
                return result;
              }, {})
            )
              .sort((a, b) => b[1] - a[1])
              .map(([institution, count]) => (
                <div key={institution}>
                  <div className="mb-1 flex justify-between gap-2 text-sm">
                    <span className="text-slate-300">{institution}</span>
                    <span className="text-slate-400">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{
                        width: `${(count / totalApplications) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Repeated institution records are indicators for verification, not proof of fraud.
          </p>
        </section>

        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <div className="flex items-center gap-2">
            <IndianRupee className="size-5 text-amber-400" />
            <h3 className="font-semibold text-white">
              District-wise Applications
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
                      width: `${(count / totalApplications) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Application distribution across demonstration districts.
          </p>
        </section>
      </div>

      {/* FILTERS */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="size-5 text-blue-400" />
          <h3 className="font-semibold text-white">
            Search and Filter Applications
          </h3>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ID, student, institution..."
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

      {/* APPLICATION TABLE */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 p-5">
          <div>
            <h3 className="font-semibold text-white">
              Scholarship Application Records
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredApplications.length} of {totalApplications} records
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">Application ID</th>
                <th className="px-5 py-4">Student</th>
                <th className="px-5 py-4">Institution</th>
                <th className="px-5 py-4">District</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Risk</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredApplications.map((application) => (
                <tr key={application.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-4 font-medium text-blue-300">
                    {application.id}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {application.student}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {application.institution}
                  </td>
                  <td className="px-5 py-4 text-slate-400">
                    {application.district}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    ₹{application.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-4">
                    <span className={
                      application.risk === 'High'
                        ? 'text-red-400'
                        : application.risk === 'Medium'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }>
                      {application.risk}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={application.status} />
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedApplication(application)}
                      className="rounded-lg border border-blue-400/30 px-3 py-1.5 text-xs text-blue-300 hover:bg-blue-500/10"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}

              {filteredApplications.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-5 py-10 text-center text-slate-500">
                    No matching scholarship applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* APPLICATION DETAILS */}
      {selectedApplication && (
        <section className="rounded-xl border border-blue-400/20 bg-navy-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">
                Application Details – {selectedApplication.id}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Review the flagged application and update its review status.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedApplication(null)}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Student</p>
              <p className="mt-1 text-sm text-white">{selectedApplication.student}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Institution</p>
              <p className="mt-1 text-sm text-white">{selectedApplication.institution}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">District</p>
              <p className="mt-1 text-sm text-white">{selectedApplication.district}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Scholarship Amount</p>
              <p className="mt-1 text-sm text-white">
                ₹{selectedApplication.amount.toLocaleString('en-IN')}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Detected Pattern</p>
              <p className="mt-1 text-sm text-amber-300">{selectedApplication.issue}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Risk Level</p>
              <p className="mt-1 text-sm text-white">{selectedApplication.risk}</p>
            </div>
          </div>

          <div className="mt-5 max-w-sm">
            <label className="mb-2 block text-xs text-slate-400">
              Update Application Status
            </label>
            <select
              value={selectedApplication.status}
              onChange={(event) =>
                updateStatus(selectedApplication.id, event.target.value)
              }
              className="w-full rounded-lg border border-white/10 bg-navy-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            >
              {STATUS_OPTIONS.slice(1).map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Demo only: status changes are held in browser memory and reset on refresh.
            A flagged pattern does not establish fraud.
          </p>
        </section>
      )}

      
    </div>
  );
}
