// Central route table. Add new screens here.
import { useCallback } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import LoadingScreen from './components/LoadingScreen.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import Login from './pages/Login.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import DataManagement from './pages/DataManagement.jsx';
import ScholarshipMonitoring from './pages/ScholarshipMonitoring.jsx';
import WelfareMonitoring from './pages/WelfareMonitoring.jsx';
import CyberFraudMonitoring from './pages/CyberFraudMonitoring.jsx';
import AdminActivity from './pages/AdminActivity.jsx';
import AprioriAnalysis from './pages/AprioriAnalysis.jsx';
import InvestigationCentre from './pages/InvestigationCentre.jsx';
import AuditTrail from './pages/AuditTrail.jsx';
import Reports from './pages/Reports.jsx';

// Shows the splash screen, then replaces it with the login page.
function Splash() {
  const navigate = useNavigate();
  const goToLogin = useCallback(() => navigate('/login', { replace: true }), [navigate]);
  return <LoadingScreen onFinish={goToLogin} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="data-management" element={<DataManagement />} />
          <Route path="scholarship-monitoring" element={<ScholarshipMonitoring />} />
          <Route path="welfare-monitoring" element={<WelfareMonitoring />} />
          <Route path="cyber-fraud-monitoring" element={<CyberFraudMonitoring />} />
          <Route path="admin-activity" element={<AdminActivity />} />
          <Route path="apriori-analysis" element={<AprioriAnalysis />} />
          <Route path="investigation-centre" element={<InvestigationCentre />} />
          <Route path="audit-trail" element={<AuditTrail />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
