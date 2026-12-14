import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock3,
  ListChecks,
  RefreshCw,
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
  urgent: { label: 'Urgent', text: 'text-red-700', soft: 'bg-red-50' },
  high: { label: 'High', text: 'text-coral-500', soft: 'bg-coral-100' },
  medium: { label: 'Medium', text: 'text-amber-700', soft: 'bg-amber-50' },
  low: { label: 'Low', text: 'text-slate-600', soft: 'bg-slate-100' },
};

export default function ActionCentre() {
  const [recommendations, setRecommendations] = useState([]);
  const [filter, setFilter] = useState('open');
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

  const counts = useMemo(() => ({
    open: recommendations.filter((item) => item.status === 'open').length,
    completed: recommendations.filter((item) => item.status === 'completed').length,
    dismissed: recommendations.filter((item) => item.status === 'dismissed').length,
  }), [recommendations]);

  const visible = useMemo(
    () => recommendations.filter((item) => item.status === filter),
    [recommendations, filter],
  );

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
        eyebrow="Next steps"
        title="Action centre"
        description="Review generated recommendations and keep track of what has been completed or dismissed."
        actions={
          <Button variant="secondary" onClick={loadRecommendations} loading={loading}>
            <RefreshCw size={16} /> Refresh
          </Button>
        }
      />

      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4">
          <StatusMessage message={error} type="error" className="border-0 bg-transparent p-0" />
          <Button variant="secondary" size="sm" onClick={loadRecommendations} loading={loading}>
            Try again
          </Button>
        </div>
      )}
      <StatusMessage message={message} type="success" className="mb-5" />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Open actions', value: counts.open, icon: Circle, tone: 'bg-brand-100 text-brand-600' },
          { label: 'Completed', value: counts.completed, icon: CheckCircle2, tone: 'bg-mint-100 text-emerald-700' },
          { label: 'Dismissed', value: counts.dismissed, icon: XCircle, tone: 'bg-slate-100 text-slate-500' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-ink-950">{value}</p>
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
                  ? 'bg-ink-950 text-white shadow-sm'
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
          {[0, 1, 2].map((item) => (
            <Card key={item} className="h-44 animate-pulse p-6">
              <div className="h-3 w-20 rounded bg-slate-100" />
              <div className="mt-5 h-5 w-2/3 rounded bg-slate-100" />
              <div className="mt-3 h-3 w-full rounded bg-slate-100" />
            </Card>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <Card className="mt-5 px-6 py-14 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-600">
            {filter === 'open' ? <ListChecks size={23} /> : <CheckCircle2 size={23} />}
          </span>
          <h3 className="mt-5 text-lg font-bold text-ink-950">
            {filter === 'open' ? 'No open actions' : `No ${filter} actions`}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {filter === 'open'
              ? 'Run another local scan to generate practical recommendations.'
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
            const isUpdating = updatingId === recommendation.id;
            return (
              <Card key={recommendation.id} className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-600">
                      <Sparkles size={20} />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-ink-950">{recommendation.title}</h3>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${priority.soft} ${priority.text}`}>
                          {priority.label}
                        </span>
                      </div>
                      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                        {recommendation.description}
                      </p>
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
                        <Clock3 size={13} /> Added {formatDate(recommendation.createdAt)}
                      </p>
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
