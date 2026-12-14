import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  FileSearch,
  FolderClock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { scanService } from '../services/scanService';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';

const riskStyles = {
  none: { label: 'No scan yet', color: 'bg-slate-300', text: 'text-slate-500', soft: 'bg-slate-100' },
  low: { label: 'Low exposure', color: 'bg-emerald-500', text: 'text-emerald-700', soft: 'bg-emerald-50' },
  medium: { label: 'Moderate exposure', color: 'bg-amber-500', text: 'text-amber-700', soft: 'bg-amber-50' },
  high: { label: 'High exposure', color: 'bg-coral-500', text: 'text-coral-500', soft: 'bg-coral-100' },
  critical: { label: 'Critical exposure', color: 'bg-red-600', text: 'text-red-700', soft: 'bg-red-50' },
};

function getRiskStyle(level) {
  return level ? riskStyles[level.toLowerCase()] || riskStyles.low : riskStyles.none;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const [summaryResult, scansResult] = await Promise.allSettled([
        dashboardService.summary(),
        scanService.list(),
      ]);

      if (summaryResult.status === 'fulfilled') setSummary(summaryResult.value.data);
      if (scansResult.status === 'fulfilled') setScans(scansResult.value.data.scans);

      if (summaryResult.status === 'rejected' && scansResult.status === 'rejected') {
        throw new Error('Both dashboard requests failed');
      }
      if (summaryResult.status === 'rejected') {
        setError('Your recent scans loaded, but the risk summary is unavailable.');
      } else if (scansResult.status === 'rejected') {
        setError('Your risk summary loaded, but recent scans are unavailable.');
      }
    } catch {
      setError('We could not load your workspace. Please try again.');
    } finally {
      if (refresh) setRefreshing(false);
      else setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const riskStyle = getRiskStyle(summary?.latestRiskLevel);
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <section>
      <PageHeader
        eyebrow="Privacy workspace"
        title={`Good to see you, ${firstName}`}
        description="Review recent exposure signals and keep your local privacy checks moving."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => loadDashboard(true)}
              loading={refreshing}
              aria-label="Refresh dashboard"
            >
              <RefreshCw size={17} /> Refresh
            </Button>
            <Link to="/scan">
              <Button variant="brand" size="lg"><Plus size={18} /> Start a scan</Button>
            </Link>
          </div>
        }
      />

      {error && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <StatusMessage message={error} type="error" className="border-0 bg-transparent p-0" />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => loadDashboard(true)}
            loading={refreshing}
            className="shrink-0"
          >
            <RefreshCw size={15} /> Try again
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="h-36 animate-pulse p-6">
              <div className="h-3 w-24 rounded bg-slate-100" />
              <div className="mt-5 h-8 w-16 rounded bg-slate-100" />
            </Card>
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              label="Local scans"
              value={summary?.totalScans ?? 0}
              detail="Files reviewed in your workspace"
              icon={FolderClock}
              tone="brand"
            />
            <StatCard
              label="Latest risk"
              value={summary?.latestRiskScore ?? '—'}
              detail={summary?.latestRiskLevel || 'Run your first scan'}
              icon={TriangleAlert}
              tone={summary?.latestRiskScore == null ? 'slate' : summary.latestRiskScore > 50 ? 'coral' : 'mint'}
            />
            <StatCard
              label="Open actions"
              value={summary?.openRecommendations ?? 0}
              detail="Recommendations waiting for review"
              icon={Sparkles}
              tone="slate"
            />
            <StatCard
              label="Open alerts"
              value={summary?.openAlerts ?? 0}
              detail="Changes detected since a previous review"
              icon={BellRing}
              tone={summary?.openAlerts > 0 ? 'coral' : 'mint'}
            />
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_0.55fr]">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                <div>
                  <h3 className="font-bold text-ink-950">Recent scans</h3>
                  <p className="mt-1 text-xs text-slate-400">Your latest local file reviews</p>
                </div>
                <Link to="/history" className="text-sm font-semibold text-brand-600 hover:text-brand-500">
                  View all
                </Link>
              </div>

              {scans.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-600">
                    <FileSearch size={22} />
                  </span>
                  <h4 className="mt-4 font-bold text-ink-950">Your first scan starts here</h4>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Choose a file to check for likely exposure patterns. Your file stays on this device.
                  </p>
                  <Link to="/scan" className="mt-5 inline-block">
                    <Button variant="secondary" size="sm">Choose a file <ArrowRight size={15} /></Button>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {scans.slice(0, 5).map((scan) => {
                    const scanRiskStyle = getRiskStyle(scan.RiskAssessment?.riskLevel);
                    return (
                      <Link
                        key={scan.id}
                        to={`/scan/${scan.id}`}
                        className="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50 sm:px-6"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500">
                          <FileSearch size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-ink-950">{scan.fileName}</span>
                          <span className="mt-1 block text-xs text-slate-400">{formatDate(scan.scannedAt)}</span>
                        </span>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${scanRiskStyle.soft} ${scanRiskStyle.text}`}>
                          {scan.RiskAssessment?.riskLevel || 'Complete'}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </Card>

            <div className="grid gap-5">
              <Card className="overflow-hidden p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Latest risk score</p>
                    <p className="mt-2 text-3xl font-bold tracking-[-0.04em] text-ink-950">
                      {summary?.latestRiskScore ?? '—'}
                    </p>
                  </div>
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${riskStyle.soft} ${riskStyle.text}`}>
                    <ShieldCheck size={23} />
                  </span>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${riskStyle.color}`}
                    style={{ width: `${Math.min(summary?.latestRiskScore || 0, 100)}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Risk scale</span>
                  <span className={`font-semibold ${riskStyle.text}`}>
                    {summary?.latestRiskLevel || 'No scan yet'}
                  </span>
                </div>
              </Card>

              <Card className="relative overflow-hidden bg-ink-950 p-6 text-white">
                <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full border border-white/[0.06]" />
                <div className="relative">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint-500/15 text-mint-500">
                    <CheckCircle2 size={20} />
                  </span>
                  <h3 className="mt-5 font-bold">Private by design</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Original file contents never leave your browser. Only masked metadata is stored.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
