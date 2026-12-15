import Logo from './Logo';

export default function LoadingScreen() {
  return (
    <div className="cyber-grid grid min-h-screen place-items-center bg-[#050811]">
      <div className="flex flex-col items-center gap-5">
        <Logo inverse />
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-cyan-500/25 border-t-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.35)]" />
      </div>
    </div>
  );
}
