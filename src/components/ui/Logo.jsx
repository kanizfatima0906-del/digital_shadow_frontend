import { ShieldCheck } from 'lucide-react';

export default function Logo({ compact = false, inverse = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${inverse ? 'border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.2)]' : 'border-cyan-400/35 bg-[#0b1220] text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.16)]'}`}>
        <ShieldCheck size={22} strokeWidth={2.2} />
      </div>
      {!compact && (
        <div>
          <p className="text-[15px] font-bold tracking-tight text-white">
            Digital Shadow
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-400/80">
            Privacy workspace
          </p>
        </div>
      )}
    </div>
  );
}
