import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';

export default function AuthShell({ children, eyebrow, title, description }) {
  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden overflow-hidden bg-ink-950 px-12 py-10 text-white lg:flex lg:flex-col">
          <div className="absolute -left-24 top-20 h-72 w-72 rounded-full border border-white/[0.06]" />
          <div className="absolute -left-10 top-36 h-72 w-72 rounded-full border border-white/[0.06]" />
          <div className="absolute bottom-0 right-0 h-[26rem] w-[26rem] rounded-full bg-brand-600/20 blur-3xl" />

          <div className="relative z-10">
            <Link to="/" aria-label="Digital Shadow home">
              <Logo inverse />
            </Link>
          </div>

          <div className="relative z-10 my-auto max-w-xl py-16">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-slate-300">
              <span className="h-2 w-2 rounded-full bg-mint-500" />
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
                  <CheckCircle2 size={18} className="text-mint-500" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 text-xs text-slate-500">
            <ShieldCheck size={16} />
            Built for careful, private work
          </div>
        </aside>

        <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-16">
          <div className="w-full max-w-[460px]">
            <div className="mb-10 lg:hidden">
              <Link to="/" aria-label="Digital Shadow home">
                <Logo />
              </Link>
            </div>
            <div className="mb-8">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-brand-600">{eyebrow}</p>
              <h1 className="text-[2rem] font-bold tracking-[-0.035em] text-ink-950 sm:text-[2.35rem]">{title}</h1>
              <p className="mt-3 text-[15px] leading-6 text-slate-500">{description}</p>
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
