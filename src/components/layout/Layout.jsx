import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BellRing,
  ChevronDown,
  History,
  Laptop,
  LayoutDashboard,
  Link2,
  MailCheck,
  MonitorCheck,
  Menu,
  PlusCircle,
  ScanLine,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../ui/Logo';
import NotificationBell from './NotificationBell';

const navigation = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'New scan', to: '/scan', icon: PlusCircle },
  { label: 'Scan history', to: '/history', icon: History },
  { label: 'Risk analysis', to: '/risk', icon: ScanLine },
  { label: 'Action centre', to: '/actions', icon: Sparkles },
  { label: 'Digital alerts', to: '/alerts', icon: BellRing },
  { label: 'Monitored sources', to: '/monitor', icon: MonitorCheck },
  { label: 'Email exposure', to: '/email-exposure', icon: MailCheck },
  { label: 'URL safety', to: '/url-safety', icon: Link2 },
  { label: 'Browser security', to: '/browser-security', icon: Laptop },
];

const titles = {
  '/dashboard': 'Overview',
  '/scan': 'New local scan',
  '/history': 'Scan history',
  '/risk': 'Risk analysis',
  '/actions': 'Action centre',
  '/alerts': 'Digital alerts',
  '/monitor': 'Monitored sources',
  '/email-exposure': 'Email exposure',
  '/url-safety': 'URL safety',
  '/browser-security': 'Browser security',
  '/profile': 'Your profile',
};

export default function Layout() {
  const { user } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const title = titles[location.pathname] || 'Digital Shadow';
  const initials = user?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'DS';

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="cyber-grid min-h-screen bg-[#050811] text-slate-100">
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-cyan-400/15 bg-[#070b15]/95 px-4 py-5 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-12 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative flex items-center justify-between px-2">
          <Link to="/" onClick={closeSidebar}><Logo inverse /></Link>
          <button onClick={closeSidebar} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="scrollbar-subtle relative mt-7 flex-1 space-y-1 overflow-y-auto pr-1">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-400/70">Workspace</p>
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'border-cyan-400/40 bg-gradient-to-r from-cyan-500/20 via-blue-500/10 to-violet-500/20 text-white shadow-[0_0_20px_rgba(34,211,238,0.14)]'
                    : 'border-transparent text-slate-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-slate-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`grid h-8 w-8 place-items-center rounded-lg transition ${isActive ? 'bg-cyan-400/20 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.28)]' : 'text-slate-500'}`}>
                    <Icon size={18} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="relative mt-4 overflow-hidden rounded-2xl border border-violet-400/30 bg-gradient-to-br from-cyan-500/[0.08] via-[#0b1220] to-violet-500/[0.12] p-4 shadow-[0_0_26px_rgba(139,92,246,0.12)]">
          <svg viewBox="0 0 200 28" className="mb-2.5 h-6 w-full text-cyan-400/80" fill="none" aria-hidden="true">
            <path
              d="M0 16 H46 L56 16 L63 5 L71 23 L79 11 L86 16 H116 L124 8 L131 21 L138 16 H200"
              stroke="url(#sidebarPulse)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="sidebarPulse" x1="0" y1="0" x2="200" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="rgba(34,211,238,0.15)" />
                <stop offset="50%" stopColor="#14f1d9" />
                <stop offset="100%" stopColor="rgba(139,92,246,0.35)" />
              </linearGradient>
            </defs>
          </svg>
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 shadow-[0_0_14px_rgba(20,241,217,0.2)]">
              <ShieldCheck size={19} />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Local-first privacy</p>
              <p className="mt-1 text-[11px] leading-4 text-slate-400">File contents stay in your browser.</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-cyan-400/15 bg-[#070c17]/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-white/12 bg-white/[0.04] text-slate-300 hover:border-cyan-400/40 hover:text-white lg:hidden" aria-label="Open menu">
              <Menu size={20} />
            </button>
            <div>
              <p className="text-xs font-medium text-cyan-400/80">Digital Shadow</p>
              <h1 className="text-lg font-bold tracking-tight text-white">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell />
            <Link to="/profile" className="ml-1 flex items-center gap-3 rounded-xl border border-transparent py-1.5 pl-1.5 pr-2 transition hover:border-cyan-400/25 hover:bg-white/[0.04]">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-cyan-400/35 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-sm font-bold text-cyan-300">{initials}</span>
              <span className="hidden min-w-0 sm:block">
                <span className="block max-w-32 truncate text-sm font-semibold text-white">{user?.name}</span>
                <span className="block max-w-32 truncate text-xs text-slate-400">{user?.email}</span>
              </span>
              <ChevronDown size={16} className="hidden text-slate-400 sm:block" />
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-[1460px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
