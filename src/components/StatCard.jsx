// Reusable summary card. Shows a dash until a real value is supplied.
export default function StatCard({ label, value = '—', icon: Icon, hint = 'No data source connected' }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-900 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-400">{label}</p>
        {Icon && <Icon className="size-5 shrink-0 text-blue-400" />}
      </div>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </div>
  );
}
