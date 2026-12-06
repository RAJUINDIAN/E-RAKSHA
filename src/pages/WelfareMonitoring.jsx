
import { useMemo, useState } from 'react';
import {
  HandHeart,
  Users,
  AlertTriangle,
  IndianRupee,
  Search,
  Filter,
  MapPin,
  Wallet,
  FileSearch,
} from 'lucide-react';

const DEMO_BENEFICIARIES = [
  {
    id: 'WEL001',
    beneficiary: 'Beneficiary A',
    scheme: 'Gruha Lakshmi',
    district: 'Bengaluru Urban',
    amount: 2000,
    bankRef: 'BANK001',
    issue: 'Repeated bank account',
    risk: 'High',
    status: 'Under Investigation',
  },
  {
    id: 'WEL002',
    beneficiary: 'Beneficiary B',
    scheme: 'Old Age Pension',
    district: 'Mysuru',
    amount: 1200,
    bankRef: 'BANK002',
    issue: 'Unusual payment frequency',
    risk: 'Medium',
    status: 'Pending Review',
  },
  {
    id: 'WEL003',
    beneficiary: 'Beneficiary C',
    scheme: 'Gruha Lakshmi',
    district: 'Bengaluru Urban',
    amount: 2000,
    bankRef: 'BANK001',
    issue: 'Repeated bank account',
    risk: 'High',
    status: 'Under Investigation',
  },
  {
    id: 'WEL004',
    beneficiary: 'Beneficiary D',
    scheme: 'Food Security',
    district: 'Ballari',
    amount: 1500,
    bankRef: 'BANK004',
    issue: 'Incomplete verification',
    risk: 'Low',
    status: 'Pending Review',
  },
  {
    id: 'WEL005',
    beneficiary: 'Beneficiary E',
    scheme: 'Old Age Pension',
    district: 'Mysuru',
    amount: 1200,
    bankRef: 'BANK005',
    issue: 'Unusual payment frequency',
    risk: 'Medium',
    status: 'Valid',
  },
  {
    id: 'WEL006',
    beneficiary: 'Beneficiary F',
    scheme: 'Gruha Lakshmi',
    district: 'Dharwad',
    amount: 2000,
    bankRef: 'BANK006',
    issue: 'Beneficiary details require review',
    risk: 'Low',
    status: 'Valid',
  },
  {
    id: 'WEL007',
    beneficiary: 'Beneficiary G',
    scheme: 'Food Security',
    district: 'Ballari',
    amount: 1500,
    bankRef: 'BANK004',
    issue: 'Repeated bank account',
    risk: 'High',
    status: 'Pending Review',
  },
  {
    id: 'WEL008',
    beneficiary: 'Beneficiary H',
    scheme: 'Old Age Pension',
    district: 'Hassan',
    amount: 1200,
    bankRef: 'BANK008',
    issue: 'Incomplete verification',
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

export default function WelfareMonitoring() {
  const [beneficiaries, setBeneficiaries] = useState(DEMO_BENEFICIARIES);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All Risks');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);

  const filteredBeneficiaries = useMemo(() => {
    return beneficiaries.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        item.id,
        item.beneficiary,
        item.scheme,
        item.district,
        item.bankRef,
        item.issue,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesRisk =
        riskFilter === 'All Risks' || item.risk === riskFilter;

      const matchesStatus =
        statusFilter === 'All Statuses' ||
        item.status === statusFilter;

      return matchesSearch && matchesRisk && matchesStatus;
    });
  }, [beneficiaries, search, riskFilter, statusFilter]);

  const totalBeneficiaries = beneficiaries.length;

  const highRiskCount = beneficiaries.filter(
    (item) => item.risk === 'High'
  ).length;

  const repeatedBankCount = Object.values(
    beneficiaries.reduce((result, item) => {
      result[item.bankRef] = (result[item.bankRef] || 0) + 1;
      return result;
    }, {})
  ).filter((count) => count > 1).length;

  const pendingCount = beneficiaries.filter(
    (item) =>
      item.status === 'Pending Review' ||
      item.status === 'Under Investigation'
  ).length;

  const districtCounts = Object.entries(
    beneficiaries.reduce((result, item) => {
      result[item.district] = (result[item.district] || 0) + 1;
      return result;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const schemeCounts = Object.entries(
    beneficiaries.reduce((result, item) => {
      result[item.scheme] = (result[item.scheme] || 0) + 1;
      return result;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const updateStatus = (id, newStatus) => {
    setBeneficiaries((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );

    setSelectedBeneficiary((current) =>
      current?.id === id ? { ...current, status: newStatus } : current
    );
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <HandHeart className="size-6 text-blue-400" />
            <h2 className="text-xl font-semibold text-white">
              Welfare Monitoring
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Monitor government welfare schemes and identify suspicious beneficiary patterns.
          </p>
        </div>

        <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs text-amber-300">
          Fictional Demo Dataset
        </span>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Beneficiaries"
          value={totalBeneficiaries}
          icon={Users}
          description="Records in demo dataset"
        />
        <SummaryCard
          title="High Risk Records"
          value={highRiskCount}
          icon={AlertTriangle}
          description="Require closer verification"
        />
        <SummaryCard
          title="Repeated Bank Accounts"
          value={repeatedBankCount}
          icon={Wallet}
          description="Accounts appearing more than once"
        />
        <SummaryCard
          title="Pending Cases"
          value={pendingCount}
          icon={FileSearch}
          description="Awaiting review or investigation"
        />
      </div>

      {/* SCHEME AND DISTRICT ANALYSIS */}
      <div className="grid gap-4 lg:grid-cols-2">

        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <div className="flex items-center gap-2">
            <Wallet className="size-5 text-blue-400" />
            <h3 className="font-semibold text-white">
              Scheme-wise Beneficiaries
            </h3>
          </div>

          <div className="mt-5 space-y-4">
            {schemeCounts.map(([scheme, count]) => (
              <div key={scheme}>
                <div className="mb-1 flex justify-between gap-2 text-sm">
                  <span className="text-slate-300">{scheme}</span>
                  <span className="text-slate-400">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{
                      width: `${(count / totalBeneficiaries) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Distribution of fictional beneficiary records across schemes.
          </p>
        </section>

        <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <div className="flex items-center gap-2">
            <MapPin className="size-5 text-purple-400" />
            <h3 className="font-semibold text-white">
              District-wise Beneficiaries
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
                      width: `${(count / totalBeneficiaries) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Beneficiary distribution across demonstration districts.
          </p>
        </section>
      </div>

      {/* FILTERS */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="size-5 text-blue-400" />
          <h3 className="font-semibold text-white">
            Search and Filter Beneficiaries
          </h3>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ID, beneficiary, bank account..."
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

      {/* BENEFICIARY TABLE */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-navy-900">
        <div className="border-b border-white/10 p-5">
          <h3 className="font-semibold text-white">
            Welfare Beneficiary Records
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Showing {filteredBeneficiaries.length} of {totalBeneficiaries} records
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">Beneficiary ID</th>
                <th className="px-5 py-4">Beneficiary</th>
                <th className="px-5 py-4">Scheme</th>
                <th className="px-5 py-4">District</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Risk</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredBeneficiaries.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-4 font-medium text-blue-300">
                    {item.id}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {item.beneficiary}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {item.scheme}
                  </td>
                  <td className="px-5 py-4 text-slate-400">
                    {item.district}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-4">
                    <span className={
                      item.risk === 'High'
                        ? 'text-red-400'
                        : item.risk === 'Medium'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }>
                      {item.risk}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedBeneficiary(item)}
                      className="rounded-lg border border-blue-400/30 px-3 py-1.5 text-xs text-blue-300 hover:bg-blue-500/10"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}

              {filteredBeneficiaries.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-5 py-10 text-center text-slate-500">
                    No matching beneficiary records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* BENEFICIARY DETAILS */}
      {selectedBeneficiary && (
        <section className="rounded-xl border border-blue-400/20 bg-navy-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">
                Beneficiary Details – {selectedBeneficiary.id}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Review the flagged beneficiary record and update its status.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedBeneficiary(null)}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Beneficiary</p>
              <p className="mt-1 text-sm text-white">{selectedBeneficiary.beneficiary}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Welfare Scheme</p>
              <p className="mt-1 text-sm text-white">{selectedBeneficiary.scheme}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">District</p>
              <p className="mt-1 text-sm text-white">{selectedBeneficiary.district}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Benefit Amount</p>
              <p className="mt-1 text-sm text-white">
                ₹{selectedBeneficiary.amount.toLocaleString('en-IN')}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Demo Bank Reference</p>
              <p className="mt-1 text-sm text-white">{selectedBeneficiary.bankRef}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Detected Pattern</p>
              <p className="mt-1 text-sm text-amber-300">{selectedBeneficiary.issue}</p>
            </div>
          </div>

          <div className="mt-5 max-w-sm">
            <label className="mb-2 block text-xs text-slate-400">
              Update Beneficiary Status
            </label>
            <select
              value={selectedBeneficiary.status}
              onChange={(event) =>
                updateStatus(selectedBeneficiary.id, event.target.value)
              }
              className="w-full rounded-lg border border-white/10 bg-navy-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            >
              {STATUS_OPTIONS.slice(1).map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Demo only: changes remain in browser memory and reset on refresh.
            Repeated bank references are indicators for verification, not proof of fraud.
          </p>
        </section>
      )}

      
    </div>
  );
}
