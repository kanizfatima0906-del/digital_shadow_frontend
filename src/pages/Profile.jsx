import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import StatusMessage from '../components/common/StatusMessage';

export default function Profile() {
  const { user, logout, loggingOut, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const initials = user?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'DS';

  const syncProfile = async () => {
    setRefreshing(true);
    setMessage('');
    setError('');
    try {
      await refreshUser();
      setMessage('Profile details are up to date.');
    } catch {
      setError('Could not refresh profile details. Your local account details remain available.');
    } finally {
      setRefreshing(false);
    }
  };

  const signOut = async () => {
    setError('');
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <section>
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="Review account details and understand the secure session connected to your workspace."
        actions={
          <Button variant="secondary" onClick={syncProfile} loading={refreshing}>
            <RefreshCw size={16} /> Refresh profile
          </Button>
        }
      />

      <StatusMessage message={message} type="success" className="mb-5" />
      <StatusMessage message={error} type="error" className="mb-5" />

      <div className="grid gap-5 xl:grid-cols-[0.65fr_1.35fr]">
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="grid h-24 w-24 place-items-center rounded-[1.75rem] border border-cyan-400/35 bg-gradient-to-br from-cyan-500/20 to-violet-500/25 text-2xl font-bold text-cyan-300 shadow-[0_0_28px_rgba(34,211,238,0.2)]">
              {initials}
            </div>
            <h3 className="mt-5 text-xl font-bold tracking-tight text-white">{user?.name || 'Digital Shadow account'}</h3>
            <p className="mt-1 text-sm text-slate-400">{user?.email || 'Account email unavailable'}</p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 size={14} /> Active account
            </span>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-400/80">Workspace</p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-slate-400">Account type</span>
              <span className="font-semibold text-white">Personal</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-slate-400">Data mode</span>
              <span className="font-semibold text-cyan-300">Local-first</span>
            </div>
          </div>
        </Card>

        <div className="grid gap-5">
          <Card className="p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                <UserRound size={20} />
              </span>
              <div>
                <h3 className="font-bold text-white">Account details</h3>
                <p className="mt-1 text-xs text-slate-400">Information returned by your secure account API.</p>
              </div>
            </div>

            <dl className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#070c17]/80 p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                  <UserRound size={14} /> Full name
                </dt>
                <dd className="mt-2 text-sm font-semibold text-white">{user?.name || 'Unavailable'}</dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#070c17]/80 p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                  <Mail size={14} /> Email
                </dt>
                <dd className="mt-2 truncate text-sm font-semibold text-white">{user?.email || 'Unavailable'}</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h3 className="font-bold text-white">Security & session</h3>
                <p className="mt-1 text-xs text-slate-400">Your account uses rotating access and refresh tokens.</p>
              </div>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#070c17]/80 p-4">
                <KeyRound size={18} className="text-cyan-400" />
                <div>
                  <p className="text-sm font-semibold text-white">Short-lived access</p>
                  <p className="mt-1 text-xs text-slate-400">Automatically renewed when needed</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#070c17]/80 p-4">
                <ShieldCheck size={18} className="text-violet-400" />
                <div>
                  <p className="text-sm font-semibold text-white">Protected API</p>
                  <p className="mt-1 text-xs text-slate-400">Authenticated requests are verified</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-white">End this session</p>
                <p className="mt-1 text-xs text-slate-400">Revoke your refresh token and sign out on this device.</p>
              </div>
              <Button variant="danger" onClick={signOut} loading={loggingOut}>
                <LogOut size={16} /> Sign out
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
