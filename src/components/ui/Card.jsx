export default function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`cyber-card relative rounded-2xl border border-cyan-400/20 bg-[#0a1120]/88 backdrop-blur-xl shadow-[0_16px_44px_rgba(2,6,18,0.72),inset_0_1px_0_rgba(103,232,249,0.10)] transition-all duration-200 hover:border-cyan-400/40 hover:shadow-[0_20px_50px_rgba(2,6,18,0.8),0_0_26px_rgba(34,211,238,0.10)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
