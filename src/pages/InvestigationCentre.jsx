
import { useEffect, useMemo, useState } from 'react';
import {
  FileSearch,
  ClipboardList,
  Clock,
  ShieldCheck,
} from 'lucide-react';

import PagePlaceholder from '../components/PagePlaceholder.jsx';

const STATUSES = [
  'Under Investigation',
  'Pending Review',
  'Valid',
  'Duplicate',
  'Invalid',
  'Confirmed Fraud',
];

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const parseLine = (line) =>
    line.match(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)
      ?.map((value) =>
        value.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')
      ) ?? [];

  const headers = parseLine(lines[0]).map((item) => item.trim());

  return lines.slice(1).filter(Boolean).map((line) => {
    const values = parseLine(line);
    return Object.fromEntries(
      headers.map((header, index) => [
        header,
        values[index]?.trim() ?? '',
      ])
    );
  });
}

export default function InvestigationCentre() {
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [selectedCase, setSelectedCase] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadCases() {
      try {
        const response = await fetch('/data/alerts.csv');
        if (!response.ok) throw new Error('Could not load alerts.csv');

        const text = await response.text();
        const records = parseCSV(text);

        setCases(records.map((record) => ({
          ...record,
          investigationStatus: record.status || 'Pending Review',
          remarks: '',
        })));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadCases();
  }, []);

  const updateCase = (alertId, changes) => {
    setCases((previous) =>
      previous.map((item) =>
        item.alert_id === alertId ? { ...item, ...changes } : item
      )
    );

    setSelectedCase((previous) =>
      previous?.alert_id === alertId
        ? { ...previous, ...changes }
        : previous
    );
  };

  const filteredCases = useMemo(() => {
    return cases.filter((item) => {
      const searchMatch = [
        item.alert_id,
        item.description,
        item.district,
        item.category,
      ].some((value) =>
        (value || '').toLowerCase().includes(search.toLowerCase())
      );

      return (
        searchMatch &&
        (statusFilter === 'All' ||
          item.investigationStatus === statusFilter) &&
        (riskFilter === 'All' || item.risk_level === riskFilter)
      );
    });
  }, [cases, search, statusFilter, riskFilter]);

  const openCases = cases.filter(
    (item) =>
      item.investigationStatus === 'Under Investigation' ||
      item.investigationStatus === 'Pending Review'
  ).length;

  const highRiskCases = cases.filter(
    (item) => item.risk_level === 'High'
  ).length;

  const resolvedCases = cases.filter(
    (item) =>
      ['Valid', 'Duplicate', 'Invalid', 'Confirmed Fraud'].includes(
        item.investigationStatus
      )
  ).length;

  return (
    <PagePlaceholder
      description="Review flagged records, monitor investigation progress and record administrative decisions."
      sections={[]}
    >
      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Cases', value: cases.length, icon: ClipboardList },
          { label: 'Open Cases', value: openCases, icon: Clock },
          { label: 'High Risk Cases', value: highRiskCases, icon: FileSearch },
          { label: 'Reviewed Cases', value: resolvedCases, icon: ShieldCheck },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-white/10 bg-navy-900 p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{label}</p>
              <Icon className="size-5 text-blue-400" />
            </div>
            <p className="mt-3 text-3xl font-semibold">
              {loading ? '...' : value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and filters */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <h2 className="font-semibold">Case Search and Filters</h2>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search case ID, district or description..."
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm"
          >
            <option value="All">All Investigation Statuses</option>
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>

          <select
            value={riskFilter}
            onChange={(event) => setRiskFilter(event.target.value)}
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm"
          >
            <option value="All">All Risk Levels</option>
            <option value="High">High Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>
          </select>
        </div>
      </section>

      {/* Case queue */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Investigation Case Queue</h2>
          
          </div>
          <span className="text-xs text-slate-400">
            {filteredCases.length} cases found
          </span>
        </div>

        {error && (
          <p className="text-sm text-red-300">{error}</p>
        )}

        {loading ? (
          <p className="text-sm text-slate-400">Loading cases...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-white/10 text-slate-400">
                <tr>
                  <th className="p-3">Case ID</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">District</th>
                  <th className="p-3">Risk</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredCases.map((item) => (
                  <tr
                    key={item.alert_id}
                    className="border-b border-white/5 hover:bg-white/[0.03]"
                  >
                    <td className="p-3">{item.alert_id}</td>
                    <td className="p-3">{item.category}</td>
                    <td className="p-3">{item.district}</td>
                    <td className="p-3">{item.risk_level}</td>
                    <td className="p-3">{item.investigationStatus}</td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCase(item);
                          setRemarks(item.remarks);
                        }}
                        className="rounded-lg border border-blue-500/30 px-3 py-1.5 text-xs text-blue-300 hover:bg-blue-500/10"
                      >
                        View Case
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredCases.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-400">
                      No matching cases found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Case details */}
      {selectedCase && (
        <section className="rounded-xl border border-blue-500/30 bg-navy-900 p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold">
              Case Details — {selectedCase.alert_id}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Review the record and update its demonstration status.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">Description</p>
              <p className="mt-1 text-sm">{selectedCase.description}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Category / District</p>
              <p className="mt-1 text-sm">
                {selectedCase.category} / {selectedCase.district}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Risk Level</p>
              <p className="mt-1 text-sm">{selectedCase.risk_level}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Alert Date</p>
              <p className="mt-1 text-sm">{selectedCase.date}</p>
            </div>
          </div>

          <div className="mt-5">
            <label className="text-sm text-slate-300">
              Investigation Status
            </label>
            <select
              value={selectedCase.investigationStatus}
              onChange={(event) =>
                updateCase(selectedCase.alert_id, {
                  investigationStatus: event.target.value,
                })
              }
              className="mt-2 w-full rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm sm:max-w-md"
            >
              {STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>

          <div className="mt-5">
            <label className="text-sm text-slate-300">
              Investigation Remarks
            </label>
            <textarea
              value={remarks}
              onChange={(event) => {
                setRemarks(event.target.value);
                updateCase(selectedCase.alert_id, {
                  remarks: event.target.value,
                });
              }}
              rows={3}
              placeholder="Enter investigation observations..."
              className="mt-2 w-full rounded-lg border border-white/10 bg-navy-950 p-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setSelectedCase(null)}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-500"
          >
            Close Case Details
          </button>
        </section>
      )}

    
    </PagePlaceholder>
  );
}
