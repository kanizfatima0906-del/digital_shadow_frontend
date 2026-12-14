export const RISK_STYLES = {
  low: {
    label: 'Low',
    text: 'text-emerald-700',
    soft: 'bg-emerald-50',
    bar: 'bg-emerald-500',
  },
  moderate: {
    label: 'Moderate',
    text: 'text-amber-700',
    soft: 'bg-amber-50',
    bar: 'bg-amber-500',
  },
  high: {
    label: 'High',
    text: 'text-coral-500',
    soft: 'bg-coral-100',
    bar: 'bg-coral-500',
  },
  critical: {
    label: 'Critical',
    text: 'text-red-700',
    soft: 'bg-red-50',
    bar: 'bg-red-600',
  },
};

export function getRiskStyle(level) {
  return RISK_STYLES[level?.toLowerCase()] || {
    label: 'Not scored',
    text: 'text-slate-500',
    soft: 'bg-slate-100',
    bar: 'bg-slate-300',
  };
}
