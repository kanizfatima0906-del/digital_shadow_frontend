import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Circle,
  Clock3,
  FileSearch,
  ListChecks,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { recommendationService } from '../services/recommendationService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';

const filters = [
  { value: 'open', label: 'Open' },
  { value: 'completed', label: 'Completed' },
  { value: 'dismissed', label: 'Dismissed' },
];

const priorityStyles = {
  urgent: { label: 'Urgent', text: 'text-red-300', soft: 'border border-red-400/35 bg-red-500/20' },
  high: { label: 'High', text: 'text-rose-300', soft: 'border border-rose-400/30 bg-rose-500/15' },
  medium: { label: 'Medium', text: 'text-amber-300', soft: 'border border-amber-400/30 bg-amber-500/15' },
  low: { label: 'Low', text: 'text-slate-300', soft: 'border border-white/10 bg-white/[0.06]' },
};

const alertSeverityBadge = {
  critical: 'bg-red-500/20 text-red-300 border-red-400/35',
  high: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
  medium: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  low: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
};

export default function ActionCentre() {
  const [recommendations, setRecommendations] = useState([]);
  const [filter, setFilter] = useState('open');
  const [focusFilter, setFocusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('priority');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadRecommendations = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await recommendationService.list();
      setRecommendations(data.recommendations);
    } catch {
      setError('Recommendations could not be loaded. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  const counts = useMemo(() => {
    const openItems = recommendations.filter((item) => item.status === 'open');
    return {
      open: openItems.length,
      completed: recommendations.filter((item) => item.status === 'completed').length,
      dismissed: recommendations.filter((item) => item.status === 'dismissed').length,
      alertLinked: openItems.filter((item) => Boolean(item.alertId) || item.openCorrelatedAlerts > 0).length,
      urgentOrHigh: openItems.filter((item) => ['urgent', 'high'].includes(item.priority)).length,
    };
  }, [recommendations]);

  const visible = useMemo(() => {
    const filtered = recommendations
      .filter((item) => item.status === filter)
      .filter((item) => {
        if (focusFilter === 'alert-linked') {
          return Boolean(item.alertId) || item.openCorrelatedAlerts > 0;
        }
        if (focusFilter === 'urgent-high') {
          return ['urgent', 'high'].includes(item.priority);
        }
        return true;
      });

    return [...filtered].sort((left, right) => {
      if (sortBy === 'newest') {
        return new Date(right.createdAt) - new Date(left.createdAt);
      }
      const rightScore = right.effectivePriorityScore ?? right.priorityScore ?? 0;
      const leftScore = left.effectivePriorityScore ?? left.priorityScore ?? 0;
      if (rightScore !== leftScore) return rightScore - leftScore;
      return new Date(right.createdAt) - new Date(left.createdAt);
    });
  }, [recommendations, filter, focusFilter, sortBy]);

  const updateStatus = async (recommendation, status) => {
    if (recommendation.status === status) return;
    const previousStatus = recommendation.status;
    setUpdatingId(recommendation.id);
    setError('');
    setMessage('');
    setRecommendations((current) => current.map((item) =>
      item.id === recommendation.id ? { ...item, status } : item,
    ));
    setFilter(status);

    try {
      await recommendationService.updateStatus(recommendation.id, status);
      setMessage(
        status === 'completed'
          ? 'Recommendation marked as completed.'
          : status === 'dismissed'
            ? 'Recommendation dismissed.'
            : 'Recommendation reopened.',
      );
    } catch {
      setRecommendations((current) => current.map((item) =>
        item.id === recommendation.id ? { ...item, status: previousStatus } : item,
      ));
      setFilter(previousStatus);
      setError('The status could not be updated. Your previous status was restored.');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Prioritized remediation"
        title="Action centre"
        description="Actions are ranked by finding severity, correlated change alerts, and monitored source history."
        actions={
          <Button variant="secondary" onClick={loadRecommendations} loading={loading}>
            <RefreshCw size={16} /> Refresh
          </Button>
        }
      />

      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-400/35 bg-red-500/15 p-4">
          <StatusMessage message={error} type="error" className="border-0 bg-transparent p-0" />
          <Button variant="secondary" size="sm" onClick={loadRecommendations} loading={loading}>
            Try again
          </Button>
        </div>
      )}
      <StatusMessage message={message} type="success" className="mb-5" />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Open actions', value: counts.open, icon: Circle, tone: 'border border-cyan-400/30 bg-cyan-500/15 text-cyan-300' },
          { label: 'Alert-linked', value: counts.alertLinked, icon: BellRing, tone: 'border border-rose-400/30 bg-rose-500/15 text-rose-300' },
          { label: 'Urgent / High', value: counts.urgentOrHigh, icon: ShieldAlert, tone: 'border border-amber-400/30 bg-amber-500/15 text-amber-300' },
          { label: 'Completed', value: counts.completed, icon: CheckCircle2, tone: 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-300' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">{label}</p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-white">{value}</p>
              </div>
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
                <Icon size={19} />
              </span>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Card className="flex-1 p-2">
          <div className="grid grid-cols-3 gap-1">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  filter === item.value
                    ? 'border border-cyan-400/40 bg-gradient-to-r from-cyan-500/20 to-violet-500/20 text-white shadow-[0_0_16px_rgba(34,211,238,0.14)]'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                {item.label}
                <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${filter === item.value ? 'bg-white/15 text-cyan-200' : 'bg-white/[0.06] text-slate-400'}`}>
                  {counts[item.value]}
                </span>
              </button>
            ))}
          </div>
        </Card>

        <Card className="flex flex-wrap items-center gap-2 p-2">
          {[
            { value: 'all', label: 'All' },
            { value: 'alert-linked', label: 'Alert-linked' },
            { value: 'urgent-high', label: 'Urgent & High' },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFocusFilter(item.value)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                focusFilter === item.value
                  ? 'bg-cyan-500 text-slate-950 shadow-[0_0_14px_rgba(34,211,238,0.25)]'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sort recommendations"
            className="ml-auto h-9 rounded-lg border border-white/12 bg-[#070c17] px-2.5 text-xs font-semibold text-slate-200 outline-none focus:border-cyan-400/70"
          >
            <option value="priority">Highest priority</option>
            <option value="newest">Newest first</option>
          </select>
        </Card>
      </div>

      {loading ? (
        <div className="mt-5 grid gap-4">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="h-44 animate-pulse p-6">
              <div className="h-3 w-20 rounded bg-white/10" />
              <div className="mt-5 h-5 w-2/3 rounded bg-white/10" />
              <div className="mt-3 h-3 w-full rounded bg-white/10" />
            </Card>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <Card className="mt-5 px-6 py-14 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
            {filter === 'open' ? <ListChecks size={23} /> : <CheckCircle2 size={23} />}
          </span>
          <h3 className="mt-5 text-lg font-bold text-white">
            {filter === 'open' ? 'No matching open actions' : `No ${filter} actions`}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            {filter === 'open'
              ? 'Run a local scan, browser check, or monitored-source recheck to generate prioritized actions.'
              : `Recommendations marked ${filter} will appear here.`}
          </p>
          {filter === 'open' && (
            <Link to="/scan" className="mt-5 inline-block">
              <Button variant="brand" size="sm">Start a scan <ArrowRight size={15} /></Button>
            </Link>
          )}
        </Card>
      ) : (
        <div className="mt-5 grid gap-4">
          {visible.map((recommendation) => {
            const priority = priorityStyles[recommendation.priority] || priorityStyles.low;
            const score = recommendation.effectivePriorityScore ?? recommendation.priorityScore ?? 0;
            const isUpdating = updatingId === recommendation.id;
            const linkedAlert = recommendation.Alert;
            const sourceLabel = recommendation.MonitoredSource?.displayName || recommendation.Scan?.fileName;
            const alertClass = alertSeverityBadge[linkedAlert?.severity] || 'bg-amber-500/15 text-amber-300 border-amber-400/30';

            return (
              <Card key={recommendation.id} className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                      {linkedAlert || recommendation.hasActiveAlert ? <BellRing size={20} /> : <Sparkles size={20} />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-white">{recommendation.title}</h3>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${priority.soft} ${priority.text}`}>
                          {priority.label}
                        </span>
                        <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-violet-200">
                          Score {score}/100
                        </span>
                      </div>

                      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
                        {recommendation.description}
                      </p>

                      {recommendation.correlationSummary && (
                        <p className="mt-2 max-w-3xl text-xs font-medium leading-5 text-cyan-200/85">
                          {recommendation.correlationSummary}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <Clock3 size={13} /> Added {formatDate(recommendation.createdAt)}
                        </span>
                        {sourceLabel && recommendation.scanId && (
                          <Link
                            to={`/scan/${recommendation.scanId}`}
                            className="inline-flex items-center gap-1 font-semibold text-cyan-400 hover:text-cyan-300"
                          >
                            <FileSearch size={13} /> {sourceLabel}
                          </Link>
                        )}
                        {linkedAlert && (
                          <Link
                            to="/alerts"
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${alertClass}`}
                          >
                            <BellRing size={12} />
                            {linkedAlert.title} ({linkedAlert.status})
                          </Link>
                        )}
                        {!linkedAlert && recommendation.openCorrelatedAlerts > 0 && (
                          <Link
                            to="/alerts"
                            className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300"
                          >
                            <BellRing size={12} />
                            {recommendation.openCorrelatedAlerts} active alert{recommendation.openCorrelatedAlerts === 1 ? '' : 's'}
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {recommendation.status === 'open' ? (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={isUpdating}
                          onClick={() => updateStatus(recommendation, 'dismissed')}
                        >
                          <XCircle size={15} /> Dismiss
                        </Button>
                        <Button
                          variant="brand"
                          size="sm"
                          loading={isUpdating}
                          onClick={() => updateStatus(recommendation, 'completed')}
                        >
                          <CheckCircle2 size={15} /> Complete
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={isUpdating}
                        onClick={() => updateStatus(recommendation, 'open')}
                      >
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
