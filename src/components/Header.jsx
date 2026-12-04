// Top bar with the current page title and the mobile menu button.
import { Menu } from 'lucide-react';

export default function Header({ title, onMenuClick }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-white/10 bg-navy-950/90 px-4 backdrop-blur sm:px-6">
      <button type="button" aria-label="Open navigation" className="lg:hidden" onClick={onMenuClick}>
        <Menu className="size-6" />
      </button>
      <h1 className="truncate text-lg font-semibold">{title}</h1>
      <span className="ml-auto shrink-0 rounded-full border border-amber-400/40 px-3 py-1 text-xs text-amber-300">
        Dev preview
      </span>
    </header>
  );
}
