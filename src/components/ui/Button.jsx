export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled,
  ...props
}) {
  const variants = {
    primary: 'border border-cyan-400/40 bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-violet-500/25 text-white hover:border-cyan-300/70 hover:from-cyan-500/30 hover:to-violet-500/35 shadow-[0_0_24px_rgba(34,211,238,0.16)]',
    brand: 'bg-gradient-to-r from-cyan-500 to-violet-500 text-slate-950 font-bold hover:from-cyan-400 hover:to-violet-400 shadow-[0_0_26px_rgba(20,241,217,0.28)]',
    secondary: 'border border-white/12 bg-white/[0.04] text-slate-200 hover:border-cyan-400/35 hover:bg-cyan-500/10 hover:text-white',
    ghost: 'text-slate-400 hover:bg-white/[0.06] hover:text-cyan-300',
    danger: 'border border-red-400/35 bg-red-500/20 text-red-200 hover:bg-red-500/30',
  };
  const sizes = {
    sm: 'h-9 px-3 text-sm',
    md: 'h-11 px-4 text-sm',
    lg: 'h-12 px-5 text-[15px]',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050811] disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
      )}
      {children}
    </button>
  );
}
