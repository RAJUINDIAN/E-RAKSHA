// Shared frame for all admin pages: sidebar, header and routed content.
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Sidebar, { NAV_ITEMS } from '../components/Sidebar.jsx';

export default function AdminLayout() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const title = NAV_ITEMS.find((item) => pathname.startsWith(item.to))?.label ?? 'Admin';

  return (
    <div className="min-h-screen">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-64">
        <Header title={title} onMenuClick={() => setSidebarOpen(true)} />
        <p className="border-b border-amber-400/20 bg-amber-400/10 px-4 py-2 text-xs text-amber-200 sm:px-6">
          Prototype: no authentication, backend or government data connection.
        </p>
        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
