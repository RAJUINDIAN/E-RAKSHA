
import { useMemo, useState } from 'react';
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
} from 'lucide-react';

// Fictional transactions for demonstration.
const DEMO_TRANSACTIONS = [
  ['Duplicate Application', 'Repeated Bank Account', 'Scholarship', 'High Risk'],
  ['Duplicate Application', 'Repeated Bank Account', 'Welfare', 'High Risk'],
  ['Duplicate Application', 'Scholarship', 'Missing Documents'],
  ['Repeated Bank Account', 'Welfare', 'High Risk'],
  ['Duplicate Application', 'Repeated Bank Account', 'Scholarship', 'High Risk'],
  ['Unusual Login', 'Admin Access', 'Cyber Fraud', 'High Risk'],
  ['Unusual Login', 'Admin Access', 'Record Modification', 'High Risk'],
  ['Unusual Login', 'Cyber Fraud', 'High Risk'],
  ['Admin Access', 'Record Modification', 'Cyber Fraud'],
  ['Duplicate Application', 'Scholarship', 'Missing Documents'],
  ['Repeated Bank Account', 'Welfare', 'High Risk'],
  ['Unusual Login', 'Admin Access', 'Cyber Fraud', 'High Risk'],
  ['Duplicate Application', 'Repeated Bank Account', 'Welfare'],
  ['Scholarship', 'Missing Documents', 'Medium Risk'],
  ['Admin Access', 'Record Modification', 'High Risk'],
];

const DEFAULT_SUPPORT = 20;
const DEFAULT_CONFIDENCE = 50;

function getCombinations(items, size) {
  const results = [];

  function generate(start, current) {
    if (current.length === size) {
      results.push([...current]);
      return;
    }

    for (let i = start; i < items.length; i++) {
      current.push(items[i]);
      generate(i + 1, current);
      current.pop();
    }
  }

  generate(0, []);
  return results;
}

function getKey(items) {
  return [...items].sort().join('|||');
}

function getSubsets(items) {
  const subsets = [];

  for (let size = 1; size < items.length; size++) {
    subsets.push(...getCombinations(items, size));
  }

  return subsets;
}

function runApriori(transactions, minSupport, minConfidence) {
  const totalTransactions = transactions.length;
  const supportCounts = new Map();

  // Count support for individual items.
  transactions.forEach((transaction) => {
    [...new Set(transaction)].forEach((item) => {
      const key = getKey([item]);
      supportCounts.set(key, (supportCounts.get(key) || 0) + 1);
    });
  });

  let currentFrequent = [...supportCounts.entries()]
    .filter(([, count]) => (count / totalTransactions) * 100 >= minSupport)
    .map(([key]) => key.split('|||'));

  const frequentItemsets = [];

  // Generate larger itemsets level by level.
  for (let size = 1; currentFrequent.length > 0; size++) {
    const currentLevel = currentFrequent.map((items) => {
      const count = supportCounts.get(getKey(items)) || 0;

      return {
        items,
        count,
        support: (count / totalTransactions) * 100,
      };
    });

    frequentItemsets.push(...currentLevel);

    const candidates = new Map();

    for (let i = 0; i < currentFrequent.length; i++) {
      for (let j = i + 1; j < currentFrequent.length; j++) {
        const combined = [...new Set([
          ...currentFrequent[i],
          ...currentFrequent[j],
        ])].sort();

        if (combined.length !== size + 1) continue;

        const key = getKey(combined);
        if (!candidates.has(key)) candidates.set(key, combined);
      }
    }

    const nextFrequent = [];

    candidates.forEach((items, key) => {
      const count = transactions.filter((transaction) =>
        items.every((item) => transaction.includes(item))
      ).length;

      supportCounts.set(key, count);

      if ((count / totalTransactions) * 100 >= minSupport) {
        nextFrequent.push(items);
      }
    });

    currentFrequent = nextFrequent;
  }

  // Generate association rules from frequent itemsets.
  const rules = [];

  frequentItemsets
    .filter((itemset) => itemset.items.length >= 2)
    .forEach((itemset) => {
      const subsets = getSubsets(itemset.items);

      subsets.forEach((antecedent) => {
        const consequent = itemset.items.filter(
          (item) => !antecedent.includes(item)
        );

        const antecedentCount =
          supportCounts.get(getKey(antecedent)) || 0;

        const consequentCount =
          supportCounts.get(getKey(consequent)) || 0;

        if (!antecedentCount || !consequentCount) return;

        const confidence =
          (itemset.count / antecedentCount) * 100;

        const consequentSupport =
          consequentCount / totalTransactions;

        const lift =
          (confidence / 100) / consequentSupport;

        if (confidence >= minConfidence) {
          rules.push({
            antecedent,
            consequent,
            support: itemset.support,
            confidence,
            lift,
          });
        }
      });
    });

  return {
    frequentItemsets: frequentItemsets.sort(
      (a, b) => b.items.length - a.items.length ||
        b.support - a.support
    ),
    rules: rules.sort((a, b) => b.lift - a.lift),
  };
}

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
  const [minSupport, setMinSupport] = useState(DEFAULT_SUPPORT);
  const [minConfidence, setMinConfidence] = useState(DEFAULT_CONFIDENCE);
  const [hasRun, setHasRun] = useState(true);
  const [search, setSearch] = useState('');

  const analysis = useMemo(
    () => runApriori(
      DEMO_TRANSACTIONS,
      minSupport,
      minConfidence
    ),
    [minSupport, minConfidence]
  );

  const filteredItemsets = analysis.frequentItemsets.filter((item) =>
    item.items.join(' ').toLowerCase().includes(search.toLowerCase())
  );

  const filteredRules = analysis.rules.filter((rule) =>
    [...rule.antecedent, ...rule.consequent]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const highLiftRules = analysis.rules.filter(
    (rule) => rule.lift > 1
  ).length;

  const handleRunAnalysis = () => {
    setHasRun(false);

    // Trigger a fresh visible analysis after parameter selection.
    requestAnimationFrame(() => setHasRun(true));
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
            Discover frequent itemsets and association rules in suspicious e-governance records.
          </p>
        </div>

        <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs text-amber-300">
          Demo Transaction Dataset
        </span>
      </div>

      {/* METRICS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Transactions"
          value={DEMO_TRANSACTIONS.length}
          description="Demo records analysed"
          icon={Database}
        />
        <MetricCard
          title="Frequent Itemsets"
          value={analysis.frequentItemsets.length}
          description="Patterns meeting minimum support"
          icon={Layers}
        />
        <MetricCard
          title="Association Rules"
          value={analysis.rules.length}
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
          Adjust the thresholds to control which patterns and rules are displayed.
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
              onChange={(event) => {
                setMinSupport(Number(event.target.value));
                setHasRun(false);
              }}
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
              onChange={(event) => {
                setMinConfidence(Number(event.target.value));
                setHasRun(false);
              }}
              className="w-full accent-purple-500"
            />

            <p className="mt-2 text-xs text-slate-500">
              Minimum reliability percentage required for an association rule.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRunAnalysis}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
        >
          <Play className="size-4" />
          Run Apriori Analysis
        </button>

        {!hasRun && (
          <p className="mt-3 text-xs text-amber-300">
            Parameters changed. Run the analysis to confirm your selection.
          </p>
        )}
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
            Combinations of items that meet the minimum support threshold.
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
              {filteredItemsets.map((item, index) => (
                <tr key={`${getItemKey(item.items)}-${index}`}>
                  <td className="px-5 py-4 text-slate-200">
                    {item.items.join(' + ')}
                  </td>
                  <td className="px-5 py-4 text-slate-400">
                    {item.items.length}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {item.count} / {DEMO_TRANSACTIONS.length}
                  </td>
                  <td className="px-5 py-4 text-blue-300">
                    {item.support.toFixed(2)}%
                  </td>
                </tr>
              ))}

              {filteredItemsets.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-5 py-8 text-center text-slate-500">
                    No frequent itemsets found.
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
                    {rule.antecedent.join(' + ')}
                  </td>
                  <td className="px-5 py-4 text-blue-300">
                    {rule.consequent.join(' + ')}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {rule.support.toFixed(2)}%
                  </td>
                  <td className="px-5 py-4 text-purple-300">
                    {rule.confidence.toFixed(2)}%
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
                    No association rules found for these thresholds.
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
          {analysis.rules.length > 0
            ? `The analysis generated ${analysis.rules.length} association rules. ${highLiftRules} rules have lift greater than 1, indicating positive associations in this demonstration dataset.`
            : 'No association rules meet the selected thresholds. Try reducing minimum support or confidence.'}
        </p>

      </section>

      
    </div>
  );
}

function getItemKey(items) {
  return [...items].sort().join('-');
}
