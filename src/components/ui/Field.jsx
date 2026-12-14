export default function Field({
  label,
  hint,
  error,
  id,
  leading,
  trailing,
  className = '',
  ...props
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-2 block text-sm font-semibold text-ink-900">
          {label}
        </label>
      )}
      <div className="relative">
        {leading && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            {leading}
          </span>
        )}
        <input
          id={id}
          className={`h-12 w-full rounded-xl border bg-white px-4 text-[15px] text-ink-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 ${leading ? 'pl-11' : ''} ${trailing ? 'pr-11' : ''} ${error ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : 'border-slate-200'}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          {...props}
        />
        {trailing && (
          <span className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
            {trailing}
          </span>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-600">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 text-sm text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
