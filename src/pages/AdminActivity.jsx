// AdminActivity page (placeholder for future development).
import PagePlaceholder from '../components/PagePlaceholder.jsx';

const sections = [
  { title: 'Activity feed', text: 'Recent administrator actions.' },
  { title: 'Unusual behaviour', text: 'Actions outside normal patterns.' },
  { title: 'Access review', text: 'Roles and permissions per account.' },
];

export default function AdminActivity() {
  return (
    <PagePlaceholder
      description="Monitor actions performed by administrator accounts."
      sections={sections}
    />
  );
}
