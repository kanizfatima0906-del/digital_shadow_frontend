import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Laptop,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { browserSecurityService } from '../services/browserSecurityService';
import {
  detectBrowserFamily,
  detectSafeRuntimeChecks,
  GUIDED_BROWSER_CHECKS,
} from '../utils/browserPosture';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Field from '../components/ui/Field';
import PageHeader from '../components/ui/PageHeader';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';
import { getRiskStyle } from '../utils/risk';

const statusOptions = [
  { value: 'pass', label: 'Pass', activeClass: 'border-emerald-400/50 bg-emerald-500/25 text-emerald-200 shadow-[0_0_12px_rgba(20,241,217,0.2)]' },
  { value: 'warn', label: 'Needs review', activeClass: 'border-amber-400/50 bg-amber-500/25 text-amber-200' },
  { value: 'fail', label: 'At risk', activeClass: 'border-red-400/50 bg-red-500/25 text-red-200' },
];

const statusBadge = {
  pass: { label: 'Pass', text: 'text-emerald-300', soft: 'border border-emerald-400/30 bg-emerald-500/15' },
  warn: { label: 'Needs review', text: 'text-amber-300', soft: 'border border-amber-400/30 bg-amber-500/15' },
  fail: { label: 'At risk', text: 'text-red-300', soft: 'border border-red-400/35 bg-red-500/20' },
};

function initialGuidedStatuses() {
  return Object.fromEntries(
    GUIDED_BROWSER_CHECKS.map((item) => [item.key, item.defaultStatus]),
  );
}

export default function BrowserSecurity() {
  const [profileName, setProfileName] = useState('Default browser profile');
  const [browserFamily, setBrowserFamily] = useState(() => detectBrowserFamily());
  const [runtimeChecks, setRuntimeChecks] = useState(() => detectSafeRuntimeChecks());
  const [guidedStatuses, setGuidedStatuses] = useState(() => initialGuidedStatuses());
  const [history, setHistory] = useState([]);
  const [latestScanId, setLatestScanId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadHistory = async () => {
    setLoading(true);
    try {
      const { data } = await browserSecurityService.history();
      setHistory(data.checks);
    } catch {
      setError('Browser security history could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const refreshRuntime = () => {
    setBrowserFamily(detectBrowserFamily());
    setRuntimeChecks(detectSafeRuntimeChecks());
    setMessage('Safe browser runtime signals refreshed.');
    setError('');
  };

  const allChecks = useMemo(() => [
    ...runtimeChecks,
    ...GUIDED_BROWSER_CHECKS.map((item) => ({
      key: item.key,
      label: item.label,
      category: item.category,
      status: guidedStatuses[item.key] || item.defaultStatus,
      detail: item.guidance,
    })),
  ], [runtimeChecks, guidedStatuses]);

  const counts = useMemo(() => ({
    pass: allChecks.filter((item) => item.status === 'pass').length,
    warn: allChecks.filter((item) => item.status === 'warn').length,
    fail: allChecks.filter((item) => item.status === 'fail').length,
  }), [allChecks]);

  const submitReview = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!profileName.trim()) {
      setError('Enter a profile name for this browser security check.');
      return;
    }

    setBusy(true);
    try {
      const { data } = await browserSecurityService.check({
        profileName: profileName.trim(),
        browserFamily,
        secureContext: typeof window !== 'undefined' ? Boolean(window.isSecureContext) : false,
        checks: allChecks,
      });
      setLatestScanId(data.scanId);
      setMessage(
        `Browser security review saved (${data.risk.riskLevel} · score ${data.risk.score}/100).`,
      );
      await loadHistory();
    } catch (err) {
      setError(err.response?.data?.message || 'The browser security review could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Client-side hardening"
        title="Browser security"
        description="Inspect safe browser runtime signals and complete a guided hardening review without exposing cookies, tokens, or passwords."
        actions={
          <Button variant="secondary" onClick={refreshRuntime}>
            <RefreshCw size={16} /> Re-check runtime
          </Button>
        }
      />

      <StatusMessage message={error} type="error" className="mb-5" />
      {message && (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-4 sm:flex-row sm:items-center sm:justify-between">
          <StatusMessage message={message} type="success" className="border-0 bg-transparent p-0" />
          {latestScanId && (
            <Link to={`/scan/${latestScanId}`} className="shrink-0">
              <Button variant="secondary" size="sm">
                View report <ArrowRight size={14} />
              </Button>
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <form onSubmit={submitReview} className="space-y-5">
          <Card className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                  <Laptop size={20} />
                </span>
                <div>
                  <h2 className="font-bold text-white">Browser profile & runtime posture</h2>
                  <p className="mt-1 text-xs text-slate-400">Detected browser family: {browserFamily}</p>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <Field
                id="browser-profile-name"
                label="Profile label"
                value={profileName}
                onChange={(event) => setProfileName(event.target.value)}
                placeholder="Default browser profile"
              />
            </div>

            <div className="mt-6 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-400/80">
                Automatic safe runtime checks
              </p>
              {runtimeChecks.map((check) => {
                const badge = statusBadge[check.status] || statusBadge.warn;
                return (
                  <div
                    key={check.key}
                    className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#070c17]/80 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{check.label}</p>
                      <p className="mt-1 text-xs text-slate-400">{check.detail}</p>
                    </div>
                    <span className={`shrink-0 self-start rounded-full px-3 py-1 text-xs font-semibold sm:self-center ${badge.soft} ${badge.text}`}>
                      {badge.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-violet-400/30 bg-violet-500/15 text-violet-300">
                <Shield size={20} />
              </span>
              <div>
                <h2 className="font-bold text-white">Guided hardening checklist</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Verify each browser privacy setting manually and record its current state.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {GUIDED_BROWSER_CHECKS.map((item) => {
                const current = guidedStatuses[item.key] || item.defaultStatus;
                return (
                  <div key={item.key} className="rounded-xl border border-white/10 bg-[#070c17]/80 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{item.label}</p>
                        <p className="mt-1 text-xs leading-5 text-slate-400">{item.guidance}</p>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        {statusOptions.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setGuidedStatuses((prev) => ({ ...prev, [item.key]: option.value }))}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                              current === option.value
                                ? option.activeClass
                                : 'border-white/12 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <Button type="submit" variant="brand" loading={busy} className="w-full">
                {busy ? 'Saving browser posture...' : 'Save browser security review'}
              </Button>
            </div>
          </Card>
        </form>

        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h2 className="font-bold text-white">Safe inspection boundary</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Digital Shadow never reads browser cookies, saved passwords, authentication tokens, or browsing history.
                  Only sanitized check outcomes and your chosen profile label are stored to track changes over time.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-bold text-white">Current review summary</h2>
            <p className="mt-1 text-xs text-slate-400">Combined runtime and guided checklist counts.</p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/15 p-4 text-center">
                <p className="text-2xl font-bold text-emerald-300">{counts.pass}</p>
                <p className="mt-1 text-xs font-semibold text-emerald-300">Passed</p>
              </div>
              <div className="rounded-xl border border-amber-400/25 bg-amber-500/15 p-4 text-center">
                <p className="text-2xl font-bold text-amber-300">{counts.warn}</p>
                <p className="mt-1 text-xs font-semibold text-amber-300">Review</p>
              </div>
              <div className="rounded-xl border border-red-400/30 bg-red-500/20 p-4 text-center">
                <p className="text-2xl font-bold text-red-300">{counts.fail}</p>
                <p className="mt-1 text-xs font-semibold text-red-300">At risk</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-400">
              Saving repeats for the same profile label updates its monitored source and raises alerts when new browser risks appear.
            </p>
          </Card>
        </div>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h2 className="font-bold text-white">Recent browser security reviews</h2>
            <p className="mt-1 text-xs text-slate-400">Tracked as monitored sources with change detection.</p>
          </div>
          <Button variant="secondary" size="sm" onClick={loadHistory} loading={loading}>
            <RefreshCw size={15} /> Refresh
          </Button>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-400">Loading browser security history...</div>
        ) : history.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-white">No browser security reviews yet</p>
            <p className="mt-2 text-xs text-slate-400">Complete the guided checklist above to record your baseline.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07]">
            {history.map((check) => {
              const risk = getRiskStyle(check.riskLevel);
              return (
                <div key={check.id} className="flex flex-col gap-4 px-6 py-5 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${risk.soft} ${risk.text}`}>
                      {check.failedCount > 0 ? <ShieldAlert size={18} /> : check.warningCount > 0 ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">{check.profileName}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {check.browserFamily} · {check.passedCount} passed · {check.warningCount} review · {check.failedCount} at risk
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{formatDate(check.checkedAt)}</p>
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${risk.soft} ${risk.text}`}>
                    {check.riskLevel} ({check.score}/100)
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </section>
  );
}
