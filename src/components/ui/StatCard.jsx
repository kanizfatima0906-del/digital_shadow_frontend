import Card from './Card';

export default function StatCard({ label, value, detail, icon: Icon, tone = 'brand' }) {
  const tones = {
    brand: 'bg-brand-100 text-brand-600',
    mint: 'bg-mint-100 text-emerald-700',
    coral: 'bg-coral-100 text-coral-500',
    slate: 'bg-slate-100 text-slate-600',
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-ink-950">{value}</p>
          {detail && <p className="mt-2 text-xs leading-5 text-slate-400">{detail}</p>}
        </div>
        {Icon && (
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>
            <Icon size={20} />
          </span>
        )}
      </div>
    </Card>
  );
}
