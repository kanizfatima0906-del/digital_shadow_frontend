export default function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.02),0_12px_32px_rgba(16,24,40,0.035)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
