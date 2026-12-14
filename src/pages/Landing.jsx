import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FileLock2,
  Fingerprint,
  Menu,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Logo from '../components/ui/Logo';

const navItems = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Security', href: '#security' },
];

const steps = [
  {
    number: '01',
    title: 'Choose a local file',
    description: 'Select a .txt, .csv, or .md file directly from your device.',
    icon: FileLock2,
  },
  {
    number: '02',
    title: 'Detect likely patterns',
    description: 'Your browser checks for personal data, credentials, and secret-like values.',
    icon: SearchCheck,
  },
  {
    number: '03',
    title: 'Review masked findings',
    description: 'See potential exposures without sending original content or raw matches.',
    icon: Fingerprint,
  },
  {
    number: '04',
    title: 'Act with clarity',
    description: 'Use a risk score and practical recommendations to decide your next step.',
    icon: Sparkles,
  },
];

function LandingHeader() {
  const { token } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <Link to="/" aria-label="Digital Shadow home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="text-sm font-medium text-slate-600 transition hover:text-ink-950">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {token ? (
            <Link to="/dashboard">
              <Button variant="primary" size="sm">Open workspace <ArrowRight size={15} /></Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="px-3 text-sm font-semibold text-ink-950 hover:text-brand-600">
                Sign in
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">Create account</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-ink-950 md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div className="mx-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl md:hidden">
          <nav className="grid gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-ink-950"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
            {token ? (
              <Link to="/dashboard" className="col-span-2">
                <Button variant="primary" className="w-full">Open workspace</Button>
              </Link>
            ) : (
              <>
                <Link to="/login"><Button variant="secondary" className="w-full">Sign in</Button></Link>
                <Link to="/register"><Button variant="primary" className="w-full">Create account</Button></Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function ProductPreview() {
  return (
    <div className="relative mx-auto max-w-[580px] lg:mx-0">
      <div className="absolute -inset-8 rounded-[3rem] bg-brand-100/70 blur-3xl" />
      <div className="landing-float relative rounded-[1.75rem] border border-white/80 bg-white/90 p-3 shadow-[0_30px_80px_rgba(16,24,40,0.16)] backdrop-blur-xl">
        <div className="overflow-hidden rounded-[1.35rem] border border-slate-200 bg-[#f8f9fc]">
          <div className="flex h-11 items-center gap-2 border-b border-slate-200 bg-white px-4">
            <span className="h-2.5 w-2.5 rounded-full bg-coral-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-mint-500" />
            <span className="ml-3 h-2 w-24 rounded-full bg-slate-100" />
          </div>

          <div className="grid grid-cols-[72px_1fr]">
            <div className="border-r border-slate-200 bg-ink-950 p-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500 text-white">
                <ShieldCheck size={16} />
              </div>
              <div className="mt-7 space-y-3">
                {[0, 1, 2, 3].map((item) => (
                  <div key={item} className={`h-7 rounded-lg ${item === 0 ? 'bg-white/10' : 'bg-white/[0.04]'}`} />
                ))}
              </div>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-600">Workspace overview</p>
                  <p className="mt-1 text-sm font-bold text-ink-950">Good morning, Alex</p>
                </div>
                <div className="h-7 w-7 rounded-lg bg-brand-100" />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  ['12', 'Scans'],
                  ['42', 'Risk'],
                  ['3', 'Actions'],
                ].map(([value, label], index) => (
                  <div key={label} className="rounded-xl border border-slate-200 bg-white p-3">
                    <p className={`text-lg font-bold ${index === 1 ? 'text-coral-500' : 'text-ink-950'}`}>{value}</p>
                    <p className="mt-1 text-[9px] font-medium text-slate-400">{label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-medium text-slate-400">Latest risk score</p>
                    <p className="mt-1 text-2xl font-bold text-ink-950">42</p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-700">Moderate</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[42%] rounded-full bg-amber-400" />
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-brand-100 text-brand-600">
                  <FileLock2 size={15} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="h-2 w-24 rounded bg-slate-200" />
                  <div className="mt-2 h-1.5 w-16 rounded bg-slate-100" />
                </div>
                <div className="h-5 w-12 rounded-full bg-mint-100" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="landing-float-delayed absolute -bottom-7 -left-2 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl sm:-left-8">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-mint-100 text-emerald-700">
          <CheckCircle2 size={18} />
        </span>
        <div>
          <p className="text-xs font-bold text-ink-950">Content stays local</p>
          <p className="mt-0.5 text-[10px] text-slate-400">Only masked metadata is sent</p>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#f8f9fc] text-ink-950">
      <LandingHeader />

      <main>
        <section className="relative isolate px-5 pb-24 pt-36 sm:px-8 sm:pb-28 sm:pt-40 lg:pb-32">
          <div className="absolute left-[-12rem] top-12 h-[32rem] w-[32rem] rounded-full bg-brand-100/60 blur-3xl" />
          <div className="absolute right-[-10rem] top-32 h-[28rem] w-[28rem] rounded-full bg-mint-100/50 blur-3xl" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

          <div className="relative mx-auto grid max-w-[1240px] items-center gap-16 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="landing-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-mint-500 shadow-[0_0_0_4px_rgba(33,184,138,0.12)]" />
                Local-first exposure scanning
              </div>
              <h1 className="mt-7 max-w-[700px] text-balance text-[3.25rem] font-bold leading-[1.02] tracking-[-0.055em] text-ink-950 sm:text-[4.25rem] lg:text-[4.65rem]">
                See what your files reveal.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-500">
                Digital Shadow scans selected files in your browser, masks sensitive matches, and turns likely exposures into clear next steps.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to="/register">
                  <Button variant="brand" size="lg" className="w-full sm:w-auto">
                    Start a private scan <ArrowRight size={17} />
                  </Button>
                </Link>
                <a href="#how-it-works">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    See how it works
                  </Button>
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-500">
                {['No raw file upload', 'Masked findings', 'Secure sessions'].map((item) => (
                  <span key={item} className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-mint-500" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="landing-fade-up-delayed">
              <ProductPreview />
            </div>
          </div>
        </section>

        <section id="privacy" className="border-y border-slate-200/80 bg-white px-5 py-6 sm:px-8">
          <div className="mx-auto grid max-w-[1240px] gap-4 sm:grid-cols-3">
            {[
              ['Local processing', 'The browser reads selected file content.'],
              ['Masked metadata', 'Only sanitized finding details are stored.'],
              ['Clear boundaries', 'Potential matches are never called confirmed leaks.'],
            ].map(([title, description], index) => (
              <div key={title} className="flex items-start gap-3 px-2 py-2">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-100 text-brand-600">
                  {index === 0 ? <FileLock2 size={16} /> : index === 1 ? <Fingerprint size={16} /> : <ShieldCheck size={16} />}
                </span>
                <div>
                  <p className="text-sm font-bold text-ink-950">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="px-5 py-24 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-[1240px]">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">How it works</p>
              <h2 className="mt-4 text-balance text-3xl font-bold tracking-[-0.04em] text-ink-950 sm:text-[2.65rem]">
                A careful privacy check in four simple steps.
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-7 text-slate-500">
                Designed to keep the review focused, understandable, and private from the first file selection.
              </p>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {steps.map(({ number, title, description, icon: Icon }) => (
                <article key={number} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-100 hover:shadow-[0_18px_45px_rgba(16,24,40,0.08)]">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                      <Icon size={20} />
                    </span>
                    <span className="text-xs font-bold tracking-[0.16em] text-slate-300">{number}</span>
                  </div>
                  <h3 className="mt-6 text-lg font-bold tracking-tight text-ink-950">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="security" className="px-5 pb-24 sm:px-8 sm:pb-28">
          <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[2rem] bg-ink-950 px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-16">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/[0.06]" />
            <div className="absolute -right-10 -top-10 h-72 w-72 rounded-full border border-white/[0.06]" />
            <div className="relative grid gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-mint-500">Security by design</p>
                <h2 className="mt-4 max-w-xl text-balance text-3xl font-bold tracking-[-0.04em] sm:text-[2.65rem]">
                  Useful context without unnecessary exposure.
                </h2>
                <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400">
                  Digital Shadow combines browser-local processing with authenticated API access, bcrypt password hashing, rotating sessions, and ownership-filtered records.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ['JWT sessions', 'Short-lived access with rotating refresh tokens.'],
                  ['Owned records', 'Users only access their own scans and actions.'],
                  ['Password hashing', 'Passwords are stored as bcrypt hashes.'],
                  ['Request limits', 'API payloads are validated and size-limited.'],
                ].map(([title, description]) => (
                  <div key={title} className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4">
                    <p className="text-sm font-bold">{title}</p>
                    <p className="mt-2 text-xs leading-5 text-slate-400">{description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 pb-24 sm:px-8 sm:pb-28">
          <div className="mx-auto max-w-[1240px] text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-600">
              <ShieldCheck size={23} />
            </span>
            <h2 className="mt-6 text-balance text-3xl font-bold tracking-[-0.04em] text-ink-950 sm:text-[2.65rem]">
              Make the next privacy decision with more context.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-slate-500">
              Create your workspace and start with a local file review. No raw file content is uploaded.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/register">
                <Button variant="brand" size="lg" className="w-full sm:w-auto">
                  Create a free account <ArrowRight size={17} />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Sign in to workspace
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
            <a href="#privacy" className="hover:text-ink-950">Privacy approach</a>
            <a href="#security" className="hover:text-ink-950">Security</a>
            <span>Local-first exposure monitoring</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
