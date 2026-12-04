// DataManagement page (placeholder for future development).
import PagePlaceholder from '../components/PagePlaceholder.jsx';

const sections = [
  { title: 'Dataset upload', text: 'Add CSV or spreadsheet files.' },
  { title: 'Validation', text: 'Check for missing, invalid or duplicate records.' },
  { title: 'Dataset list', text: 'Browse imported datasets and their status.' },
];

export default function DataManagement() {
  return (
    <PagePlaceholder
      description="Import, validate and organise the datasets used for analysis."
      sections={sections}
    />
  );
}
