import Logo from './Logo';

export default function LoadingScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f6f7fb]">
      <div className="flex flex-col items-center gap-5">
        <Logo />
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
      </div>
    </div>
  );
}
