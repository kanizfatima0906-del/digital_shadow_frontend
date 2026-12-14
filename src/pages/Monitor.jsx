import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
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

export default function Monitor() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sources, setSources] = useState([]);
  const [sourceName, setSourceName] = useState('');
  const [sourceFile, setSourceFile] = useState(null);
  const [recheckSourceId, setRecheckSourceId] = useState('');
  const [recheckFile, setRecheckFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadSources = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await monitorService.list();
      setSources(data.sources);
      if (!recheckSourceId && data.sources.length) {
        setRecheckSourceId(data.sources[0].id);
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

  const selectedSource = useMemo(
    () => sources.find((source) => source.id === recheckSourceId),
    [sources, recheckSourceId],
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
      setError('Choose a monitored source.');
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
        description="Create stable local-file sources and manually recheck them to detect changes."
      />

      <StatusMessage message={error} type="error" className="mb-5" />
      <StatusMessage message={message} type="success" className="mb-5" />

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand-600">
              <FileLock2 size={20} />
            </span>
            <div>
              <h2 className="font-bold text-ink-950">Add and check a source</h2>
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
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-mint-100 text-emerald-700">
              <RefreshCw size={20} />
            </span>
            <div>
              <h2 className="font-bold text-ink-950">Recheck a source</h2>
              <p className="mt-1 text-xs text-slate-400">Select the same local file to compare it.</p>
            </div>
          </div>

          <form onSubmit={recheck} className="mt-6 space-y-5">
            <label>
              <span className="mb-2 block text-sm font-semibold text-ink-950">Monitored source</span>
              <select
                value={recheckSourceId}
                onChange={(event) => setRecheckSourceId(event.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-ink-950 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              >
                <option value="">Choose source</option>
                {sources.map((source) => (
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
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-bold text-ink-950">Configured sources</h2>
          <p className="mt-1 text-xs text-slate-400">Local-file sources require a manual recheck.</p>
        </div>
        {loading ? (
          <div className="p-6 text-sm text-slate-400">Loading sources...</div>
        ) : sources.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-ink-950">No monitored sources yet</p>
            <p className="mt-2 text-xs text-slate-400">Add a local file above to create your first source.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {sources.map((source) => (
              <div key={source.id} className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${source.enabled ? 'bg-mint-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {source.enabled ? <CheckCircle2 size={18} /> : <PauseCircle size={18} />}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink-950">{source.displayName}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                      <Clock3 size={13} />
                      {source.lastCheckedAt ? `Last checked ${formatDate(source.lastCheckedAt)}` : 'Not checked yet'}
                    </p>
                    {source.lastRiskScore != null && (
                      <p className="mt-1 text-xs text-slate-400">Last risk score: {source.lastRiskScore}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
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
