
import { useState } from 'react';
import {
  Network,
  Database,
  BarChart3,
  TrendingUp,
  Search,
  Play,
  Layers,
  GitBranch,
  AlertTriangle,
  Upload,
  FileSpreadsheet,
} from 'lucide-react';

const API_URL = 'https://e-raksha-czrt.onrender.com/api/apriori';

function MetricCard({ title, value, description, icon: Icon }) {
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

export default function AprioriAnalysis() {
  const [minSupport, setMinSupport] = useState(20);
  const [minConfidence, setMinConfidence] = useState(50);
  const [search, setSearch] = useState('');
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const frequentItemsets = analysis?.frequent_itemsets || [];
  const associationRules = analysis?.rules || [];
  const totalRecords = analysis?.total_records || 0;

  const highLiftRules = associationRules.filter(
    (rule) => rule.lift > 1
  ).length;

  const filteredItemsets = frequentItemsets.filter((item) =>
    item.items.join(' ').toLowerCase().includes(search.toLowerCase())
  );

  const filteredRules = associationRules.filter((rule) =>
    [...rule.antecedents, ...rule.consequents]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    setFile(selectedFile || null);
    setError('');
    setMessage('');
    setAnalysis(null);
  };

  const handleRunAnalysis = async () => {
    if (!file) {
      setError('Please select an application records CSV file first.');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');
    setAnalysis(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(
        `${API_URL}/upload-csv/?min_support=${minSupport / 100}&min_confidence=${minConfidence / 100}`,
        {
          method: 'POST',
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || 'Apriori analysis failed.');
      }

      setAnalysis(result);
      setMessage(result.message || 'Analysis completed successfully.');
    } catch (err) {
      setError(
        err.message || 'Unable to connect to the backend. Check whether FastAPI is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Network className="size-6 text-blue-400" />
            <h2 className="text-xl font-semibold text-white">
              Apriori Analysis
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-400">
            Discover frequent patterns and association rules in e-governance records.
          </p>
        </div>
      </div>

      {/* CSV UPLOAD */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="size-5 text-blue-400" />
          <h3 className="font-semibold text-white">
            Application Records Upload
          </h3>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          Upload the same application-record CSV used in Cyber Fraud Monitoring.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-navy-950 px-4 py-2.5 text-sm text-slate-200 hover:border-blue-500">
            <Upload className="size-4 text-blue-400" />
            Choose CSV File
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <span className="text-sm text-slate-400">
            {file ? file.name : 'No file selected'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleRunAnalysis}
          disabled={loading}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Analyzing...
            </>
          ) : (
            <>
              <Play className="size-4" />
              Run Apriori Analysis
            </>
          )}
        </button>

        {message && (
          <p className="mt-4 text-sm text-emerald-400">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-4 text-sm text-red-400">
            {error}
          </p>
        )}
      </section>

      {/* METRICS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Transactions"
          value={totalRecords}
          description="Application records analyzed"
          icon={Database}
        />

        <MetricCard
          title="Frequent Itemsets"
          value={frequentItemsets.length}
          description="Patterns meeting minimum support"
          icon={Layers}
        />

        <MetricCard
          title="Association Rules"
          value={associationRules.length}
          description="Rules meeting minimum confidence"
          icon={GitBranch}
        />

        <MetricCard
          title="Positive Lift Rules"
          value={highLiftRules}
          description="Rules with lift greater than 1"
          icon={TrendingUp}
        />
      </div>

      {/* ALGORITHM PARAMETERS */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="flex items-center gap-2">
          <BarChart3 className="size-5 text-blue-400" />
          <h3 className="font-semibold text-white">
            Apriori Algorithm Parameters
          </h3>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          Adjust the thresholds before running the analysis.
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <label className="text-sm text-slate-300">
                Minimum Support
              </label>
              <span className="font-semibold text-blue-300">
                {minSupport}%
              </span>
            </div>

            <input
              type="range"
              min="5"
              max="80"
              step="5"
              value={minSupport}
              onChange={(event) => setMinSupport(Number(event.target.value))}
              className="w-full accent-blue-500"
            />

            <p className="mt-2 text-xs text-slate-500">
              Minimum percentage of transactions containing an itemset.
            </p>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <label className="text-sm text-slate-300">
                Minimum Confidence
              </label>
              <span className="font-semibold text-purple-300">
                {minConfidence}%
              </span>
            </div>

            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={minConfidence}
              onChange={(event) => setMinConfidence(Number(event.target.value))}
              className="w-full accent-purple-500"
            />

            <p className="mt-2 text-xs text-slate-500">
              Minimum confidence required for an association rule.
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Select your CSV file and click Run Apriori Analysis to apply these parameters.
        </p>
      </section>

      {/* FORMULA EXPLANATION */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <h3 className="font-semibold text-blue-300">Support</h3>
          <p className="mt-2 text-sm text-slate-300">
            How frequently an itemset appears in all transactions.
          </p>
          <p className="mt-3 text-xs text-slate-500">
            Itemset transactions ÷ Total transactions × 100
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <h3 className="font-semibold text-purple-300">Confidence</h3>
          <p className="mt-2 text-sm text-slate-300">
            How often the consequent appears when the antecedent appears.
          </p>
          <p className="mt-3 text-xs text-slate-500">
            Support(A ∪ B) ÷ Support(A) × 100
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-navy-900 p-5">
          <h3 className="font-semibold text-amber-300">Lift</h3>
          <p className="mt-2 text-sm text-slate-300">
            Measures the strength of an association compared with independent occurrence.
          </p>
          <p className="mt-3 text-xs text-slate-500">
            Confidence(A → B) ÷ Support(B)
          </p>
        </div>
      </section>

      {/* SEARCH */}
      <section className="rounded-xl border border-white/10 bg-navy-900 p-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search itemsets or association rules..."
            className="w-full rounded-lg border border-white/10 bg-navy-950 py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-blue-500"
          />
        </div>
      </section>

      {/* FREQUENT ITEMSETS */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-navy-900">
        <div className="border-b border-white/10 p-5">
          <h3 className="font-semibold text-white">
            Frequent Itemsets
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Patterns that meet the selected minimum support threshold.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">Itemset</th>
                <th className="px-5 py-4">Item Count</th>
                <th className="px-5 py-4">Frequency</th>
                <th className="px-5 py-4">Support</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredItemsets.map((item, index) => {
                const frequency = Math.round(item.support * totalRecords);

                return (
                  <tr key={index}>
                    <td className="px-5 py-4 text-slate-200">
                      {item.items.join(' + ')}
                    </td>
                    <td className="px-5 py-4 text-slate-400">
                      {item.items.length}
                    </td>
                    <td className="px-5 py-4 text-slate-300">
                      {frequency} / {totalRecords}
                    </td>
                    <td className="px-5 py-4 text-blue-300">
                      {(item.support * 100).toFixed(2)}%
                    </td>
                  </tr>
                );
              })}

              {filteredItemsets.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-5 py-8 text-center text-slate-500">
                    {analysis
                      ? 'No frequent itemsets found for these thresholds.'
                      : 'Upload a CSV and run the analysis to view frequent itemsets.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ASSOCIATION RULES */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-navy-900">
        <div className="border-b border-white/10 p-5">
          <h3 className="font-semibold text-white">
            Association Rules
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Rules generated from frequent itemsets.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">If (Antecedent)</th>
                <th className="px-5 py-4">Then (Consequent)</th>
                <th className="px-5 py-4">Support</th>
                <th className="px-5 py-4">Confidence</th>
                <th className="px-5 py-4">Lift</th>
                <th className="px-5 py-4">Interpretation</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredRules.map((rule, index) => (
                <tr key={index}>
                  <td className="px-5 py-4 text-slate-300">
                    {rule.antecedents.join(' + ')}
                  </td>

                  <td className="px-5 py-4 text-blue-300">
                    {rule.consequents.join(' + ')}
                  </td>

                  <td className="px-5 py-4 text-slate-300">
                    {(rule.support * 100).toFixed(2)}%
                  </td>

                  <td className="px-5 py-4 text-purple-300">
                    {(rule.confidence * 100).toFixed(2)}%
                  </td>

                  <td className="px-5 py-4 text-amber-300">
                    {rule.lift.toFixed(2)}
                  </td>

                  <td className="px-5 py-4">
                    <span className={
                      rule.lift > 1
                        ? 'text-emerald-400'
                        : rule.lift < 1
                          ? 'text-slate-400'
                          : 'text-amber-400'
                    }>
                      {rule.lift > 1
                        ? 'Positive association'
                        : rule.lift < 1
                          ? 'Negative association'
                          : 'Independent'}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredRules.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-8 text-center text-slate-500">
                    {analysis
                      ? 'No association rules found for these thresholds.'
                      : 'Upload a CSV and run the analysis to view association rules.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* INTERPRETATION */}
      <section className="rounded-xl border border-amber-400/20 bg-navy-900 p-5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="size-5 text-amber-400" />
          <h3 className="font-semibold text-white">
            Analysis Interpretation
          </h3>
        </div>

        <p className="mt-3 text-sm text-slate-300">
          {!analysis
            ? 'Upload application records to discover frequent patterns and association rules.'
            : associationRules.length > 0
              ? `The analysis generated ${associationRules.length} association rules. ${highLiftRules} rules have lift greater than 1, indicating positive associations in this dataset. These patterns can help administrators identify records for further investigation.`
              : 'No association rules meet the selected thresholds. Try reducing minimum support or confidence.'}
        </p>

        {analysis && (
          <p className="mt-2 text-xs text-slate-500">
            These patterns are indicators for review and do not independently establish fraud.
          </p>
        )}
      </section>
    </div>
  );
}
