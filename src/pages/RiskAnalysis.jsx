import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Download,
  FileSearch,
  RefreshCw,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { scanService } from '../services/scanService';
import { dashboardService } from '../services/dashboardService';
import { timelineService } from '../services/timelineService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import ScoreGauge from '../components/ui/ScoreGauge';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';
import { getRiskStyle } from '../utils/risk';
import { triggerBlobDownload } from '../utils/reportExport';

const categoryLabels = {
  email: 'Email addresses',
  phone: 'Phone numbers',
  'aadhaar-like': 'Aadhaar-like numbers',
  'api-key-like': 'Secret-like values',
  'credential-label': 'Credential labels',
  'email-exposure': 'Email exposure',
  'url-safety': 'URL reputation',
  'browser-security': 'Browser security',
};

const bands = [
  { label: 'Low', range: '0–25', description: 'Few or low-weight potential patterns.', style: 'border border-emerald-400/25 text-emerald-300 bg-emerald-500/15' },
  { label: 'Moderate', range: '26–50', description: 'A meaningful set of likely exposure patterns.', style: 'border border-amber-400/25 text-amber-300 bg-amber-500/15' },
  { label: 'High', range: '51–75', description: 'Multiple or more sensitive likely patterns.', style: 'border border-rose-400/25 text-rose-300 bg-rose-500/15' },
  { label: 'Critical', range: '76–100', description: 'A high concentration of sensitive patterns.', style: 'border border-red-400/35 text-red-300 bg-red-500/20' },
];

function average(values) {
  if (!values.length) return null;
  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

export default function RiskAnalysis() {
  const navigate = useNavigate();
  const [scans, setScans] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [timelineEventType, setTimelineEventType] = useState('');
  const [timelineSeverity, setTimelineSeverity] = useState('');
  const [loading, setLoading] = useState(true);
  const [exportingFormat, setExportingFormat] = useState('');
  const [error, setError] = useState('');

  const loadTimeline = async (eventType = timelineEventType, severity = timelineSeverity) => {
    try {
      const params = { limit: 100 };
      if (eventType) params.eventType = eventType;
      if (severity) params.severity = severity;
      const { data } = await timelineService.list(params);
      setTimeline(data.events);
    } catch {
      setError('Timeline events could not be loaded.');
    }
  };

  const loadRisk = async () => {
    setLoading(true);
    setError('');
    try {
      const timelineParams = { limit: 100 };
      if (timelineEventType) timelineParams.eventType = timelineEventType;
      if (timelineSeverity) timelineParams.severity = timelineSeverity;
      const [scanResult, timelineResult] = await Promise.all([
        scanService.list(),
        timelineService.list(timelineParams),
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

  const handleExportWorkspace = async (format) => {
    setExportingFormat(format);
    setError('');
    try {
      const { data } = await dashboardService.exportReport(format);
      triggerBlobDownload(
        data,
        `digital-shadow-workspace-report.${format}`,
        format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json',
      );
    } catch {
      setError('The masked workspace report could not be exported.');
    } finally {
      setExportingFormat('');
    }
  };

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
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleExportWorkspace('csv')}
              loading={exportingFormat === 'csv'}
            >
              <Download size={15} /> Export CSV
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleExportWorkspace('json')}
              loading={exportingFormat === 'json'}
            >
              <Download size={15} /> Export JSON
            </Button>
            <Button variant="secondary" onClick={loadRisk} loading={loading}>
              <RefreshCw size={16} /> Refresh
            </Button>
          </div>
        }
      />

      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-400/35 bg-red-500/15 p-4">
          <StatusMessage message={error} type="error" className="border-0 bg-transparent p-0" />
          <Button variant="secondary" size="sm" onClick={loadRisk} loading={loading}>
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Card key={item} className="h-40 animate-pulse p-6">
              <div className="h-3 w-24 rounded bg-white/10" />
              <div className="mt-5 h-9 w-16 rounded bg-white/10" />
            </Card>
          ))}
        </div>
      ) : scoredScans.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
            <BarChart3 size={23} />
          </span>
          <h3 className="mt-5 text-lg font-bold text-white">No risk scores available yet</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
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
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-400">Latest score</p>
                  <p className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-white">
                    {latest.RiskAssessment.score}
                  </p>
                  <p className={`mt-2 text-xs font-semibold ${latestRisk.text}`}>
                    {latest.RiskAssessment.riskLevel}
                  </p>
                </div>
                <ScoreGauge
                  score={latest.RiskAssessment.score}
                  level={latest.RiskAssessment.riskLevel}
                  size={74}
                />
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">Unresolved findings</p>
                  <p className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-white">{unresolvedCount}</p>
                  <p className="mt-2 text-xs text-slate-400">{resolvedCount} resolved in latest review</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                  <FileSearch size={20} />
                </span>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">Average score</p>
                  <p className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-white">{averageScore}</p>
                  <p className="mt-2 text-xs text-slate-400">Across {scoredScans.length} scored review{scoredScans.length === 1 ? '' : 's'}</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                  <BarChart3 size={20} />
                </span>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">Highest score</p>
                  <p className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-white">{highestScore}</p>
                  <p className="mt-2 text-xs text-slate-400">Peak recorded in this workspace</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-rose-400/30 bg-rose-500/15 text-rose-300">
                  <TriangleAlert size={20} />
                </span>
              </div>
            </Card>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
            <Card className="overflow-hidden p-6">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-cyan-400/70 via-blue-400/35 to-violet-500/60" />
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-white">Risk trend</h3>
                  <p className="mt-1 text-xs text-slate-400">Latest {trend.length} scored reviews</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${latestRisk.soft} ${latestRisk.text}`}>
                  {latest.RiskAssessment.riskLevel}
                </span>
              </div>

              {(() => {
                const width = 560;
                const height = 180;
                const padX = 24;
                const padY = 20;
                const innerW = width - padX * 2;
                const innerH = height - padY * 2;
                const points = trend.map((scan, index) => {
                  const x = trend.length === 1
                    ? width / 2
                    : padX + (index / (trend.length - 1)) * innerW;
                  const ratio = Math.min(1, Math.max(0, scan.RiskAssessment.score / trendMax));
                  const y = padY + innerH * (1 - ratio);
                  return { x, y, scan };
                });
                const linePath = points
                  .map((pt, index) => `${index === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
                  .join(' ');
                const areaPath = points.length > 1
                  ? `${linePath} L ${points.at(-1).x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`
                  : '';

                return (
                  <div className="mt-6">
                    <div className="relative h-48 w-full">
                      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="riskTrendArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="rgba(20, 241, 217, 0.32)" />
                            <stop offset="100%" stopColor="rgba(20, 241, 217, 0)" />
                          </linearGradient>
                          <linearGradient id="riskTrendLine" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#14f1d9" />
                            <stop offset="55%" stopColor="#22d3ee" />
                            <stop offset="100%" stopColor="#a78bfa" />
                          </linearGradient>
                        </defs>
                        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                          const y = padY + innerH * tick;
                          return (
                            <line
                              key={tick}
                              x1={padX}
                              y1={y}
                              x2={width - padX}
                              y2={y}
                              stroke="rgba(148, 163, 184, 0.12)"
                              strokeDasharray="4 4"
                            />
                          );
                        })}
                        {areaPath && <path d={areaPath} fill="url(#riskTrendArea)" />}
                        {points.length > 1 && (
                          <path
                            d={linePath}
                            fill="none"
                            stroke="url(#riskTrendLine)"
                            strokeWidth="2.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ filter: 'drop-shadow(0 0 8px rgba(34, 211, 238, 0.45))' }}
                          />
                        )}
                        {points.map(({ x, y, scan }) => (
                          <g
                            key={scan.id}
                            role="link"
                            tabIndex={0}
                            onClick={() => navigate(`/scan/${scan.id}`)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter' || event.key === ' ') navigate(`/scan/${scan.id}`);
                            }}
                            className="cursor-pointer"
                          >
                            <title>{`${scan.fileName}: ${scan.RiskAssessment.score}`}</title>
                            <circle
                              cx={x}
                              cy={y}
                              r="7"
                              fill="rgba(20, 241, 217, 0.18)"
                            />
                            <circle
                              cx={x}
                              cy={y}
                              r="3.75"
                              fill="#14f1d9"
                              stroke="#050811"
                              strokeWidth="1.5"
                            />
                          </g>
                        ))}
                      </svg>
                    </div>
                  </div>
                );
              })()}

              <div className="mt-3 flex justify-between text-[10px] text-slate-400">
                <span>{trend.length ? formatDate(trend[0].scannedAt) : ''}</span>
                <span>{trend.length ? formatDate(trend.at(-1).scannedAt) : ''}</span>
              </div>
            </Card>

            <Card className="p-6">
              <div>
                <h3 className="font-bold text-white">Category patterns</h3>
                <p className="mt-1 text-xs text-slate-400">How often each category appears across scored reviews.</p>
              </div>
              {categoryCounts.length === 0 ? (
                <p className="mt-5 text-sm text-slate-400">No category details are available.</p>
              ) : (
                <div className="mt-5 space-y-4">
                  {categoryCounts.map(([category, count]) => {
                    const width = Math.max(8, (count / scoredScans.length) * 100);
                    return (
                      <div key={category}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-white">
                            {categoryLabels[category] || category}
                          </span>
                          <span className="text-slate-400">{count} review{count === 1 ? '' : 's'}</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" style={{ width: `${width}%` }} />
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
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h3 className="font-bold text-white">How this score is calculated</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  The score adds each masked finding’s severity multiplied by its confidence, capped at 100.
                  It is a rule-based estimate for review—not proof that a leak occurred.
                </p>
              </div>
            </div>
          </Card>

          <Card className="mt-5 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-bold text-white">Continuous timeline</h3>
                <p className="mt-1 text-xs text-slate-400">Scans, alerts, actions, and scheduled reminders.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={timelineEventType}
                  onChange={(event) => {
                    const nextType = event.target.value;
                    setTimelineEventType(nextType);
                    loadTimeline(nextType, timelineSeverity);
                  }}
                  aria-label="Filter timeline by event type"
                  className="h-9 rounded-lg border border-white/12 bg-[#070c17] px-2.5 text-xs font-medium text-slate-200 outline-none focus:border-cyan-400/70"
                >
                  <option value="">All event types</option>
                  <option value="scan-completed">Scan completed</option>
                  <option value="alert-created">Alert created</option>
                  <option value="alert-status-changed">Alert updated</option>
                  <option value="finding-status-changed">Finding updated</option>
                  <option value="action-completed">Action completed</option>
                  <option value="scheduled-check-due">Scheduled check due</option>
                </select>
                <select
                  value={timelineSeverity}
                  onChange={(event) => {
                    const nextSeverity = event.target.value;
                    setTimelineSeverity(nextSeverity);
                    loadTimeline(timelineEventType, nextSeverity);
                  }}
                  aria-label="Filter timeline by severity"
                  className="h-9 rounded-lg border border-white/12 bg-[#070c17] px-2.5 text-xs font-medium text-slate-200 outline-none focus:border-cyan-400/70"
                >
                  <option value="">All severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-slate-300">
                  {timeline.length} events
                </span>
              </div>
            </div>
            {timeline.length === 0 ? (
              <p className="mt-5 text-sm text-slate-400">No timeline events have been recorded yet.</p>
            ) : (
              <div className="mt-5 divide-y divide-white/[0.07]">
                {timeline.slice(0, 12).map((event) => (
                  <div key={event.id} className="flex gap-4 py-4">
                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-white">{event.title}</p>
                        <span className="text-[10px] uppercase tracking-[0.12em] text-cyan-400/70">
                          {event.eventType.replaceAll('-', ' ')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-slate-400">{event.description}</p>
                      <p className="mt-2 text-[10px] text-slate-500">{formatDate(event.createdAt)}</p>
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
                <p className="mt-4 text-xs leading-5 text-slate-400">{band.description}</p>
              </Card>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
