import { ShieldCheck } from 'lucide-react';

export default function Logo({ compact = false, inverse = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${inverse ? 'bg-white/10 text-white' : 'bg-ink-950 text-white'}`}>
        <ShieldCheck size={22} strokeWidth={2.2} />
      </div>
      {!compact && (
        <div>
          <p className={`text-[15px] font-bold tracking-tight ${inverse ? 'text-white' : 'text-ink-950'}`}>
            Digital Shadow
          </p>
          <p className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${inverse ? 'text-slate-400' : 'text-slate-400'}`}>
            Privacy workspace
          </p>
        </div>
      )}
    </div>
  );
}
