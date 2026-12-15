import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { urlSafetyService } from '../services/urlSafetyService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Field from '../components/ui/Field';
import PageHeader from '../components/ui/PageHeader';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';

const riskStyles = {
  safe: { label: 'No known threat', text: 'text-emerald-300', soft: 'border border-emerald-400/30 bg-emerald-500/15' },
  suspicious: { label: 'Suspicious', text: 'text-amber-300', soft: 'border border-amber-400/30 bg-amber-500/15' },
  malicious: { label: 'Malicious', text: 'text-red-300', soft: 'border border-red-400/35 bg-red-500/20' },
};

export default function UrlSafety() {
  const [url, setUrl] = useState('');
  const [consent, setConsent] = useState(false);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadHistory = async () => {
    setLoading(true);
    try {
      const { data } = await urlSafetyService.history();
      setHistory(data.checks);
    } catch {
      setError('URL safety history could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const latest = history[0];
  const providerName = latest?.provider || 'Configured provider';
  const unsafeCount = useMemo(
    () => history.filter((check) => check.riskLevel !== 'safe').length,
    [history],
  );

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!url.trim()) {
      setError('Enter a URL to check.');
      return;
    }
    if (!consent) {
      setError('Consent is required before the URL is sent to the configured provider.');
      return;
    }

    setBusy(true);
    try {
      const { data } = await urlSafetyService.check(url.trim(), true);
      setUrl('');
      setConsent(false);
      const style = riskStyles[data.check.riskLevel] || riskStyles.suspicious;
      setMessage(
        data.check.riskLevel === 'safe'
          ? `No known threat was reported for ${data.normalizedHost}.`
          : `The provider marked ${data.normalizedHost} as ${style.label.toLowerCase()}.`,
      );
      await loadHistory();
    } catch (err) {
      setError(err.response?.data?.message || 'The URL safety check could not be completed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Authorized reputation check"
        title="URL safety"
        description="Check a public HTTP or HTTPS URL with the configured reputation provider."
      />

      <StatusMessage message={error} type="error" className="mb-5" />
      <StatusMessage message={message} type="success" className="mb-5" />

      <div className="grid gap-5 xl:grid-cols-[1fr_0.85fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <Globe2 size={20} />
            </span>
            <div>
              <h2 className="font-bold text-white">Check a URL</h2>
              <p className="mt-1 text-xs text-slate-400">Private and localhost addresses are rejected.</p>
            </div>
          </div>

          <form onSubmit={submit} className="mt-6 space-y-5">
            <Field
              id="url-safety-input"
              label="URL"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com"
            />

            <div className="rounded-xl border border-rose-400/25 bg-rose-500/[0.08] p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#050811] accent-cyan-400"
                />
                <span className="text-xs leading-5 text-slate-300">
                  I consent to sending a sanitized URL to the configured reputation provider.
                  Query values are redacted and credentials are rejected.
                </span>
              </label>
            </div>

            <Button type="submit" variant="brand" loading={busy} className="w-full">
              {busy ? 'Checking provider...' : 'Check URL safety'}
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
              <ShieldCheck size={20} />
            </span>
            <div>
              <h2 className="font-bold text-white">Safety boundary</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Private IPs, localhost, credentials, fragments, and query values are rejected or redacted.
                The server stores only a URL hash and normalized host.
              </p>
            </div>
          </div>
          <div className="mt-6 rounded-xl border border-white/10 bg-[#070c17]/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-400/80">Provider</p>
            <p className="mt-2 text-sm font-bold text-white">{providerName}</p>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Provider results are signals for review, not a guarantee that a URL is safe.
            </p>
          </div>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h2 className="font-bold text-white">Recent checks</h2>
            <p className="mt-1 text-xs text-slate-400">{unsafeCount} non-safe result{unsafeCount === 1 ? '' : 's'} in history.</p>
          </div>
          <Button variant="secondary" size="sm" onClick={loadHistory} loading={loading}>
            <RefreshCw size={15} /> Refresh
          </Button>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-400">Loading URL checks...</div>
        ) : history.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-white">No URL checks yet</p>
            <p className="mt-2 text-xs text-slate-400">Run your first consented reputation check above.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07]">
            {history.map((check) => {
              const style = riskStyles[check.riskLevel] || riskStyles.suspicious;
              return (
                <div key={check.id} className="flex flex-col gap-4 px-6 py-5 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${style.soft} ${style.text}`}>
                      {check.riskLevel === 'safe' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                    </span>
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-bold text-white">
                        <ExternalLink size={14} className="text-cyan-400" /> {check.normalizedHost}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {style.label} · {check.provider}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{formatDate(check.checkedAt)}</p>
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style.soft} ${style.text}`}>
                    {style.label}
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
