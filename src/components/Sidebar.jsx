// Admin navigation. NAV_ITEMS is also used by the layout to title the header.
import { NavLink } from 'react-router-dom';
import {
  Activity, Database, FileSearch, FileText, GraduationCap, HandHeart,
  LayoutDashboard, LogOut, Network, ScrollText, ShieldAlert, X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/data-management', label: 'Data Management', icon: Database },
  { to: '/admin/scholarship-monitoring', label: 'Scholarship Monitoring', icon: GraduationCap },
  { to: '/admin/welfare-monitoring', label: 'Welfare Monitoring', icon: HandHeart },
  { to: '/admin/cyber-fraud-monitoring', label: 'Cyber Fraud Monitoring', icon: ShieldAlert },
  { to: '/admin/admin-activity', label: 'Admin Activity', icon: Activity },
  { to: '/admin/apriori-analysis', label: 'Apriori Analysis', icon: Network },
  { to: '/admin/investigation-centre', label: 'Investigation Centre', icon: FileSearch },
  { to: '/admin/audit-trail', label: 'Audit Trail', icon: ScrollText },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/10 bg-navy-900 transition-all duration-200 lg:visible lg:translate-x-0 ${
          isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <span className="font-bold tracking-widest">E-RAKSHA</span>
          <button type="button" aria-label="Close navigation" className="lg:hidden" onClick={onClose}>
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                  isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/5'
                }`
              }
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

       <button
  type="button"
  onClick={() => {
    sessionStorage.removeItem('eraksha_admin_authenticated');
    window.location.href = '/login';
  }}
  className="flex items-center gap-3 border-t border-white/10 px-6 py-4 text-sm text-slate-300 hover:text-white"
>
  <LogOut className="size-4" />
  Back to login
</button>

      </aside>
    </>
  );
}
