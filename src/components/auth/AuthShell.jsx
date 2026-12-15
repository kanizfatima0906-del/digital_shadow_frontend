import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';

export default function AuthShell({ children, eyebrow, title, description }) {
  return (
    <div className="cyber-grid min-h-screen bg-[#050811] text-slate-100">
      <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden overflow-hidden border-r border-cyan-400/15 bg-[#070b15] px-12 py-10 text-white lg:flex lg:flex-col">
          <div className="absolute -left-24 top-20 h-72 w-72 rounded-full border border-cyan-400/15" />
          <div className="absolute -left-10 top-36 h-72 w-72 rounded-full border border-violet-400/15" />
          <div className="absolute left-10 top-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-[26rem] w-[26rem] rounded-full bg-violet-600/15 blur-3xl" />

          <div className="relative z-10">
            <Link to="/" aria-label="Digital Shadow home">
              <Logo inverse />
            </Link>
          </div>

          <div className="relative z-10 my-auto max-w-xl py-16">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#14f1d9]" />
              Privacy-first security workspace
            </div>
            <h2 className="max-w-lg text-4xl font-bold leading-[1.12] tracking-[-0.04em] text-white xl:text-[3.25rem]">
              Know what your files reveal before anyone else does.
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-7 text-slate-400">
              Scan documents locally, mask sensitive findings, and turn exposure signals into clear next steps.
            </p>
            <div className="mt-10 grid gap-4 text-sm text-slate-300">
              {['Browser-local file reading', 'Masked findings only', 'Secure, rotating sessions'].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-cyan-400" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 text-xs text-slate-500">
            <ShieldCheck size={16} className="text-cyan-400/70" />
            Built for careful, private work
          </div>
        </aside>

        <main className="relative flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-16">
          <div className="pointer-events-none absolute right-12 top-12 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="relative w-full max-w-[460px] rounded-2xl border border-cyan-400/15 bg-[#0b1220]/85 p-7 backdrop-blur-xl shadow-[0_24px_60px_rgba(2,6,18,0.75)] sm:p-9">
            <div className="mb-8 lg:hidden">
              <Link to="/" aria-label="Digital Shadow home">
                <Logo inverse />
              </Link>
            </div>
            <div className="mb-8">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">{eyebrow}</p>
              <h1 className="text-[2rem] font-bold tracking-[-0.035em] text-white sm:text-[2.25rem]">{title}</h1>
              <p className="mt-3 text-[15px] leading-6 text-slate-400">{description}</p>
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
