
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  ShieldAlert,
  AlertTriangle,
  Activity,
  Search,
  Filter,
  FileSearch,
  Upload,
  RefreshCw,
  MapPin,
  FileSpreadsheet,
  X,
  CheckCircle,
  Clock,
  Eye,
  Database,
  Zap,
} from 'lucide-react';

const API_URL = 'https://e-raksha-czrt.onrender.com/api/cyber-fraud';

const STATUS_OPTIONS = [
  'New',
  'Pending Review',
  'Under Investigation',
  'Resolved',
];

function SummaryCard({ title, value, icon: Icon, description, color }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon className={`size-5 ${color}`} />
      </div>

      <p className="mt-3 text-3xl font-semibold text-white">
        {value ?? 0}
      </p>

      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    New: 'bg-blue-500/10 text-blue-300 border-blue-400/20',
    'Pending Review': 'bg-amber-500/10 text-amber-300 border-amber-400/20',
    'Under Investigation':
      'bg-red-500/10 text-red-300 border-red-400/20',
    Resolved: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20',
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs ${
        styles[status] || 'border-white/10 text-slate-300'
      }`}
    >
      {status}
    </span>
  );
}

function RiskBadge({ risk }) {
  const styles = {
    High: 'bg-red-500/10 text-red-300 border-red-400/20',
    Medium: 'bg-amber-500/10 text-amber-300 border-amber-400/20',
    Low: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
        styles[risk] || 'border-white/10 text-slate-300'
      }`}
    >
      {risk === 'High' && (
        <span className="size-1.5 animate-pulse rounded-full bg-red-400" />
      )}
      {risk}
    </span>
  );
}

export default function CyberFraudMonitoring() {
  const fileInputRef = useRef(null);

  const [incidents, setIncidents] = useState([]);

  const [summary, setSummary] = useState({
    total_alerts: 0,
    high_risk: 0,
    medium_risk: 0,
    low_risk: 0,
    pending_review: 0,
    under_investigation: 0,
  });

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadMessage, setUploadMessage] = useState('');

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All Risks');
  const [statusFilter, setStatusFilter] = useState('All Statuses');

  const [selectedIncident, setSelectedIncident] = useState(null);

  // =====================================
  // FETCH ALERTS AND SUMMARY
  // =====================================

  const fetchFraudData = async () => {
    try {
      setError('');

      const [alertsResponse, summaryResponse] = await Promise.all([
        fetch(`${API_URL}/alerts/`),
        fetch(`${API_URL}/summary/`),
      ]);

      if (!alertsResponse.ok || !summaryResponse.ok) {
        throw new Error('Unable to retrieve fraud monitoring data.');
      }

      const alertsData = await alertsResponse.json();
      const summaryData = await summaryResponse.json();

      const formattedAlerts = alertsData.alerts.map((alert) => ({
        id: alert.alert_id,
        type: alert.alert_type,
        user: alert.application_id || 'Not available',
        portal: alert.source_file || 'CSV Upload',
        district: 'Not recorded',
        attempts: 'N/A',
        risk: alert.severity,
        status: alert.status,
        description: alert.description,
        detectedValue: alert.detected_value,
        createdAt: alert.created_at,
      }));

      setIncidents(formattedAlerts);
      setSummary(summaryData);

      setSelectedIncident((current) => {
        if (!current) return null;

        return (
          formattedAlerts.find((item) => item.id === current.id) || null
        );
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFraudData();
  }, []);

  // =====================================
  // CSV UPLOAD
  // =====================================

  const handleCSVUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Please select a valid CSV file.');
      event.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploading(true);
      setError('');
      setUploadMessage('');

      const response = await fetch(`${API_URL}/upload-csv/`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || 'CSV upload failed.');
      }

      setUploadMessage(
        `Analysis completed! ${result.total_records} records analyzed and ${result.total_alerts} alerts generated.`
      );

      await fetchFraudData();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  // =====================================
  // UPDATE ALERT STATUS
  // =====================================

  const updateStatus = async (id, newStatus) => {
    try {
      setError('');

      const response = await fetch(
        `${API_URL}/alerts/${encodeURIComponent(id)}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to update alert status.');
      }

      await fetchFraudData();
      setUploadMessage('Alert status updated successfully.');
    } catch (err) {
      setError(err.message);
    }
  };

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        incident.id,
        incident.type,
        incident.user,
        incident.portal,
        incident.description,
        incident.detectedValue,
      ].some((value) =>
        String(value || '').toLowerCase().includes(query)
      );

      const matchesRisk =
        riskFilter === 'All Risks' || incident.risk === riskFilter;

      const matchesStatus =
        statusFilter === 'All Statuses' ||
        incident.status === statusFilter;

      return matchesSearch && matchesRisk && matchesStatus;
    });
  }, [incidents, search, riskFilter, statusFilter]);

  // =====================================
  // CATEGORY ANALYSIS
  // =====================================

  const categoryCounts = Object.entries(
    incidents.reduce((result, incident) => {
      result[incident.type] = (result[incident.type] || 0) + 1;
      return result;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const totalIncidents = incidents.length;

  // =====================================
  // USER INTERFACE
  // =====================================

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="size-6 text-blue-400" />

            <h2 className="text-xl font-semibold text-white">
              Cyber Fraud Monitoring
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-400">
            Monitor suspicious application patterns and cyber fraud alerts
            across government portals.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={fetchFraudData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5"
          >
            <RefreshCw className="size-4" />
            Refresh
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {uploading ? (
              <RefreshCw className="size-4 animate-spin" />
            ) : (
              <Upload className="size-4" />
            )}

            {uploading ? 'Analyzing...' : 'Upload CSV'}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleCSVUpload}
          />
        </div>
      </div>

      {/* SUCCESS MESSAGE */}

      {uploadMessage && (
        <div className="flex items-start gap-3 rounded-lg border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle className="mt-0.5 size-5 shrink-0" />
          <p>{uploadMessage}</p>
          <button
            onClick={() => setUploadMessage('')}
            className="ml-auto"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <p>{error}</p>
          <button onClick={() => setError('')} className="ml-auto">
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Fraud Alerts"
          value={summary.total_alerts}
          icon={Activity}
          description="All detected suspicious activities"
          color="text-blue-400"
        />

        <SummaryCard
          title="High Risk Alerts"
          value={summary.high_risk}
          icon={AlertTriangle}
          description="Require priority investigation"
          color="text-red-400"
        />

        <SummaryCard
          title="Medium Risk Alerts"
          value={summary.medium_risk}
          icon={ShieldAlert}
          description="Require admin verification"
          color="text-amber-400"
        />

        <SummaryCard
          title="Pending Cases"
          value={summary.pending_review}
          icon={FileSearch}
          description="Awaiting review or investigation"
          color="text-purple-400"
        />
      </div>

      {/* ADDITIONAL STATISTICS */}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-navy-900 p-4">
          <p className="text-xs text-slate-400">Low Risk Alerts</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {summary.low_risk}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-navy-900 p-4">
          <p className="text-xs text-slate-400">Under Investigation</p>
          <p className="mt-2 text-2xl font-semibold text-red-400">
            {summary.under_investigation}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-navy-900 p-4">
          <p className="text-xs text-slate-400">Resolved Alerts</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {incidents.filter((item) => item.status === 'Resolved').length}
          </p>
        </div>
      </div>

      {/* CATEGORY ANALYSIS */}

      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="flex items-center gap-2">
          <Zap className="size-5 text-blue-400" />
          <h3 className="font-semibold text-white">
            Fraud Detection Category Analysis
          </h3>
        </div>

        {categoryCounts.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">
            No fraud alerts available.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {categoryCounts.map(([category, count]) => (
              <div key={category}>
                <div className="mb-1 flex justify-between gap-2 text-sm">
                  <span className="text-slate-300">{category}</span>
                  <span className="text-slate-400">{count}</span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-blue-500 transition-all duration-500"
                    style={{
                      width: `${totalIncidents ? (count / totalIncidents) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SEARCH AND FILTERS */}

      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="size-5 text-blue-400" />
          <h3 className="font-semibold text-white">
            Search and Filter Fraud Alerts
          </h3>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search alert ID, application..."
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
            <option>All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* ALERT TABLE */}

      <section className="overflow-hidden rounded-xl border border-white/10 bg-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
          <div>
            <h3 className="font-semibold text-white">
              Cyber Fraud Alert Queue
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredIncidents.length} of {totalIncidents} alerts
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <Database className="size-4" />
            SQLite Connected
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">Alert ID</th>
                <th className="px-5 py-4">Alert Type</th>
                <th className="px-5 py-4">Application</th>
                <th className="px-5 py-4">Detected Value</th>
                <th className="px-5 py-4">Severity</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-slate-400">
                    <RefreshCw className="mx-auto mb-3 size-6 animate-spin" />
                    Loading fraud alerts...
                  </td>
                </tr>
              ) : filteredIncidents.map((incident) => (
                <tr
                  key={incident.id}
                  className={`transition-colors hover:bg-white/[0.03] ${
                    incident.risk === 'High'
                      ? 'border-l-2 border-l-red-500'
                      : ''
                  }`}
                >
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
                    {incident.detectedValue || 'N/A'}
                  </td>

                  <td className="px-5 py-4">
                    <RiskBadge risk={incident.risk} />
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={incident.status} />
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedIncident(incident)}
                      className="flex items-center gap-1.5 rounded-lg border border-blue-400/30 px-3 py-1.5 text-xs text-blue-300 hover:bg-blue-500/10"
                    >
                      <Eye className="size-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {!loading && filteredIncidents.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    No matching fraud alerts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ALERT DETAILS */}

      {selectedIncident && (
        <section className="rounded-xl border border-blue-400/20 bg-navy-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="size-5 text-blue-400" />
              <h3 className="font-semibold text-white">
                Alert Details – {selectedIncident.id}
              </h3>
            </div>

            <button
              onClick={() => setSelectedIncident(null)}
              className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/5"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Alert Type</p>
              <p className="mt-1 text-sm text-white">
                {selectedIncident.type}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Application ID</p>
              <p className="mt-1 text-sm text-white">
                {selectedIncident.user}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Source File</p>
              <p className="mt-1 text-sm text-white">
                {selectedIncident.portal}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Severity</p>
              <div className="mt-1">
                <RiskBadge risk={selectedIncident.risk} />
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-500">Detected Value</p>
              <p className="mt-1 break-all text-sm text-white">
                {selectedIncident.detectedValue || 'Not available'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Created At</p>
              <p className="mt-1 text-sm text-white">
                {selectedIncident.createdAt
                  ? new Date(selectedIncident.createdAt).toLocaleString()
                  : 'Not available'}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-white/10 bg-navy-950 p-4">
            <p className="text-xs text-slate-500">Alert Description</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {selectedIncident.description}
            </p>
          </div>

          <div className="mt-5 max-w-sm">
            <label className="mb-2 block text-xs text-slate-400">
              Update Investigation Status
            </label>

            <select
              value={selectedIncident.status}
              onChange={(event) =>
                updateStatus(selectedIncident.id, event.target.value)
              }
              className="w-full rounded-lg border border-white/10 bg-navy-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Suspicious activity indicators require human investigation
            and do not independently establish fraud.
          </p>
        </section>
      )}

      {/* FOOTER */}

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <Activity className="size-4 text-emerald-400" />
          Connected to E-RAKSHA Fraud Detection Backend
        </span>

        <span className="flex items-center gap-2">
          <Clock className="size-4" />
          Live data from SQLite
        </span>
      </div>
    </div>
  );
}
