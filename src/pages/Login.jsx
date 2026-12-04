// Placeholder admin login. It does not verify, store or send any credentials.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, User } from 'lucide-react';

const inputClass =
  'w-full rounded-lg border border-white/10 bg-navy-950 py-2.5 pr-3 pl-10 text-sm outline-none focus:border-blue-500';

export default function Login() {
  const [notice, setNotice] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    event.currentTarget.reset();
    setNotice('Sign-in is not available yet. Authentication needs a backend.');
  };

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-navy-900 p-6 sm:p-8">
        <img
          src="/images/e-raksha-logo.webp"
          alt=""
          className="mx-auto mb-4 size-20 object-contain"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
        <h1 className="text-center text-2xl font-bold tracking-widest">E-RAKSHA</h1>
        <p className="mt-1 text-center text-sm text-slate-400">
          Intelligent E-Governance Fraud Detection System
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm text-slate-300">Admin ID</span>
            <span className="relative block">
              <User className="absolute top-3 left-3 size-4 text-slate-500" />
              <input name="adminId" type="text" autoComplete="off" required className={inputClass} />
            </span>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm text-slate-300">Password</span>
            <span className="relative block">
              <Lock className="absolute top-3 left-3 size-4 text-slate-500" />
              <input name="password" type="password" autoComplete="off" required className={inputClass} />
            </span>
          </label>
          <button type="submit" className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium hover:bg-blue-500">
            Sign in
          </button>
        </form>

        <p role="status" className="mt-3 min-h-5 text-center text-sm text-amber-300">{notice}</p>

        {/* Shown only on the development server; removed from production use. */}
        {import.meta.env.DEV && (
          <Link to="/admin/dashboard" className="mt-2 block text-center text-sm text-blue-400 hover:underline">
            Preview admin pages (development only, no sign-in)
          </Link>
        )}
        <p className="mt-6 text-center text-xs text-slate-500">
          Prototype. Not connected to any government service.
        </p>
      </div>
    </main>
  );
}
