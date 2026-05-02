export default function StatCard({ label, value, icon, color = 'accent' }) {
  const colorMap = {
    accent: 'from-accent/20 to-accent/5 border-accent/20 text-accent-light',
    warning: 'from-warning/20 to-warning/5 border-warning/20 text-warning',
    success: 'from-success/20 to-success/5 border-success/20 text-success',
    danger: 'from-danger/20 to-danger/5 border-danger/20 text-danger',
    slate: 'from-slate-700/40 to-slate-800/40 border-slate-700 text-slate-300',
  };

  return (
    <div className={`card bg-gradient-to-br ${colorMap[color]} flex items-center gap-4`}>
      <div className="text-3xl">{icon}</div>
      <div>
        <p className="text-2xl font-bold text-slate-100">{value}</p>
        <p className="text-sm text-slate-400 mt-0.5">{label}</p>
      </div>
    </div>
  );
}
