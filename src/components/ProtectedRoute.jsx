// Route guard for /admin pages.
//
// There is NO authentication yet. To let you build the screens, the pages are
// reachable only on the Vite development server. Production builds always
// redirect to /login. Replace this with a real, server-verified session check
// once a backend exists. A client-side guard alone is never real security.
import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute() {
  if (!import.meta.env.DEV) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
