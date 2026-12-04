// InvestigationCentre page (placeholder for future development).
import PagePlaceholder from '../components/PagePlaceholder.jsx';

const sections = [
  { title: 'Case queue', text: 'Open cases with priority and owner.' },
  { title: 'Case details', text: 'Evidence, notes and timeline.' },
  { title: 'Outcomes', text: 'Record the decision and closure reason.' },
];

export default function InvestigationCentre() {
  return (
    <PagePlaceholder
      description="Manage cases from first flag to resolution."
      sections={sections}
    />
  );
}
