import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { emailExposureService } from '../services/emailExposureService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Field from '../components/ui/Field';
import PageHeader from '../components/ui/PageHeader';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailExposure() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadHistory = async () => {
    setLoading(true);
    try {
      const { data } = await emailExposureService.history();
      setHistory(data.checks);
    } catch {
      setError('Email exposure history could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const latest = history[0];
  const providerName = latest?.provider || 'Configured provider';
  useMemo(
    () => history.some((check) => check.exposureCount > 0),
    [history],
  );

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (!consent) {
      setError('Consent is required before the email is sent to the configured provider.');
      return;
    }

    setBusy(true);
    try {
      const { data } = await emailExposureService.check(email.trim(), true);
      setEmail('');
      setConsent(false);
      setMessage(
        data.check.exposureCount > 0
          ? `The provider reported ${data.check.exposureCount} exposure record(s) for ${data.maskedEmail}.`
          : `No exposure records were reported for ${data.maskedEmail}.`,
      );
      await loadHistory();
    } catch (err) {
      setError(err.response?.data?.message || 'The email exposure check could not be completed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Authorized exposure check"
        title="Email exposure"
        description="Check an email with the configured provider only after explicit consent."
      />

      <StatusMessage message={error} type="error" className="mb-5" />
      <StatusMessage message={message} type="success" className="mb-5" />

      <div className="grid gap-5 xl:grid-cols-[1fr_0.85fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <Mail size={20} />
            </span>
            <div>
              <h2 className="font-bold text-white">Run an email check</h2>
              <p className="mt-1 text-xs text-slate-400">The email is sent only to the configured provider.</p>
            </div>
          </div>

          <form onSubmit={submit} className="mt-6 space-y-5">
            <Field
              id="exposure-email"
              label="Email address"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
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
                  I consent to sending this email address to the configured exposure provider.
                  Provider results are not proof of identity theft or account compromise.
                </span>
              </label>
            </div>

            <Button type="submit" variant="brand" loading={busy} className="w-full">
              {busy ? 'Checking provider...' : 'Check email exposure'}
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
              <ShieldCheck size={20} />
            </span>
            <div>
              <h2 className="font-bold text-white">Privacy boundary</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                The server stores a hashed email identifier and masked display value.
                The configured provider receives the email only after consent.
              </p>
            </div>
          </div>
          <div className="mt-6 rounded-xl border border-white/10 bg-[#070c17]/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-400/80">Provider</p>
            <p className="mt-2 text-sm font-bold text-white">{providerName}</p>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Review the provider's privacy policy before using a production provider.
            </p>
          </div>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h2 className="font-bold text-white">Recent checks</h2>
            <p className="mt-1 text-xs text-slate-400">Provider results are stored without the raw email.</p>
          </div>
          <Button variant="secondary" size="sm" onClick={loadHistory} loading={loading}>
            <RefreshCw size={15} /> Refresh
          </Button>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-400">Loading email checks...</div>
        ) : history.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-white">No email checks yet</p>
            <p className="mt-2 text-xs text-slate-400">Run your first consented provider check above.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07]">
            {history.map((check) => (
              <div key={check.id} className="flex flex-col gap-4 px-6 py-5 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                    check.exposureCount > 0
                      ? 'border border-rose-400/30 bg-rose-500/15 text-rose-300'
                      : 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                  }`}>
                    {check.exposureCount > 0 ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{check.maskedEmail}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {check.exposureCount} provider exposure{check.exposureCount === 1 ? '' : 's'} · {check.provider}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{formatDate(check.checkedAt)}</p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  check.exposureCount > 0
                    ? 'border border-rose-400/30 bg-rose-500/15 text-rose-300'
                    : 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                }`}>
                  {check.exposureCount > 0 ? 'Review needed' : 'No records reported'}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </section>
  );
}
