
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { useEffect, useMemo, useState } from 'react';
import {
  Upload,
  Search,
  Database,
  FileCheck,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Copy,
  XCircle,
} from 'lucide-react';

import PagePlaceholder from '../components/PagePlaceholder.jsx';

const REQUIRED_FIELDS = [
  'alert_id',
  'category',
  'description',
  'risk_level',
  'status',
  'district',
  'date',
];

const VALID_RISKS = ['High', 'Medium', 'Low'];

const VALID_STATUSES = [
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

  return lines.slice(1).filter((line) => line.trim()).map((line) => {
    const values = parseLine(line);
    return Object.fromEntries(
      headers.map((header, index) => [
        header,
        values[index]?.trim() ?? '',
      ])
    );
  });
}

function validateRecords(records) {
  const idCounts = {};

  records.forEach((record) => {
    const id = record.alert_id?.trim();
    if (id) idCounts[id] = (idCounts[id] || 0) + 1;
  });

  return records.map((record) => {
    const issues = [];

    REQUIRED_FIELDS.forEach((field) => {
      if (!record[field]?.trim()) {
        issues.push(`Missing ${field}`);
      }
    });

    if (record.alert_id && idCounts[record.alert_id] > 1) {
      issues.push('Duplicate Alert ID');
    }

    if (
      record.risk_level &&
      !VALID_RISKS.includes(record.risk_level)
    ) {
      issues.push('Invalid risk level');
    }

    if (
      record.status &&
      !VALID_STATUSES.includes(record.status)
    ) {
      issues.push('Invalid status');
    }

    return {
      ...record,
      validationIssues: issues,
      validationStatus: issues.length === 0 ? 'Passed' : 'Failed',
    };
  });
}

export default function DataManagement() {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [risk, setRisk] = useState('All');
  const [district, setDistrict] = useState('All');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [fileName, setFileName] = useState('alerts.csv');

  async function loadDefaultCSV() {
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/data/alerts.csv');
      if (!response.ok) throw new Error('CSV file could not be loaded');

      const text = await response.text();
      setRecords(parseCSV(text));
      setFileName('alerts.csv');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDefaultCSV();
  }, []);

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setMessage('Please upload a CSV file.');
      return;
    }

    try {
      const text = await file.text();
      const uploadedRecords = parseCSV(text);

      if (
        uploadedRecords.length === 0 ||
        !REQUIRED_FIELDS.every((field) =>
          Object.hasOwn(uploadedRecords[0], field)
        )
      ) {
        throw new Error('CSV is empty or missing required columns.');
      }

      setRecords(uploadedRecords);
      setFileName(file.name);
      setMessage(`${uploadedRecords.length} records imported. Validation completed.`);
    } catch (error) {
      setMessage(error.message);
    }

    event.target.value = '';
  }

  const validatedRecords = useMemo(
    () => validateRecords(records),
    [records]
  );

  const validationSummary = useMemo(() => {
    const passed = validatedRecords.filter(
      (record) => record.validationStatus === 'Passed'
    ).length;

    const failed = validatedRecords.length - passed;

    const duplicates = validatedRecords.filter(
      (record) => record.validationIssues.includes('Duplicate Alert ID')
    ).length;

    const missing = validatedRecords.filter(
      (record) =>
        record.validationIssues.some((issue) => issue.startsWith('Missing '))
    ).length;

    const invalid = validatedRecords.filter(
      (record) =>
        record.validationIssues.includes('Invalid risk level') ||
        record.validationIssues.includes('Invalid status')
    ).length;

    return { passed, failed, duplicates, missing, invalid };
  }, [validatedRecords]);

  const filteredRecords = useMemo(() => {
    return validatedRecords.filter((record) => {
      const searchMatch = [
        record.alert_id,
        record.description,
        record.district,
      ].some((value) =>
        (value ?? '').toLowerCase().includes(search.toLowerCase())
      );

      return (
        searchMatch &&
        (category === 'All' || record.category === category) &&
        (risk === 'All' || record.risk_level === risk) &&
        (district === 'All' || record.district === district)
      );
    });
  }, [validatedRecords, search, category, risk, district]);

  const categories = [
    ...new Set(records.map((record) => record.category).filter(Boolean)),
  ];

  const districts = [
    ...new Set(records.map((record) => record.district).filter(Boolean)),
  ];
const districtChartData = districts
  .map((name) => ({
    district: name,
    alerts: records.filter((record) => record.district === name).length,
  }))
  .sort((a, b) => b.alerts - a.alerts);
  const categoryDistrictData = districts.map((name) => ({
  district: name,
  Scholarship: records.filter(
    (r) => r.district === name && r.category === 'Scholarship'
  ).length,
  Welfare: records.filter(
    (r) => r.district === name && r.category === 'Welfare'
  ).length,
  Cyber: records.filter(
    (r) => r.district === name && r.category === 'Cyber Fraud'
  ).length,
}));
  const highRisk = records.filter(
    (record) => record.risk_level === 'High'
  ).length;

  const pending = records.filter(
    (record) =>
      record.status === 'Pending Review' ||
      record.status === 'Under Investigation'
  ).length;

  return (
    <PagePlaceholder
      description="Import, validate, search and manage datasets used by the E-RAKSHA fraud monitoring platform."
      sections={[]}
    >
      {/* Dataset summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Records', value: records.length, icon: Database },
          { label: 'High Risk Records', value: highRisk, icon: AlertTriangle },
          { label: 'Validation Passed', value: validationSummary.passed, icon: ShieldCheck },
          { label: 'Validation Failed', value: validationSummary.failed, icon: XCircle },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-white/10 bg-navy-900 p-5">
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

      {/* CSV upload */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <h2 className="font-semibold">Dataset Upload</h2>
        <p className="mt-1 text-xs text-slate-400">
          Current dataset: {fileName}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">
            <Upload className="size-4" />
            Upload CSV
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={handleUpload}
            />
          </label>

          <button
            type="button"
            onClick={loadDefaultCSV}
            className="flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
          >
            <RefreshCw className="size-4" />
            Reload default CSV
          </button>
        </div>

        {message && (
          <p className="mt-3 text-sm text-blue-300">{message}</p>
        )}

        <p className="mt-3 text-xs text-slate-500">
          Uploaded CSV files are currently stored only in browser memory.
        </p>
      </section>

      {/* Validation results */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-5 flex items-center gap-2">
          <ShieldCheck className="size-5 text-blue-400" />
          <div>
            <h2 className="font-semibold">Dataset Validation Report</h2>
            <p className="text-xs text-slate-500">
              Automatic data quality checks
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Duplicate IDs', value: validationSummary.duplicates, icon: Copy },
            { label: 'Missing Fields', value: validationSummary.missing, icon: AlertTriangle },
            { label: 'Invalid Values', value: validationSummary.invalid, icon: XCircle },
            { label: 'Passed Records', value: validationSummary.passed, icon: FileCheck },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-lg border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">{label}</p>
                <Icon className="size-4 text-slate-400" />
              </div>
              <p className="mt-2 text-2xl font-semibold">{loading ? '...' : value}</p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs text-slate-500">
          A record passes only when all required fields are present, its Alert ID
          is unique, and its risk level and status use recognised values.
          These checks assess data quality, not whether an alert is genuine.
        </p>
      </section>

      {/* Search and filters */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <h2 className="font-semibold">Search and Filter Records</h2>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search ID, description or district..."
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm"
          >
            <option value="All">All Categories</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>

          <select
            value={risk}
            onChange={(event) => setRisk(event.target.value)}
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm"
          >
            <option value="All">All Risk Levels</option>
            {VALID_RISKS.map((item) => <option key={item}>{item}</option>)}
          </select>

          <select
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
            className="rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm"
          >
            <option value="All">All Districts</option>
            {districts.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </section>


{/* Category-wise District Comparison */}
<section className="rounded-xl border border-white/10 bg-navy-900 p-5">
  <div className="mb-5">
    <h2 className="font-semibold">
      Category-wise District Comparison
    </h2>
    <p className="mt-1 text-xs text-slate-400">
      Scholarship, Welfare and Cyber Fraud records by district
    </p>
  </div>

  <div className="h-96 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={categoryDistrictData}
        margin={{ top: 10, right: 20, left: 0, bottom: 45 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#1e293b"
          vertical={false}
        />
        <XAxis
          dataKey="district"
          stroke="#94a3b8"
          angle={-30}
          textAnchor="end"
          interval={0}
          height={65}
          fontSize={11}
        />
        <YAxis
          stroke="#94a3b8"
          allowDecimals={false}
        />
        <Tooltip
          contentStyle={{
            background: '#0a1128',
            border: '1px solid #1e293b',
            borderRadius: '8px',
          }}
        />
        <Bar dataKey="Scholarship" fill="#3b82f6" radius={[3, 3, 0, 0]} />
        <Bar dataKey="Welfare" fill="#a78bfa" radius={[3, 3, 0, 0]} />
        <Bar dataKey="Cyber" fill="#f59e0b" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>

  <div className="mt-3 flex flex-wrap gap-5 text-xs text-slate-400">
    <span className="text-blue-400">● Scholarship</span>
    <span className="text-purple-400">● Welfare</span>
    <span className="text-amber-400">● Cyber Fraud</span>
  </div>
</section>


      {/* Records table */}

{/* Karnataka District-wise Alert Analytics */}
<section className="rounded-xl border border-white/10 bg-navy-900 p-5">
  <div className="mb-5">
    <h2 className="font-semibold">
      Karnataka District-wise Alert Analytics
    </h2>
    <p className="mt-1 text-xs text-slate-400">
      Distribution of flagged demonstration records across districts
    </p>
  </div>

  {districtChartData.length > 0 ? (
    <div
      className="w-full"
      style={{ height: Math.max(300, districtChartData.length * 48) }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={districtChartData}
          layout="vertical"
          margin={{ top: 5, right: 25, left: 20, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#1e293b"
            horizontal={false}
          />
          <XAxis type="number" allowDecimals={false} stroke="#94a3b8" />
          <YAxis
            type="category"
            dataKey="district"
            width={110}
            stroke="#94a3b8"
            fontSize={12}
          />
          <Tooltip
            contentStyle={{
              background: '#0a1128',
              border: '1px solid #1e293b',
              borderRadius: '8px',
            }}
          />
          <Bar
            dataKey="alerts"
            name="Flagged records"
            fill="#3b82f6"
            radius={[0, 5, 5, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  ) : (
    <p className="py-10 text-center text-sm text-slate-400">
      No district data available.
    </p>
  )}
</section>

      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Dataset Records</h2>
          <span className="text-xs text-slate-400">
            Showing {filteredRecords.length} of {records.length} records
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Loading dataset...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="border-b border-white/10 text-slate-400">
                <tr>
                  {[
                    'Alert ID',
                    'Category',
                    'Description',
                    'Risk',
                    'Status',
                    'District',
                    'Validation',
                  ].map((heading) => (
                    <th key={heading} className="p-3">{heading}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record, index) => (
                  <tr
                    key={`${record.alert_id}-${index}`}
                    className="border-b border-white/5 hover:bg-white/[0.03]"
                  >
                    <td className="p-3">{record.alert_id || '—'}</td>
                    <td className="p-3">{record.category || '—'}</td>
                    <td className="p-3">{record.description || '—'}</td>
                    <td className="p-3">{record.risk_level || '—'}</td>
                    <td className="p-3">{record.status || '—'}</td>
                    <td className="p-3">{record.district || '—'}</td>
                    <td className="p-3">
                      <span
                        className={
                          record.validationStatus === 'Passed'
                            ? 'rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300'
                            : 'rounded-full bg-red-500/10 px-3 py-1 text-xs text-red-300'
                        }
                      >
                        {record.validationStatus}
                      </span>
                      {record.validationIssues.length > 0 && (
                        <p className="mt-2 max-w-48 text-xs text-red-300">
                          {record.validationIssues.join(', ')}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-400">
                      No matching records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PagePlaceholder>
  );
}
