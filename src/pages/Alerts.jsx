import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { alertService } from '../services/alertService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';

const filters = [
  { value: 'open', label: 'Open' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
];

const severityStyles = {
  critical: { label: 'Critical', text: 'text-red-700', soft: 'bg-red-50' },
  high: { label: 'High', text: 'text-coral-500', soft: 'bg-coral-100' },
  medium: { label: 'Medium', text: 'text-amber-700', soft: 'bg-amber-50' },
  low: { label: 'Low', text: 'text-emerald-700', soft: 'bg-emerald-50' },
};

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('open');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadAlerts = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await alertService.list();
      setAlerts(data.alerts);
    } catch {
      setError('Alerts could not be loaded. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const counts = useMemo(() => ({
    open: alerts.filter((alert) => alert.status === 'open').length,
    resolved: alerts.filter((alert) => alert.status === 'resolved').length,
    dismissed: alerts.filter((alert) => alert.status === 'dismissed').length,
  }), [alerts]);

  const visibleAlerts = useMemo(
    () => alerts.filter((alert) => alert.status === filter),
    [alerts, filter],
  );

  const updateStatus = async (alert, status) => {
    if (alert.status === status) return;
    const previousStatus = alert.status;
    setUpdatingId(alert.id);
    setError('');
    setMessage('');
    setAlerts((current) => current.map((item) =>
      item.id === alert.id ? { ...item, status } : item,
    ));
    setFilter(status);

    try {
      await alertService.updateStatus(alert.id, status);
      setMessage(
        status === 'resolved'
          ? 'Alert marked as resolved.'
          : status === 'dismissed'
            ? 'Alert dismissed.'
            : 'Alert reopened.',
      );
    } catch {
      setAlerts((current) => current.map((item) =>
        item.id === alert.id ? { ...item, status: previousStatus } : item,
      ));
      setFilter(previousStatus);
      setError('The alert status could not be updated. Its previous status was restored.');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Change detection"
        title="Digital alerts"
        description="Review changes identified when a monitored source is checked again."
        actions={
          <Button variant="secondary" onClick={loadAlerts} loading={loading}>
            <RefreshCw size={16} /> Refresh
          </Button>
        }
      />

      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4">
          <StatusMessage message={error} type="error" className="border-0 bg-transparent p-0" />
          <Button variant="secondary" size="sm" onClick={loadAlerts} loading={loading}>
            Try again
          </Button>
        </div>
      )}
      <StatusMessage message={message} type="success" className="mb-5" />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Open alerts', value: counts.open, icon: ShieldAlert, tone: 'bg-coral-100 text-coral-500' },
          { label: 'Resolved', value: counts.resolved, icon: CheckCircle2, tone: 'bg-mint-100 text-emerald-700' },
          { label: 'Dismissed', value: counts.dismissed, icon: XCircle, tone: 'bg-slate-100 text-slate-500' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-bold text-ink-950">{value}</p>
              </div>
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
                <Icon size={19} />
              </span>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-5 p-2">
        <div className="grid grid-cols-3 gap-1">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                filter === item.value
                  ? 'bg-ink-950 text-white'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-ink-950'
              }`}
            >
              {item.label}
              <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${filter === item.value ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500'}`}>
                {counts[item.value]}
              </span>
            </button>
          ))}
        </div>
      </Card>

      {loading ? (
        <div className="mt-5 grid gap-4">
          {[0, 1].map((item) => (
            <Card key={item} className="h-44 animate-pulse p-6">
              <div className="h-3 w-20 rounded bg-slate-100" />
              <div className="mt-5 h-5 w-2/3 rounded bg-slate-100" />
            </Card>
          ))}
        </div>
      ) : visibleAlerts.length === 0 ? (
        <Card className="mt-5 px-6 py-14 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-600">
            <AlertTriangle size={23} />
          </span>
          <h3 className="mt-5 text-lg font-bold text-ink-950">
            {filter === 'open' ? 'No open alerts' : `No ${filter} alerts`}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {filter === 'open'
              ? 'Run the same local source again to compare it with the previous review.'
              : `Alerts marked ${filter} will appear here.`}
          </p>
          {filter === 'open' && (
            <Link to="/scan" className="mt-5 inline-block">
              <Button variant="brand" size="sm">Run another scan <ChevronRight size={15} /></Button>
            </Link>
          )}
        </Card>
      ) : (
        <div className="mt-5 grid gap-4">
          {visibleAlerts.map((alert) => {
            const severity = severityStyles[alert.severity] || severityStyles.medium;
            const updating = updatingId === alert.id;
            return (
              <Card key={alert.id} className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${severity.soft} ${severity.text}`}>
                      <AlertTriangle size={20} />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-ink-950">{alert.title}</h3>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${severity.soft} ${severity.text}`}>
                          {severity.label}
                        </span>
                      </div>
                      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">{alert.description}</p>
                      <p className="mt-3 text-xs text-slate-400">Detected {formatDate(alert.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {alert.status === 'open' ? (
                      <>
                        <Button variant="secondary" size="sm" loading={updating} onClick={() => updateStatus(alert, 'dismissed')}>
                          <XCircle size={15} /> Dismiss
                        </Button>
                        <Button variant="brand" size="sm" loading={updating} onClick={() => updateStatus(alert, 'resolved')}>
                          <CheckCircle2 size={15} /> Resolve
                        </Button>
                      </>
                    ) : (
                      <Button variant="secondary" size="sm" loading={updating} onClick={() => updateStatus(alert, 'open')}>
                        <RefreshCw size={15} /> Reopen
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
