export const RISK_STYLES = {
  low: {
    label: 'Low',
    text: 'text-emerald-300',
    soft: 'bg-emerald-500/15 border border-emerald-400/25',
    bar: 'bg-gradient-to-r from-emerald-400 to-cyan-400',
  },
  moderate: {
    label: 'Moderate',
    text: 'text-amber-300',
    soft: 'bg-amber-500/15 border border-amber-400/25',
    bar: 'bg-gradient-to-r from-amber-400 to-orange-400',
  },
  high: {
    label: 'High',
    text: 'text-rose-300',
    soft: 'bg-rose-500/15 border border-rose-400/25',
    bar: 'bg-gradient-to-r from-rose-500 to-violet-500',
  },
  critical: {
    label: 'Critical',
    text: 'text-red-300',
    soft: 'bg-red-500/20 border border-red-400/35',
    bar: 'bg-gradient-to-r from-red-500 to-rose-500',
  },
};

export function getRiskStyle(level) {
  return RISK_STYLES[level?.toLowerCase()] || {
    label: 'Not scored',
    text: 'text-slate-300',
    soft: 'bg-white/[0.06] border border-white/10',
    bar: 'bg-slate-600',
  };
}
