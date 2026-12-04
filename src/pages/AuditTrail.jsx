// AuditTrail page (placeholder for future development).
import PagePlaceholder from '../components/PagePlaceholder.jsx';

const sections = [
  { title: 'Event log', text: 'Who did what, and when.' },
  { title: 'Filters', text: 'Search by user, action or date.' },
  { title: 'Export', text: 'Download records for review.' },
];

export default function AuditTrail() {
  return (
    <PagePlaceholder
      description="A chronological record of system events. Real audit logs must be stored and protected by the backend."
      sections={sections}
    />
  );
}
