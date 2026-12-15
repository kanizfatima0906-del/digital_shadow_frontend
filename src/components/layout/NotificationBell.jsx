import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  X,
  XCircle,
} from 'lucide-react';
import { alertService } from '../../services/alertService';
import { schedulerService } from '../../services/schedulerService';
import { formatDate } from '../../utils/formatters';

const severityBadge = {
  critical: 'border border-red-400/35 bg-red-500/20 text-red-300',
  high: 'border border-rose-400/30 bg-rose-500/15 text-rose-300',
  medium: 'border border-amber-400/30 bg-amber-500/15 text-amber-300',
  low: 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
};

export default function NotificationBell() {
  const location = useLocation();
  const containerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [dueSourcesCount, setDueSourcesCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [alertsRes, schedulerRes] = await Promise.allSettled([
        alertService.list({ status: 'open', limit: 15 }),
        schedulerService.status(),
      ]);
      if (alertsRes.status === 'fulfilled') {
        setAlerts(alertsRes.value.data.alerts || []);
      } else {
        setError('Could not load open alerts.');
      }
      if (schedulerRes.status === 'fulfilled') {
        setDueSourcesCount(schedulerRes.value.data.dueSourcesCount || 0);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications, location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadNotifications();
  };

  const quickUpdate = async (alertId, status) => {
    setUpdatingId(alertId);
    setError('');
    const previous = alerts;
    setAlerts((current) => current.filter((item) => item.id !== alertId));
    try {
      await alertService.updateStatus(alertId, status);
    } catch {
      setAlerts(previous);
      setError('Failed to update alert status.');
    } finally {
      setUpdatingId('');
    }
  };

  const totalBadge = alerts.length + dueSourcesCount;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-300"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={19} />
        {totalBadge > 0 && (
          <span className="absolute -right-1 -top-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-[#070c17] bg-rose-500 px-1 text-[10px] font-bold leading-none text-white shadow-[0_0_12px_rgba(244,63,94,0.65)]">
            {totalBadge > 99 ? '99+' : totalBadge}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Open alerts and reminders"
          className="absolute right-0 z-50 mt-2 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#0b1220]/95 backdrop-blur-xl shadow-[0_24px_60px_rgba(2,6,18,0.85),0_0_28px_rgba(34,211,238,0.12)]"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
            <div>
              <p className="text-sm font-bold text-white">Notifications</p>
              <p className="text-[11px] text-slate-400">
                {alerts.length} open alert{alerts.length === 1 ? '' : 's'}
                {dueSourcesCount > 0 ? ` · ${dueSourcesCount} due source${dueSourcesCount === 1 ? '' : 's'}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={loadNotifications}
                disabled={loading}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-cyan-300"
                aria-label="Refresh notifications"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close notifications"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {dueSourcesCount > 0 && (
            <Link
              to="/monitor"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-amber-400/20 bg-amber-500/15 px-4 py-3 text-xs text-amber-200 transition hover:bg-amber-500/20"
            >
              <span className="flex items-center gap-2 font-semibold">
                <CalendarClock size={15} />
                {dueSourcesCount} monitored source{dueSourcesCount === 1 ? ' is' : 's are'} due for review
              </span>
              <span className="font-bold text-amber-300">Review</span>
            </Link>
          )}

          {error && (
            <p className="border-b border-red-400/25 bg-red-500/15 px-4 py-2.5 text-xs text-red-200">{error}</p>
          )}

          <div className="scrollbar-subtle max-h-80 divide-y divide-white/[0.07] overflow-y-auto">
            {loading && alerts.length === 0 ? (
              <div className="p-5 text-center text-xs text-slate-400">Loading notifications...</div>
            ) : alerts.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                  <CheckCircle2 size={18} />
                </span>
                <p className="mt-3 text-sm font-semibold text-white">All caught up</p>
                <p className="mt-1 text-xs text-slate-400">No open alerts waiting in your workspace.</p>
              </div>
            ) : (
              alerts.map((alert) => {
                const badgeClass = severityBadge[alert.severity] || severityBadge.medium;
                const busy = updatingId === alert.id;
                return (
                  <div key={alert.id} className="px-4 py-3.5 transition hover:bg-white/[0.04]">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${badgeClass}`}>
                          <AlertTriangle size={14} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">{alert.title}</p>
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-slate-400">
                            {alert.description}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-500">{formatDate(alert.createdAt)}</p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${badgeClass}`}>
                        {alert.severity}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2 pl-9">
                      {alert.scanId ? (
                        <Link
                          to={`/scan/${alert.scanId}`}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300"
                        >
                          View scan <ExternalLink size={11} />
                        </Link>
                      ) : <span />}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => quickUpdate(alert.id, 'dismissed')}
                          className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/[0.04] px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/10 disabled:opacity-50"
                        >
                          <XCircle size={12} /> Dismiss
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => quickUpdate(alert.id, 'resolved')}
                          className="inline-flex items-center gap-1 rounded-md border border-cyan-400/35 bg-cyan-500/20 px-2 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/30 disabled:opacity-50"
                        >
                          <CheckCircle2 size={12} /> Resolve
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/10 bg-[#070b15]/80 px-4 py-3 text-xs font-semibold">
            <Link to="/alerts" onClick={() => setOpen(false)} className="text-cyan-400 hover:text-cyan-300">
              All alerts
            </Link>
            <Link to="/actions" onClick={() => setOpen(false)} className="text-violet-300 hover:text-violet-200">
              Action centre
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
