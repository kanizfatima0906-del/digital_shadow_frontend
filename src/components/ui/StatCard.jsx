import Card from './Card';

export default function StatCard({ label, value, detail, icon: Icon, tone = 'brand' }) {
  const tones = {
    brand: {
      icon: 'border border-cyan-400/35 bg-cyan-500/15 text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.22)]',
      edge: 'from-cyan-400/60 via-blue-400/25 to-transparent',
    },
    mint: {
      icon: 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 shadow-[0_0_18px_rgba(20,241,217,0.22)]',
      edge: 'from-emerald-400/60 via-cyan-400/25 to-transparent',
    },
    coral: {
      icon: 'border border-rose-400/35 bg-rose-500/15 text-rose-300 shadow-[0_0_18px_rgba(251,113,133,0.22)]',
      edge: 'from-rose-400/60 via-violet-400/25 to-transparent',
    },
    slate: {
      icon: 'border border-violet-400/35 bg-violet-500/15 text-violet-300 shadow-[0_0_18px_rgba(139,92,246,0.22)]',
      edge: 'from-violet-400/60 via-cyan-400/25 to-transparent',
    },
  };
  const activeTone = tones[tone] || tones.brand;

  return (
    <Card className="overflow-hidden p-5 sm:p-6">
      <div className={`pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r ${activeTone.edge}`} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-white">{value}</p>
          {detail && <p className="mt-2 text-xs leading-5 text-slate-400">{detail}</p>}
        </div>
        {Icon && (
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${activeTone.icon}`}>
            <Icon size={20} />
          </span>
        )}
      </div>
    </Card>
  );
}
