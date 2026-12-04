// AprioriAnalysis page (placeholder for future development).
import PagePlaceholder from '../components/PagePlaceholder.jsx';

const sections = [
  { title: 'Parameters', text: 'Set minimum support and confidence.' },
  { title: 'Frequent itemsets', text: 'Attribute combinations that occur often.' },
  { title: 'Association rules', text: 'Rules with support, confidence and lift.' },
];

export default function AprioriAnalysis() {
  return (
    <PagePlaceholder
      description="Discover association rules between attributes of flagged records using the Apriori algorithm."
      sections={sections}
    />
  );
}
