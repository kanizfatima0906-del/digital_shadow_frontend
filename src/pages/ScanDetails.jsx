import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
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
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';
import { getRiskStyle } from '../utils/risk';

const categoryLabels = {
  email: 'Email address',
  phone: 'Phone number',
  'aadhaar-like': 'Aadhaar-like number',
  'api-key-like': 'Secret-like value',
  'credential-label': 'Credential label',
};

export default function ScanDetails() {
  const { scanId } = useParams();
  const [scan, setScan] = useState(null);
  const [history, setHistory] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [previousId, setPreviousId] = useState('');
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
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

  if (loading) {
    return (
      <section>
        <Card className="h-64 animate-pulse p-7">
          <div className="h-3 w-28 rounded bg-slate-100" />
          <div className="mt-5 h-8 w-2/3 rounded bg-slate-100" />
          <div className="mt-4 h-3 w-1/2 rounded bg-slate-100" />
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
      <Link to="/history" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-ink-950">
        <ArrowLeft size={15} /> Back to history
      </Link>
      <PageHeader
        eyebrow="Masked scan report"
        title={scan.fileName}
        description={`${scan.fileType.toUpperCase()} file reviewed locally. Raw content and matched values are not shown.`}
        actions={
          <Button variant="secondary" onClick={loadScan} loading={loading}>
            <RefreshCw size={16} /> Refresh
          </Button>
        }
      />

      {error && <StatusMessage message={error} type="error" className="mb-5" />}

      <div className="grid gap-5 xl:grid-cols-[0.7fr_1.3fr]">
        <div className="grid gap-5">
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Risk score</p>
                <p className="mt-2 text-4xl font-bold tracking-[-0.04em] text-ink-950">
                  {scan.RiskAssessment?.score ?? '—'}
                </p>
              </div>
              <span className={`grid h-12 w-12 place-items-center rounded-2xl ${risk.soft} ${risk.text}`}>
                <ShieldCheck size={23} />
              </span>
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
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
            <h3 className="font-bold text-ink-950">Scan information</h3>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-500">
                  <CalendarDays size={15} /> Reviewed
                </dt>
                <dd className="text-right font-semibold text-ink-950">{formatDate(scan.scannedAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-500">
                  <FileSearch size={15} /> File type
                </dt>
                <dd className="font-semibold uppercase text-ink-950">{scan.fileType}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-500">
                  <LockKeyhole size={15} /> Findings
                </dt>
                <dd className="font-semibold text-ink-950">{findings.length} masked</dd>
              </div>
            </dl>
          </Card>
        </div>

        <Card className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-bold text-ink-950">Risk explanation</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {scan.RiskAssessment?.explanation || 'No risk explanation was stored.'}
              </p>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-600">
              <ShieldCheck size={19} />
            </span>
          </div>
          <div className="mt-6 rounded-xl border border-coral-100 bg-coral-100/40 p-4 text-xs leading-5 text-slate-600">
            These findings are potential exposures, not confirmed leaks. Review the original document context before taking action.
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-ink-950">Masked findings</h3>
              <p className="mt-1 text-xs text-slate-400">Raw values are intentionally unavailable.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
              {findings.length}
            </span>
          </div>

          {findings.length === 0 ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
              No supported potential patterns were detected.
            </p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {findings.map((finding) => (
                <div key={finding.id} className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4">
                  <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-950">
                      {categoryLabels[finding.category] || finding.category}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {Math.round(finding.confidence * 100)}% confidence
                    </p>
                  </div>
                  <code className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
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
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs text-ink-950 outline-none focus:border-brand-500"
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
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint-100 text-emerald-700">
              <Sparkles size={19} />
            </span>
            <div>
              <h3 className="font-bold text-ink-950">Recommendations</h3>
              <p className="mt-1 text-xs text-slate-400">Generated from masked metadata.</p>
            </div>
          </div>
          {recommendations.length === 0 ? (
            <p className="mt-5 text-sm leading-6 text-slate-500">No recommendations were generated for this review.</p>
          ) : (
            <div className="mt-5 space-y-3">
              {recommendations.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-100 p-4">
                  <p className="text-sm font-semibold text-ink-950">{item.title}</p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">{item.description}</p>
                  <span className="mt-3 inline-block rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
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
              <h3 className="flex items-center gap-2 font-bold text-ink-950">
                <GitCompareArrows size={19} className="text-brand-600" /> Compare scans
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Compare this review with an earlier scan belonging to your account.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={previousId}
                onChange={(event) => setPreviousId(event.target.value)}
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink-950 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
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
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-400">Current score</p>
                <p className="mt-1 text-xl font-bold text-ink-950">{comparison.current.score}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-400">Previous score</p>
                <p className="mt-1 text-xl font-bold text-ink-950">{comparison.previous.score}</p>
              </div>
              <div className="rounded-xl bg-brand-100/60 p-4">
                <p className="text-xs text-brand-600">Score change</p>
                <p className="mt-1 text-xl font-bold text-ink-950">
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
