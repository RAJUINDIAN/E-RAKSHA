// ScholarshipMonitoring page (placeholder for future development).
import PagePlaceholder from '../components/PagePlaceholder.jsx';

const sections = [
  { title: 'Duplicate applications', text: 'Find repeated identities or bank accounts.' },
  { title: 'Eligibility checks', text: 'Compare applications with scheme rules.' },
  { title: 'Flagged records', text: 'Review items marked for follow-up.' },
];

export default function ScholarshipMonitoring() {
  return (
    <PagePlaceholder
      description="Review scholarship applications for patterns that may need verification."
      sections={sections}
    />
  );
}
