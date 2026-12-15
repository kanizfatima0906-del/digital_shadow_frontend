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
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { scanService } from '../services/scanService';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import ScoreGauge from '../components/ui/ScoreGauge';
import StatCard from '../components/ui/StatCard';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';

const riskStyles = {
  none: { label: 'No scan yet', color: 'bg-slate-600', text: 'text-slate-300', soft: 'border border-white/10 bg-white/[0.06]' },
  low: { label: 'Low exposure', color: 'bg-gradient-to-r from-emerald-400 to-cyan-400', text: 'text-emerald-300', soft: 'border border-emerald-400/25 bg-emerald-500/15' },
  medium: { label: 'Moderate exposure', color: 'bg-gradient-to-r from-amber-400 to-orange-400', text: 'text-amber-300', soft: 'border border-amber-400/25 bg-amber-500/15' },
  moderate: { label: 'Moderate exposure', color: 'bg-gradient-to-r from-amber-400 to-orange-400', text: 'text-amber-300', soft: 'border border-amber-400/25 bg-amber-500/15' },
  high: { label: 'High exposure', color: 'bg-gradient-to-r from-rose-500 to-violet-500', text: 'text-rose-300', soft: 'border border-rose-400/25 bg-rose-500/15' },
  critical: { label: 'Critical exposure', color: 'bg-gradient-to-r from-red-500 to-rose-500', text: 'text-red-300', soft: 'border border-red-400/35 bg-red-500/20' },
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
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-400/35 bg-red-500/15 p-4 sm:flex-row sm:items-center sm:justify-between">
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
          {[0, 1, 2, 3].map((item) => (
            <Card key={item} className="h-36 animate-pulse p-6">
              <div className="h-3 w-24 rounded bg-white/10" />
              <div className="mt-5 h-8 w-16 rounded bg-white/10" />
            </Card>
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total reviews"
              value={summary?.totalScans ?? 0}
              detail="Reviews completed in your workspace"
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
              detail={
                summary?.urgentRecommendations > 0
                  ? `${summary.urgentRecommendations} urgent or high priority`
                  : 'Recommendations waiting for review'
              }
              icon={Sparkles}
              tone={summary?.urgentRecommendations > 0 ? 'coral' : 'slate'}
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
              <div className="pointer-events-none h-[1.5px] w-full bg-gradient-to-r from-cyan-400/60 via-blue-400/30 to-violet-500/60" />
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
                <div>
                  <h3 className="font-bold text-white">Recent scans</h3>
                  <p className="mt-1 text-xs text-slate-400">Your latest local file reviews</p>
                </div>
                <Link to="/history" className="text-sm font-semibold text-cyan-400 hover:text-cyan-300">
                  View all
                </Link>
              </div>

              {scans.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                    <FileSearch size={22} />
                  </span>
                  <h4 className="mt-4 font-bold text-white">Your first scan starts here</h4>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
                    Choose a file to check for likely exposure patterns. Your file stays on this device.
                  </p>
                  <Link to="/scan" className="mt-5 inline-block">
                    <Button variant="secondary" size="sm">Choose a file <ArrowRight size={15} /></Button>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.07]">
                  {scans.slice(0, 5).map((scan) => {
                    const scanRiskStyle = getRiskStyle(scan.RiskAssessment?.riskLevel);
                    return (
                      <Link
                        key={scan.id}
                        to={`/scan/${scan.id}`}
                        className="flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.04] sm:px-6"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-cyan-300">
                          <FileSearch size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-white">{scan.fileName}</span>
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
              <Card className="relative overflow-hidden p-6">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-cyan-400/70 via-violet-400/50 to-transparent" />
                <svg
                  viewBox="0 0 180 180"
                  className="pointer-events-none -right-8 -top-8 absolute h-44 w-44 opacity-25"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="90" cy="90" r="66" stroke="url(#globeGrad)" strokeWidth="1.2" />
                  <ellipse cx="90" cy="90" rx="34" ry="66" stroke="url(#globeGrad)" strokeWidth="1" />
                  <ellipse cx="90" cy="90" rx="66" ry="26" stroke="url(#globeGrad)" strokeWidth="1" />
                  <line x1="24" y1="90" x2="156" y2="90" stroke="rgba(34,211,238,0.45)" strokeWidth="0.9" strokeDasharray="3 3" />
                  <line x1="90" y1="24" x2="90" y2="156" stroke="rgba(139,92,246,0.45)" strokeWidth="0.9" strokeDasharray="3 3" />
                  <circle cx="118" cy="64" r="3" fill="#14f1d9" />
                  <circle cx="62" cy="108" r="2.5" fill="#a78bfa" />
                  <defs>
                    <linearGradient id="globeGrad" x1="24" y1="24" x2="156" y2="156" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="relative flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-400">Latest risk score</p>
                    <p className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white">
                      {summary?.latestRiskScore ?? '—'}
                    </p>
                  </div>
                  <ScoreGauge
                    score={summary?.latestRiskScore}
                    level={summary?.latestRiskLevel}
                    size={80}
                  />
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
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

              <Card className="cyber-panel-violet cyber-scanline relative overflow-hidden p-6 text-white">
                <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full border border-violet-400/20" />
                <div className="relative">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 shadow-[0_0_16px_rgba(20,241,217,0.2)]">
                    <CheckCircle2 size={20} />
                  </span>
                  <h3 className="mt-5 font-bold text-white">Private by design</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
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
