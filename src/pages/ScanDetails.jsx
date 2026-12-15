import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Download,
  FileSearch,
  GitCompareArrows,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { scanService } from '../services/scanService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import ScoreGauge from '../components/ui/ScoreGauge';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';
import { getRiskStyle } from '../utils/risk';
import { triggerBlobDownload } from '../utils/reportExport';

const categoryLabels = {
  email: 'Email address',
  phone: 'Phone number',
  'aadhaar-like': 'Aadhaar-like number',
  'api-key-like': 'Secret-like value',
  'credential-label': 'Credential label',
  'email-exposure': 'Email exposure',
  'url-safety': 'URL reputation',
  'browser-security': 'Browser security',
};

export default function ScanDetails() {
  const { scanId } = useParams();
  const [scan, setScan] = useState(null);
  const [history, setHistory] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [previousId, setPreviousId] = useState('');
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [exportingFormat, setExportingFormat] = useState('');
  const [updatingFindingId, setUpdatingFindingId] = useState('');
  const [error, setError] = useState('');

  const loadScan = async () => {
    setLoading(true);
    setError('');
    try {
      const [detailResult, historyResult] = await Promise.all([
        scanService.get(scanId),
        scanService.list(),
      ]);
      setScan(detailResult.data.scan);
      setHistory(historyResult.data.scans);
      setPreviousId('');
      setComparison(null);
    } catch {
      setError('This scan could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScan();
  }, [scanId]);

  const previousScans = useMemo(
    () => history.filter((item) => item.id !== scanId),
    [history, scanId],
  );

  const compare = async () => {
    if (!previousId) return;
    setComparing(true);
    setError('');
    try {
      const { data } = await scanService.compare(scanId, previousId);
      setComparison(data);
    } catch {
      setError('The selected scans could not be compared.');
    } finally {
      setComparing(false);
    }
  };

  const updateFindingStatus = async (finding, status) => {
    if (finding.status === status) return;
    const previousStatus = finding.status || 'open';
    setUpdatingFindingId(finding.id);
    setError('');
    setScan((current) => ({
      ...current,
      Findings: current.Findings.map((item) =>
        item.id === finding.id ? { ...item, status } : item,
      ),
    }));
    try {
      await scanService.updateFindingStatus(finding.id, status);
    } catch {
      setScan((current) => ({
        ...current,
        Findings: current.Findings.map((item) =>
          item.id === finding.id ? { ...item, status: previousStatus } : item,
        ),
      }));
      setError('The finding status could not be updated.');
    } finally {
      setUpdatingFindingId('');
    }
  };

  const handleExport = async (format) => {
    setExportingFormat(format);
    setError('');
    try {
      const { data } = await scanService.exportReport(scanId, format);
      const shortId = String(scanId).slice(0, 8);
      triggerBlobDownload(
        data,
        `digital-shadow-scan-${shortId}.${format}`,
        format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json',
      );
    } catch {
      setError('The masked scan report could not be exported.');
    } finally {
      setExportingFormat('');
    }
  };

  if (loading) {
    return (
      <section>
        <Card className="h-64 animate-pulse p-7">
          <div className="h-3 w-28 rounded bg-white/10" />
          <div className="mt-5 h-8 w-2/3 rounded bg-white/10" />
          <div className="mt-4 h-3 w-1/2 rounded bg-white/10" />
        </Card>
      </section>
    );
  }

  if (!scan) {
    return (
      <section>
        <StatusMessage message={error || 'Scan not found.'} type="error" />
        <Link to="/history" className="mt-5 inline-block">
          <Button variant="secondary"><ArrowLeft size={16} /> Back to history</Button>
        </Link>
      </section>
    );
  }

  const risk = getRiskStyle(scan.RiskAssessment?.riskLevel);
  const findings = scan.Findings || [];
  const recommendations = scan.Recommendations || [];

  return (
    <section>
      <Link to="/history" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-cyan-300">
        <ArrowLeft size={15} /> Back to history
      </Link>
      <PageHeader
        eyebrow="Masked scan report"
        title={scan.fileName}
        description={
          scan.sourceType === 'email-exposure'
            ? 'Email exposure check via configured provider. Raw email values are not stored.'
            : scan.sourceType === 'url-safety'
              ? 'URL reputation check via configured provider. Query values and credentials are excluded.'
              : scan.sourceType === 'browser-security'
                ? 'Client-side browser runtime and guided hardening review. Cookies and tokens are never collected.'
                : `${scan.fileType.toUpperCase()} file reviewed locally. Raw content and matched values are not shown.`
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleExport('csv')}
              loading={exportingFormat === 'csv'}
            >
              <Download size={15} /> CSV
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleExport('json')}
              loading={exportingFormat === 'json'}
            >
              <Download size={15} /> JSON
            </Button>
            <Button variant="secondary" onClick={loadScan} loading={loading}>
              <RefreshCw size={16} /> Refresh
            </Button>
          </div>
        }
      />

      {error && <StatusMessage message={error} type="error" className="mb-5" />}

      <div className="grid gap-5 xl:grid-cols-[0.7fr_1.3fr]">
        <div className="grid gap-5">
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-400">Risk score</p>
                <p className="mt-2 text-4xl font-bold tracking-[-0.04em] text-white">
                  {scan.RiskAssessment?.score ?? '—'}
                </p>
              </div>
              <ScoreGauge
                score={scan.RiskAssessment?.score}
                level={scan.RiskAssessment?.riskLevel}
                size={84}
              />
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full ${risk.bar}`}
                style={{ width: `${Math.min(scan.RiskAssessment?.score || 0, 100)}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-slate-400">Rule-based estimate</span>
              <span className={`font-semibold ${risk.text}`}>
                {scan.RiskAssessment?.riskLevel || 'Not scored'}
              </span>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-bold text-white">Scan information</h3>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-400">
                  <CalendarDays size={15} /> Reviewed
                </dt>
                <dd className="text-right font-semibold text-white">{formatDate(scan.scannedAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-400">
                  <FileSearch size={15} /> File type
                </dt>
                <dd className="font-semibold uppercase text-cyan-300">{scan.fileType}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-400">
                  <LockKeyhole size={15} /> Findings
                </dt>
                <dd className="font-semibold text-white">{findings.length} masked</dd>
              </div>
            </dl>
          </Card>
        </div>

        <Card className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-bold text-white">Risk explanation</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {scan.RiskAssessment?.explanation || 'No risk explanation was stored.'}
              </p>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <ShieldCheck size={19} />
            </span>
          </div>
          <div className="mt-6 rounded-xl border border-rose-400/25 bg-rose-500/10 p-4 text-xs leading-5 text-slate-300">
            These findings are potential exposures, not confirmed leaks. Review the original document context before taking action.
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white">Masked findings</h3>
              <p className="mt-1 text-xs text-slate-400">Raw values are intentionally unavailable.</p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-slate-300">
              {findings.length}
            </span>
          </div>

          {findings.length === 0 ? (
            <p className="mt-6 rounded-xl border border-white/10 bg-[#070c17] p-5 text-sm text-slate-400">
              No supported potential patterns were detected.
            </p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {findings.map((finding) => (
                <div key={finding.id} className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#070c17]/80 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {categoryLabels[finding.category] || finding.category}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {Math.round(finding.confidence * 100)}% confidence
                      </p>
                    </div>
                    <code className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-200">
                      {finding.maskedValue}
                    </code>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                      {finding.status || 'open'}
                    </span>
                    <select
                      value={finding.status || 'open'}
                      disabled={updatingFindingId === finding.id}
                      onChange={(event) => updateFindingStatus(finding, event.target.value)}
                      className="h-9 rounded-lg border border-white/12 bg-[#0b1220] px-2 text-xs text-slate-200 outline-none focus:border-cyan-400/70"
                      aria-label={`Update status for ${categoryLabels[finding.category] || finding.category}`}
                    >
                      <option value="open">Open</option>
                      <option value="resolved">Resolved</option>
                      <option value="dismissed">Dismissed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
              <Sparkles size={19} />
            </span>
            <div>
              <h3 className="font-bold text-white">Recommendations</h3>
              <p className="mt-1 text-xs text-slate-400">Generated from masked metadata.</p>
            </div>
          </div>
          {recommendations.length === 0 ? (
            <p className="mt-5 text-sm leading-6 text-slate-400">No recommendations were generated for this review.</p>
          ) : (
            <div className="mt-5 space-y-3">
              {recommendations.map((item) => (
                <div key={item.id} className="rounded-xl border border-white/10 bg-[#070c17]/80 p-4">
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-2 text-xs leading-5 text-slate-400">{item.description}</p>
                  <span className="mt-3 inline-block rounded-full border border-violet-400/25 bg-violet-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-violet-300">
                    {item.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {previousScans.length > 0 && (
        <Card className="mt-5 p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h3 className="flex items-center gap-2 font-bold text-white">
                <GitCompareArrows size={19} className="text-cyan-400" /> Compare scans
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Compare this review with an earlier scan belonging to your account.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={previousId}
                onChange={(event) => setPreviousId(event.target.value)}
                className="h-11 rounded-xl border border-white/12 bg-[#070c17] px-3 text-sm text-slate-200 outline-none focus:border-cyan-400/70 focus:ring-4 focus:ring-cyan-500/15"
              >
                <option value="">Choose previous scan</option>
                {previousScans.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.fileName} · {formatDate(item.scannedAt)}
                  </option>
                ))}
              </select>
              <Button variant="secondary" onClick={compare} disabled={!previousId} loading={comparing}>
                Compare <ChevronRight size={16} />
              </Button>
            </div>
          </div>

          {comparison && (
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-[#070c17] p-4">
                <p className="text-xs text-slate-400">Current score</p>
                <p className="mt-1 text-xl font-bold text-white">{comparison.current.score}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#070c17] p-4">
                <p className="text-xs text-slate-400">Previous score</p>
                <p className="mt-1 text-xl font-bold text-white">{comparison.previous.score}</p>
              </div>
              <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/15 p-4">
                <p className="text-xs text-cyan-300">Score change</p>
                <p className="mt-1 text-xl font-bold text-white">
                  {comparison.scoreChange > 0 ? '+' : ''}{comparison.scoreChange}
                </p>
              </div>
            </div>
          )}
        </Card>
      )}
    </section>
  );
}
