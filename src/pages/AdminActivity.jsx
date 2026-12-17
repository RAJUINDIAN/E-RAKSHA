
import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Users,
  FileEdit,
  ShieldAlert,
  Search,
  Filter,
  Eye,
} from 'lucide-react';

const ACTION_OPTIONS = [
  'All Actions',
  'Login',
  'Logout',
  'Record Modification',
  'Case Review',
  'Status Change',
  'Report Generation',
  'Repeated Login',
  'Access Review',
  'Investigation Update',
  'Permission Change',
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

function RiskBadge({ risk }) {
  const styles = {
    High: 'bg-red-500/10 text-red-300 border-red-400/20',
    Medium: 'bg-amber-500/10 text-amber-300 border-amber-400/20',
    Low: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20',
  };

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs ${styles[risk]}`}>
      {risk}
    </span>
  );
}

function ActivityStatus({ status }) {
  const styles = {
    Normal: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20',
    Flagged: 'bg-red-500/10 text-red-300 border-red-400/20',
    'Review Required': 'bg-amber-500/10 text-amber-300 border-amber-400/20',
  };

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs ${styles[status]}`}>
      {status}
    </span>
  );
}

export default function AdminActivity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
  const fetchActivities = async () => {
    try {
      const response = await fetch('https://e-raksha-czrt.onrender.com/api/activities/');

      if (!response.ok) {
        throw new Error('Failed to fetch admin activities');
      }

      const data = await response.json();

      const formattedActivities = data.map((item) => ({
        id: item.activity_id,
        admin: item.admin_id,
        action: item.action,
        module: item.module,
        description: item.description || '',
        date: item.created_at,
        risk: item.risk_level,
        status: item.status,
      }));

      setActivities(formattedActivities);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchActivities();
}, []);

  const [search, setSearch] = useState('');
  const [adminFilter, setAdminFilter] = useState('All Admins');
  const [actionFilter, setActionFilter] = useState('All Actions');
  const [riskFilter, setRiskFilter] = useState('All Risks');
  const [selectedActivity, setSelectedActivity] = useState(null);

  const admins = [...new Set(activities.map((item) => item.admin))];

  const filteredActivities = useMemo(() => {
    return activities.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        item.id,
        item.admin,
        item.action,
        item.module,
        item.description,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesAdmin =
        adminFilter === 'All Admins' || item.admin === adminFilter;

      const matchesAction =
        actionFilter === 'All Actions' || item.action === actionFilter;

      const matchesRisk =
        riskFilter === 'All Risks' || item.risk === riskFilter;

      return matchesSearch && matchesAdmin && matchesAction && matchesRisk;
    });
  }, [activities, search, adminFilter, actionFilter, riskFilter]);

  const totalActivities = activities.length;
  const activeAdmins = admins.length;

  const flaggedActivities = activities.filter(
    (item) => item.status === 'Flagged'
  ).length;

  const reviewActivities = activities.filter(
    (item) => item.status === 'Review Required'
  ).length;

  const actionCounts = Object.entries(
    activities.reduce((result, item) => {
      result[item.action] = (result[item.action] || 0) + 1;
      return result;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const adminCounts = Object.entries(
    activities.reduce((result, item) => {
      result[item.admin] = (result[item.admin] || 0) + 1;
      return result;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      {loading && (
  <p className="text-slate-400">Loading admin activities...</p>
)}

{error && (
  <p className="text-red-400">{error}</p>
)}

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="size-6 text-blue-400" />
            <h2 className="text-xl font-semibold text-white">
              Admin Activity
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Monitor administrator actions and identify unusual behaviour.
          </p>
        </div>
      </div>

      
      {/* SUMMARY CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Activities"
          value={totalActivities}
          icon={Activity}
          description="Recorded administrator activities"
        />
        <SummaryCard
          title="Admin Accounts"
          value={activeAdmins}
          icon={Users}
          description="Administrators with recorded activity"
        />
        <SummaryCard
          title="Flagged Activities"
          value={flaggedActivities}
          icon={ShieldAlert}
          description="Require security review"
        />
        <SummaryCard
          title="Review Required"
          value={reviewActivities}
          icon={Eye}
          description="Awaiting verification"
        />
      </div>

      {/* ACTIVITY DISTRIBUTION */}
      <div className="grid gap-4 lg:grid-cols-2">

        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <div className="flex items-center gap-2">
            <FileEdit className="size-5 text-blue-400" />
            <h3 className="font-semibold text-white">
              Activity Type Analysis
            </h3>
          </div>

          <div className="mt-5 space-y-4">
            {actionCounts.map(([action, count]) => (
              <div key={action}>
                <div className="mb-1 flex justify-between gap-2 text-sm">
                  <span className="text-slate-300">{action}</span>
                  <span className="text-slate-400">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${(count / totalActivities) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <div className="flex items-center gap-2">
            <Users className="size-5 text-purple-400" />
            <h3 className="font-semibold text-white">
              Admin-wise Activity
            </h3>
          </div>

          <div className="mt-5 space-y-4">
            {adminCounts.map(([admin, count]) => (
              <div key={admin}>
                <div className="mb-1 flex justify-between gap-2 text-sm">
                  <span className="text-slate-300">{admin}</span>
                  <span className="text-slate-400">{count} activities</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-purple-500"
                    style={{ width: `${(count / totalActivities) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* SEARCH AND FILTERS */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="size-5 text-blue-400" />
          <h3 className="font-semibold text-white">
            Search and Filter Activities
          </h3>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search activity or admin..."
              className="w-full rounded-lg border border-white/10 bg-navy-950 py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={adminFilter}
            onChange={(event) => setAdminFilter(event.target.value)}
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
          >
            <option>All Admins</option>
            {admins.map((admin) => (
              <option key={admin}>{admin}</option>
            ))}
          </select>

          <select
            value={actionFilter}
            onChange={(event) => setActionFilter(event.target.value)}
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
          >
            {ACTION_OPTIONS.map((action) => (
              <option key={action}>{action}</option>
            ))}
          </select>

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
        </div>
      </section>

      {/* ACTIVITY TABLE */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-navy-900">
        <div className="border-b border-white/10 p-5">
          <h3 className="font-semibold text-white">
            Administrator Activity Feed
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Showing {filteredActivities.length} of {totalActivities} activities
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">Activity ID</th>
                <th className="px-5 py-4">Admin</th>
                <th className="px-5 py-4">Action</th>
                <th className="px-5 py-4">Module</th>
                <th className="px-5 py-4">Date & Time</th>
                <th className="px-5 py-4">Risk</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredActivities.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-4 font-medium text-blue-300">
                    {item.id}
                  </td>
                  <td className="px-5 py-4 text-slate-300">{item.admin}</td>
                  <td className="px-5 py-4 text-slate-300">{item.action}</td>
                  <td className="px-5 py-4 text-slate-400">{item.module}</td>
                  <td className="px-5 py-4 text-slate-400">{item.date}</td>
                  <td className="px-5 py-4">
                    <RiskBadge risk={item.risk} />
                  </td>
                  <td className="px-5 py-4">
                    <ActivityStatus status={item.status} />
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedActivity(item)}
                      className="rounded-lg border border-blue-400/30 px-3 py-1.5 text-xs text-blue-300 hover:bg-blue-500/10"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredActivities.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-5 py-10 text-center text-slate-500">
                    No matching activities found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ACTIVITY DETAILS */}
      {selectedActivity && (
        <section className="rounded-xl border border-blue-400/20 bg-navy-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">
                Activity Details – {selectedActivity.id}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Administrator action information.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedActivity(null)}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Administrator</p>
              <p className="mt-1 text-sm text-white">{selectedActivity.admin}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Action Type</p>
              <p className="mt-1 text-sm text-white">{selectedActivity.action}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Module</p>
              <p className="mt-1 text-sm text-white">{selectedActivity.module}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Date & Time</p>
              <p className="mt-1 text-sm text-white">{selectedActivity.date}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Risk Level</p>
              <p className="mt-1 text-sm text-white">{selectedActivity.risk}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Activity Status</p>
              <p className="mt-1 text-sm text-white">{selectedActivity.status}</p>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-white/10 bg-navy-950 p-4">
            <p className="text-xs text-slate-500">Activity Description</p>
            <p className="mt-2 text-sm text-slate-300">
              {selectedActivity.description}
            </p>
          </div>
        </section>
      )}

      
    </div>
  );
}
