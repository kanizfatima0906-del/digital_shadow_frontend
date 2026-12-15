import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export default function StatusMessage({ message, type = 'info', className = '' }) {
  if (!message) return null;
  const styles = {
    error: 'border-red-400/35 bg-red-500/15 text-red-200',
    success: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
    info: 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200',
  };
  const Icon = type === 'error' ? AlertCircle : type === 'success' ? CheckCircle2 : Info;

  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${styles[type]} ${className}`}>
      <Icon size={18} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
