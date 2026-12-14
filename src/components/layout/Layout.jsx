import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Bell,
  BellRing,
  ChevronDown,
  History,
  LayoutDashboard,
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

const navigation = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'New scan', to: '/scan', icon: PlusCircle },
  { label: 'Scan history', to: '/history', icon: History },
  { label: 'Risk analysis', to: '/risk', icon: ScanLine },
  { label: 'Action centre', to: '/actions', icon: Sparkles },
  { label: 'Digital alerts', to: '/alerts', icon: BellRing },
  { label: 'Monitored sources', to: '/monitor', icon: MonitorCheck },
  { label: 'Email exposure', to: '/email-exposure', icon: MailCheck },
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
    <div className="min-h-screen bg-[#f6f7fb]">
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-ink-950/40 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-ink-950 px-4 py-5 transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-2">
          <Link to="/" onClick={closeSidebar}><Logo inverse /></Link>
          <button onClick={closeSidebar} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="mt-9 flex-1 space-y-1">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Workspace</p>
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive ? 'bg-white/[0.09] text-white' : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'}`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`grid h-8 w-8 place-items-center rounded-lg ${isActive ? 'bg-brand-500 text-white' : 'text-slate-500'}`}>
                    <Icon size={18} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-mint-500/15 text-mint-500">
              <ShieldCheck size={19} />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Local-first privacy</p>
              <p className="mt-1 text-[11px] leading-4 text-slate-500">File contents stay in your browser.</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden" aria-label="Open menu">
              <Menu size={20} />
            </button>
            <div>
              <p className="text-xs font-medium text-slate-400">Digital Shadow</p>
              <h1 className="text-lg font-bold tracking-tight text-ink-950">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-100" aria-label="Notifications">
              <Bell size={19} />
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full border-2 border-white bg-coral-500" />
            </button>
            <Link to="/profile" className="ml-1 flex items-center gap-3 rounded-xl py-1.5 pl-1.5 pr-2 hover:bg-slate-50">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-100 text-sm font-bold text-brand-600">{initials}</span>
              <span className="hidden min-w-0 sm:block">
                <span className="block max-w-32 truncate text-sm font-semibold text-ink-950">{user?.name}</span>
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
