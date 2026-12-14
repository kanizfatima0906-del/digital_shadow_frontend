import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  EyeOff,
  FileLock2,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react';
import { scanService } from '../services/scanService';
import { readSelectedFile } from '../scanner/fileReader';
import { detectPatterns } from '../scanner/patternDetector';
import FilePicker from '../components/scanner/FilePicker';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import StatusMessage from '../components/common/StatusMessage';
import { getFileExtension, validateSelectedFile } from '../utils/scanValidation';
import { getLocalSourceIdentifier } from '../utils/sourceIdentity';
import { useAuth } from '../context/AuthContext';

const categoryLabels = {
  email: 'Email address',
  phone: 'Phone number',
  'aadhaar-like': 'Aadhaar-like number',
  'api-key-like': 'Secret-like value',
  'credential-label': 'Credential label',
};

export default function NewScan() {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [findings, setFindings] = useState([]);
  const [analyzed, setAnalyzed] = useState(false);
  const [error, setError] = useState('');
  const [fileError, setFileError] = useState('');
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const navigate = useNavigate();

  const selectFile = (selected) => {
    setFile(selected);
    setFindings([]);
    setAnalyzed(false);
    setError('');
    setConfirmed(false);
    setFileError(selected ? validateSelectedFile(selected) : '');
  };

  const analyze = async (event) => {
    event.preventDefault();
    setError('');
    const validationError = validateSelectedFile(file);
    setFileError(validationError);
    if (validationError) return;
    setAnalyzed(false);
    setBusy(true);
    setStage('Reading file locally');
    try {
      const text = await readSelectedFile(file);
      setStage('Detecting likely patterns');
      await new Promise((resolve) => window.setTimeout(resolve, 180));
      const detected = detectPatterns(text);
      setFindings(detected);
      setAnalyzed(true);
    } catch (err) {
      setError(err.message || 'The file could not be read.');
    } finally {
      setBusy(false);
      setStage('');
    }
  };

  const saveScan = async () => {
    setError('');
    if (!confirmed) {
      setError('Confirm that only masked metadata should be submitted.');
      return;
    }
    setBusy(true);
    setStage('Saving masked metadata');
    try {
      const { data } = await scanService.create({
        fileName: file.name,
        fileType: getFileExtension(file.name),
        findings,
        sourceType: 'local-file',
        sourceIdentifier: getLocalSourceIdentifier(file, user.id),
      });
      navigate(`/scan/${data.scanId}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'The scan could not be completed.');
    } finally {
      setBusy(false);
      setStage('');
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Local privacy scan"
        title="Review a file for likely exposures"
        description="Select a document to scan in your browser. Original content and raw matches stay on this device."
      />

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-5 sm:p-7">
          <form onSubmit={analyze}>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-ink-950">Choose a file</h2>
              <p className="mt-1 text-sm text-slate-500">
                The selected file is read locally by your browser.
              </p>
            </div>

            <FilePicker file={file} onChange={selectFile} error={fileError} />

            <StatusMessage message={error} type="error" className="mt-5" />

            <Button
              type="submit"
              variant="brand"
              size="lg"
              loading={busy}
              disabled={!file || Boolean(fileError)}
              className="mt-6 w-full sm:w-auto"
            >
              {busy ? (
                <><LoaderCircle size={17} className="animate-spin" /> {stage}</>
              ) : (
                <>Review masked findings <ArrowRight size={17} /></>
              )}
            </Button>
          </form>
        </Card>

        <div className="grid gap-5">
          <Card className="p-6">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mint-100 text-emerald-700">
                <FileLock2 size={20} />
              </span>
              <div>
                <h3 className="font-bold text-ink-950">Privacy boundary</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Your file contents are processed inside this browser session. Raw matched values are not included in API requests.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-600">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h3 className="font-bold text-ink-950">What happens next</h3>
                <ul className="mt-3 space-y-3 text-sm text-slate-500">
                  {[
                    'Potential patterns are detected',
                    'Matched values are masked',
                    'A rule-based risk score is calculated',
                    'Practical recommendations are generated',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-mint-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>

          <Card className="border-coral-100 bg-coral-100/40 p-6">
            <div className="flex items-start gap-3">
              <EyeOff size={19} className="mt-0.5 shrink-0 text-coral-500" />
              <div>
                <h3 className="text-sm font-bold text-ink-950">Potential, not confirmed</h3>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Findings are likely exposure patterns. Review context before taking action.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {analyzed && (
        <Card className="mt-5 p-5 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-ink-950">Masked preview</h2>
              <p className="mt-1 text-sm text-slate-500">
                {findings.length} potential finding{findings.length === 1 ? '' : 's'} detected.
              </p>
            </div>
            <LockKeyhole size={20} className="text-slate-400" />
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {findings.slice(0, 8).map((finding, index) => (
              <div key={`${finding.category}-${index}`} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div>
                  <p className="text-sm font-semibold text-ink-950">
                    {categoryLabels[finding.category] || finding.category}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {Math.round(finding.confidence * 100)}% confidence
                  </p>
                </div>
                <code className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 shadow-sm">
                  {finding.maskedValue}
                </code>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-brand-600"
              />
              <span>
                <span className="block text-sm font-semibold text-ink-950">
                  Submit only masked metadata
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-500">
                  The API receives file metadata and masked finding values, never the original file content.
                </span>
              </span>
            </label>
          </div>

          <Button
            type="button"
            variant="brand"
            size="lg"
            loading={busy}
            onClick={saveScan}
            className="mt-5 w-full sm:w-auto"
          >
            {busy ? stage : <>Save masked review <ArrowRight size={17} /></>}
          </Button>
        </Card>
      )}
    </section>
  );
}
