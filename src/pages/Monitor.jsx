import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  FileLock2,
  LoaderCircle,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { monitorService } from '../services/monitorService';
import { schedulerService } from '../services/schedulerService';
import { readSelectedFile } from '../scanner/fileReader';
import { detectPatterns } from '../scanner/patternDetector';
import FilePicker from '../components/scanner/FilePicker';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Field from '../components/ui/Field';
import PageHeader from '../components/ui/PageHeader';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';
import { getFileExtension, validateSelectedFile } from '../utils/scanValidation';
import { getLocalSourceIdentifier } from '../utils/sourceIdentity';

const intervalOptions = [
  { value: 24, label: 'Every 24h (Daily)' },
  { value: 168, label: 'Every 7 days (Weekly)' },
  { value: 336, label: 'Every 14 days' },
  { value: 720, label: 'Every 30 days' },
];

const sourceTypeLabels = {
  'local-file': 'Local file',
  'email-exposure': 'Email exposure',
  'url-safety': 'URL safety',
  'browser-security': 'Browser security',
};

export default function Monitor() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sources, setSources] = useState([]);
  const [schedulerStatus, setSchedulerStatus] = useState(null);
  const [sourceName, setSourceName] = useState('');
  const [sourceFile, setSourceFile] = useState(null);
  const [recheckSourceId, setRecheckSourceId] = useState('');
  const [recheckFile, setRecheckFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [runningDue, setRunningDue] = useState(false);
  const [stage, setStage] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadSources = async () => {
    setLoading(true);
    setError('');
    try {
      const [sourcesRes, schedulerRes] = await Promise.allSettled([
        monitorService.list(),
        schedulerService.status(),
      ]);
      if (sourcesRes.status === 'fulfilled') {
        const loaded = sourcesRes.value.data.sources;
        setSources(loaded);
        const firstLocal = loaded.find((item) => item.sourceType === 'local-file');
        if (!recheckSourceId && firstLocal) {
          setRecheckSourceId(firstLocal.id);
        }
      } else {
        throw new Error('Failed to load sources');
      }
      if (schedulerRes.status === 'fulfilled') {
        setSchedulerStatus(schedulerRes.value.data);
      }
    } catch {
      setError('Monitored sources could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSources();
  }, []);

  const localSources = useMemo(
    () => sources.filter((source) => source.sourceType === 'local-file'),
    [sources],
  );

  const selectedSource = useMemo(
    () => localSources.find((source) => source.id === recheckSourceId),
    [localSources, recheckSourceId],
  );

  const analyzeFile = async (file) => {
    const validationError = validateSelectedFile(file);
    if (validationError) throw new Error(validationError);
    const text = await readSelectedFile(file);
    return detectPatterns(text);
  };

  const createAndCheck = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!sourceName.trim()) {
      setError('Enter a name for this monitored source.');
      return;
    }
    const validationError = validateSelectedFile(sourceFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    setStage('Reading file locally');
    try {
      const findings = await analyzeFile(sourceFile);
      setStage('Creating monitored source');
      const sourceIdentifier = getLocalSourceIdentifier(sourceFile, user.id);
      const { data } = await monitorService.create({
        sourceType: 'local-file',
        sourceIdentifier,
        displayName: sourceName.trim(),
      });
      setStage('Saving first review');
      const recheck = await monitorService.recheck(data.source.id, {
        fileName: sourceFile.name,
        fileType: getFileExtension(sourceFile.name),
        findings,
      });
      setMessage('Monitored source created and checked.');
      await loadSources();
      navigate(`/scan/${recheck.data.scanId}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'The source could not be created.');
    } finally {
      setBusy(false);
      setStage('');
    }
  };

  const recheck = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!selectedSource) {
      setError('Choose a monitored local-file source.');
      return;
    }
    const validationError = validateSelectedFile(recheckFile);
    if (validationError) {
      setError(validationError);
      return;
    }
    const selectedIdentifier = getLocalSourceIdentifier(recheckFile, user.id);
    if (selectedIdentifier !== selectedSource.sourceIdentifier) {
      setError('Select the same local file used to create this monitored source.');
      return;
    }

    setBusy(true);
    setStage('Reading file locally');
    try {
      const findings = await analyzeFile(recheckFile);
      setStage('Comparing with previous review');
      const { data } = await monitorService.recheck(selectedSource.id, {
        fileName: recheckFile.name,
        fileType: getFileExtension(recheckFile.name),
        findings,
      });
      setMessage('Source rechecked and change detection completed.');
      await loadSources();
      navigate(`/scan/${data.scanId}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'The source could not be rechecked.');
    } finally {
      setBusy(false);
      setStage('');
    }
  };

  const toggleSource = async (source) => {
    setError('');
    setMessage('');
    try {
      const enabled = !source.enabled;
      const { data } = await monitorService.update(source.id, { enabled });
      setSources((current) => current.map((item) =>
        item.id === source.id ? data.source : item,
      ));
      setMessage(enabled ? 'Monitoring resumed.' : 'Monitoring paused.');
    } catch {
      setError('The source status could not be updated.');
    }
  };

  const updateSchedule = async (source, updates) => {
    setError('');
    setMessage('');
    try {
      const { data } = await monitorService.update(source.id, updates);
      setSources((current) => current.map((item) =>
        item.id === source.id ? data.source : item,
      ));
      const statusRes = await schedulerService.status().catch(() => null);
      if (statusRes?.data) setSchedulerStatus(statusRes.data);
      setMessage(
        data.source.scheduleEnabled
          ? `Schedule active (every ${data.source.checkIntervalHours}h).`
          : 'Recurring schedule disabled.',
      );
    } catch (err) {
      setError(err.response?.data?.message || 'The schedule settings could not be updated.');
    }
  };

  const runDueChecks = async () => {
    setRunningDue(true);
    setError('');
    setMessage('');
    try {
      const { data } = await schedulerService.runNow();
      const run = data.run;
      setMessage(
        `Scheduler check finished: ${run.recheckedCount} URL recheck(s), ${run.remindersCreated} due reminder(s), ${run.dueSourcesFound} due source(s).`,
      );
      await loadSources();
    } catch {
      setError('Scheduled check run failed.');
    } finally {
      setRunningDue(false);
    }
  };

  const removeSource = async (source) => {
    if (!window.confirm(`Remove "${source.displayName}"? Existing scans remain in history.`)) return;
    setError('');
    try {
      await monitorService.remove(source.id);
      setSources((current) => current.filter((item) => item.id !== source.id));
      setMessage('Monitored source removed.');
    } catch {
      setError('The source could not be removed.');
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Monitoring"
        title="Monitored sources"
        description="Create stable sources, run manual rechecks, and configure recurring review schedules."
      />

      <StatusMessage message={error} type="error" className="mb-5" />
      <StatusMessage message={message} type="success" className="mb-5" />

      {schedulerStatus && (
        <Card className="cyber-panel-violet mb-5 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                schedulerStatus.scheduler.running
                  ? 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                  : 'border border-violet-400/30 bg-violet-500/15 text-violet-300'
              }`}>
                <CalendarClock size={19} />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-white">Background scheduler</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] ${
                    schedulerStatus.scheduler.running
                      ? 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                      : 'border border-white/10 bg-white/[0.06] text-slate-300'
                  }`}>
                    {schedulerStatus.scheduler.running ? 'Active worker' : 'On-demand mode'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {schedulerStatus.scheduler.running
                    ? `Polling every ${Math.round(schedulerStatus.scheduler.pollIntervalMs / 1000)}s · `
                    : 'Set ENABLE_BACKGROUND_SCHEDULER=true on persistent deployments · '}
                  {schedulerStatus.scheduledSourcesCount} scheduled · {schedulerStatus.dueSourcesCount} due now
                </p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={runDueChecks} loading={runningDue}>
              <RefreshCw size={15} /> Check due sources now
            </Button>
          </div>
        </Card>
      )}

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <FileLock2 size={20} />
            </span>
            <div>
              <h2 className="font-bold text-white">Add and check a source</h2>
              <p className="mt-1 text-xs text-slate-400">The file is read locally in your browser.</p>
            </div>
          </div>

          <form onSubmit={createAndCheck} className="mt-6 space-y-5">
            <Field
              id="source-name"
              label="Source name"
              value={sourceName}
              onChange={(event) => setSourceName(event.target.value)}
              placeholder="For example: Personal document"
            />
            <FilePicker file={sourceFile} onChange={setSourceFile} />
            <Button type="submit" variant="brand" loading={busy} className="w-full">
              {busy ? <><LoaderCircle size={17} className="animate-spin" /> {stage}</> : 'Create and check source'}
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
              <RefreshCw size={20} />
            </span>
            <div>
              <h2 className="font-bold text-white">Recheck a local file</h2>
              <p className="mt-1 text-xs text-slate-400">Select the same local file to compare it.</p>
            </div>
          </div>

          <form onSubmit={recheck} className="mt-6 space-y-5">
            <label>
              <span className="mb-2 block text-sm font-semibold text-slate-200">Monitored local source</span>
              <select
                value={recheckSourceId}
                onChange={(event) => setRecheckSourceId(event.target.value)}
                className="h-12 w-full rounded-xl border border-white/12 bg-[#070c17] px-4 text-sm text-slate-200 outline-none focus:border-cyan-400/70 focus:ring-4 focus:ring-cyan-500/15"
              >
                <option value="">Choose source</option>
                {localSources.map((source) => (
                  <option key={source.id} value={source.id}>{source.displayName}</option>
                ))}
              </select>
            </label>
            <FilePicker file={recheckFile} onChange={setRecheckFile} />
            <Button type="submit" variant="secondary" loading={busy} disabled={!selectedSource} className="w-full">
              {busy ? <><LoaderCircle size={17} className="animate-spin" /> {stage}</> : 'Run manual recheck'}
            </Button>
          </form>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-white/10 px-6 py-5">
          <h2 className="font-bold text-white">Configured sources</h2>
          <p className="mt-1 text-xs text-slate-400">
            Scheduled URL sources recheck host reputation automatically when enabled; local files, browser checks, and emails raise due-review reminders.
          </p>
        </div>
        {loading ? (
          <div className="p-6 text-sm text-slate-400">Loading sources...</div>
        ) : sources.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-white">No monitored sources yet</p>
            <p className="mt-2 text-xs text-slate-400">Add a local file above to create your first source.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07]">
            {sources.map((source) => (
              <div key={source.id} className="flex flex-col gap-4 px-6 py-5 transition hover:bg-white/[0.02] lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                    source.enabled
                      ? 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                      : 'border border-white/10 bg-white/[0.06] text-slate-400'
                  }`}>
                    {source.enabled ? <CheckCircle2 size={18} /> : <PauseCircle size={18} />}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-white">{source.displayName}</p>
                      <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-300">
                        {sourceTypeLabels[source.sourceType] || source.sourceType}
                      </span>
                      {source.scheduleEnabled && (
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                          source.lastScheduleStatus === 'due'
                            ? 'border border-amber-400/30 bg-amber-500/15 text-amber-300'
                            : source.lastScheduleStatus === 'error'
                              ? 'border border-red-400/35 bg-red-500/20 text-red-300'
                              : 'border border-cyan-400/30 bg-cyan-500/15 text-cyan-200'
                        }`}>
                          {source.lastScheduleStatus === 'due'
                            ? 'Due for review'
                            : source.lastScheduleStatus === 'error'
                              ? 'Schedule error'
                              : `Scheduled (${source.checkIntervalHours}h)`}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 size={13} />
                        {source.lastCheckedAt ? `Last checked ${formatDate(source.lastCheckedAt)}` : 'Not checked yet'}
                      </span>
                      {source.scheduleEnabled && source.nextCheckAt && (
                        <span>Next check: {formatDate(source.nextCheckAt)}</span>
                      )}
                    </p>
                    {source.lastRiskScore != null && (
                      <p className="mt-1 text-xs text-cyan-300/80">Last risk score: {source.lastRiskScore}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={source.checkIntervalHours || 168}
                    onChange={(event) => updateSchedule(source, { checkIntervalHours: Number(event.target.value) })}
                    aria-label={`Schedule interval for ${source.displayName}`}
                    className="h-9 rounded-lg border border-white/12 bg-[#070c17] px-2.5 text-xs font-medium text-slate-200 outline-none focus:border-cyan-400/70"
                  >
                    {intervalOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <Button
                    variant={source.scheduleEnabled ? 'brand' : 'secondary'}
                    size="sm"
                    onClick={() => updateSchedule(source, { scheduleEnabled: !source.scheduleEnabled })}
                  >
                    <CalendarClock size={15} />
                    {source.scheduleEnabled ? 'Scheduled' : 'Schedule'}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => toggleSource(source)}>
                    {source.enabled ? <><PauseCircle size={15} /> Pause</> : <><PlayCircle size={15} /> Resume</>}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeSource(source)} aria-label={`Remove ${source.displayName}`}>
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </section>
  );
}
