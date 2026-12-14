import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  FileSearch,
  Gauge,
  RefreshCw,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { scanService } from '../services/scanService';
import { timelineService } from '../services/timelineService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';
import { getRiskStyle } from '../utils/risk';

const categoryLabels = {
  email: 'Email addresses',
  phone: 'Phone numbers',
  'aadhaar-like': 'Aadhaar-like numbers',
  'api-key-like': 'Secret-like values',
  'credential-label': 'Credential labels',
};

const bands = [
  { label: 'Low', range: '0–25', description: 'Few or low-weight potential patterns.', style: 'text-emerald-700 bg-emerald-50' },
  { label: 'Moderate', range: '26–50', description: 'A meaningful set of likely exposure patterns.', style: 'text-amber-700 bg-amber-50' },
  { label: 'High', range: '51–75', description: 'Multiple or more sensitive likely patterns.', style: 'text-coral-500 bg-coral-100' },
  { label: 'Critical', range: '76–100', description: 'A high concentration of sensitive patterns.', style: 'text-red-700 bg-red-50' },
];

function average(values) {
  if (!values.length) return null;
  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

export default function RiskAnalysis() {
  const [scans, setScans] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRisk = async () => {
    setLoading(true);
    setError('');
    try {
      const [scanResult, timelineResult] = await Promise.all([
        scanService.list(),
        timelineService.list({ limit: 100 }),
      ]);
      const { data } = scanResult;
      const details = await Promise.all(
        data.scans.map(async (scan) => {
          try {
            const detail = await scanService.get(scan.id);
            return {
              ...scan,
              Findings: detail.data.scan.Findings || [],
              RiskAssessment: detail.data.scan.RiskAssessment || scan.RiskAssessment,
            };
          } catch {
            return scan;
          }
        }),
      );
      setScans(details);
      setTimeline(timelineResult.data.events);
    } catch {
      setError('Risk analysis could not be loaded. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRisk();
  }, []);

  const scoredScans = useMemo(
    () => scans
      .filter((scan) => Number.isFinite(scan.RiskAssessment?.score))
      .sort((left, right) => new Date(left.scannedAt) - new Date(right.scannedAt)),
    [scans],
  );

  const latest = scoredScans.at(-1);
  const latestRisk = getRiskStyle(latest?.RiskAssessment?.riskLevel);
  const averageScore = average(scoredScans.map((scan) => scan.RiskAssessment.score));
  const highestScore = scoredScans.length
    ? Math.max(...scoredScans.map((scan) => scan.RiskAssessment.score))
    : null;
  const latestFindings = latest?.Findings || [];
  const unresolvedCount = latestFindings.filter((finding) => finding.status === 'open').length;
  const resolvedCount = latestFindings.filter((finding) => finding.status === 'resolved').length;

  const categoryCounts = useMemo(() => {
    const counts = {};
    scoredScans.forEach((scan) => {
      const categories = new Set(
        (scan.Findings || []).map((finding) => finding.category),
      );
      categories.forEach((category) => {
        counts[category] = (counts[category] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((left, right) => right[1] - left[1]);
  }, [scoredScans]);

  const trend = scoredScans.slice(-8);
  const trendMax = Math.max(100, ...trend.map((scan) => scan.RiskAssessment.score));

  return (
    <section>
      <PageHeader
        eyebrow="Rule-based review"
        title="Risk analysis"
        description="Understand the score, risk bands, category patterns, and historical direction of your local reviews."
        actions={
          <Button variant="secondary" onClick={loadRisk} loading={loading}>
            <RefreshCw size={16} /> Refresh
          </Button>
        }
      />

      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4">
          <StatusMessage message={error} type="error" className="border-0 bg-transparent p-0" />
          <Button variant="secondary" size="sm" onClick={loadRisk} loading={loading}>
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="h-40 animate-pulse p-6">
              <div className="h-3 w-24 rounded bg-slate-100" />
              <div className="mt-5 h-9 w-16 rounded bg-slate-100" />
            </Card>
          ))}
        </div>
      ) : scoredScans.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-600">
            <BarChart3 size={23} />
          </span>
          <h3 className="mt-5 text-lg font-bold text-ink-950">No risk scores available yet</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Run a local scan to generate a rule-based risk score and analysis.
          </p>
          <Link to="/scan" className="mt-5 inline-block">
            <Button variant="brand" size="sm">Start a scan <ArrowRight size={15} /></Button>
          </Link>
        </Card>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Latest score</p>
                  <p className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-ink-950">
                    {latest.RiskAssessment.score}
                  </p>
                  <p className={`mt-2 text-xs font-semibold ${latestRisk.text}`}>
                    {latest.RiskAssessment.riskLevel}
                  </p>
                </div>
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${latestRisk.soft} ${latestRisk.text}`}>
                  <Gauge size={20} />
                </span>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Unresolved findings</p>
                  <p className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-ink-950">{unresolvedCount}</p>
                  <p className="mt-2 text-xs text-slate-400">{resolvedCount} resolved in latest review</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-mint-100 text-emerald-700">
                  <FileSearch size={20} />
                </span>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Average score</p>
                  <p className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-ink-950">{averageScore}</p>
                  <p className="mt-2 text-xs text-slate-400">Across {scoredScans.length} scored review{scoredScans.length === 1 ? '' : 's'}</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand-600">
                  <BarChart3 size={20} />
                </span>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Highest score</p>
                  <p className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-ink-950">{highestScore}</p>
                  <p className="mt-2 text-xs text-slate-400">Peak recorded in this workspace</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-coral-100 text-coral-500">
                  <TriangleAlert size={20} />
                </span>
              </div>
            </Card>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-ink-950">Risk trend</h3>
                  <p className="mt-1 text-xs text-slate-400">Latest {trend.length} scored reviews</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${latestRisk.soft} ${latestRisk.text}`}>
                  {latest.RiskAssessment.riskLevel}
                </span>
              </div>

              <div className="mt-8 flex h-48 items-end gap-3 border-b border-slate-100 px-1">
                {trend.map((scan) => {
                  const style = getRiskStyle(scan.RiskAssessment.riskLevel);
                  const height = Math.max(8, (scan.RiskAssessment.score / trendMax) * 100);
                  return (
                    <Link
                      key={scan.id}
                      to={`/scan/${scan.id}`}
                      className="group flex h-full min-w-0 flex-1 flex-col justify-end"
                      title={`${scan.fileName}: ${scan.RiskAssessment.score}`}
                    >
                      <span className="mb-2 hidden text-center text-xs font-semibold text-ink-950 group-hover:block">
                        {scan.RiskAssessment.score}
                      </span>
                      <span
                        className={`w-full rounded-t-lg opacity-85 transition group-hover:opacity-100 ${style.bar}`}
                        style={{ height: `${height}%` }}
                      />
                    </Link>
                  );
                })}
              </div>
              <div className="mt-3 flex justify-between text-[10px] text-slate-400">
                <span>{trend.length ? formatDate(trend[0].scannedAt) : ''}</span>
                <span>{trend.length ? formatDate(trend.at(-1).scannedAt) : ''}</span>
              </div>
            </Card>

            <Card className="p-6">
              <div>
                <h3 className="font-bold text-ink-950">Category patterns</h3>
                <p className="mt-1 text-xs text-slate-400">How often each category appears across scored reviews.</p>
              </div>
              {categoryCounts.length === 0 ? (
                <p className="mt-5 text-sm text-slate-500">No category details are available.</p>
              ) : (
                <div className="mt-5 space-y-4">
                  {categoryCounts.map(([category, count]) => {
                    const width = Math.max(8, (count / scoredScans.length) * 100);
                    return (
                      <div key={category}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-ink-950">
                            {categoryLabels[category] || category}
                          </span>
                          <span className="text-slate-400">{count} review{count === 1 ? '' : 's'}</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-brand-500" style={{ width: `${width}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          <Card className="mt-5 p-6">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-600">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h3 className="font-bold text-ink-950">How this score is calculated</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  The score adds each masked finding’s severity multiplied by its confidence, capped at 100.
                  It is a rule-based estimate for review—not proof that a leak occurred.
                </p>
              </div>
            </div>
          </Card>

          <Card className="mt-5 p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-ink-950">Continuous timeline</h3>
                <p className="mt-1 text-xs text-slate-400">Scans, alerts, and finding-status changes.</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                {timeline.length} events
              </span>
            </div>
            {timeline.length === 0 ? (
              <p className="mt-5 text-sm text-slate-500">No timeline events have been recorded yet.</p>
            ) : (
              <div className="mt-5 divide-y divide-slate-100">
                {timeline.slice(0, 12).map((event) => (
                  <div key={event.id} className="flex gap-4 py-4">
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-ink-950">{event.title}</p>
                        <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400">
                          {event.eventType.replaceAll('-', ' ')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-slate-500">{event.description}</p>
                      <p className="mt-2 text-[10px] text-slate-400">{formatDate(event.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {bands.map((band) => (
              <Card key={band.label} className="p-5">
                <div className="flex items-center justify-between">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${band.style}`}>{band.label}</span>
                  <span className="text-xs font-semibold text-slate-400">{band.range}</span>
                </div>
                <p className="mt-4 text-xs leading-5 text-slate-500">{band.description}</p>
              </Card>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
