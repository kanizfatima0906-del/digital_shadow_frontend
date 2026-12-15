import { useRef, useState } from 'react';
import { FileText, UploadCloud, X } from 'lucide-react';

const MAX_SIZE = 2 * 1024 * 1024;

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FilePicker({ file, onChange, error }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const selectFile = (selected) => {
    if (selected) onChange(selected);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files?.[0]);
  };

  const removeFile = (event) => {
    event.stopPropagation();
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".txt,.csv,.md,text/plain,text/csv,text/markdown"
        className="sr-only"
        onChange={(event) => selectFile(event.target.files?.[0])}
      />
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click();
        }}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`group w-full rounded-2xl border-2 border-dashed px-6 py-10 text-left transition ${
          dragging
            ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_24px_rgba(34,211,238,0.16)]'
            : error
              ? 'border-red-400/50 bg-red-500/10'
              : 'border-cyan-400/20 bg-[#070c17]/80 hover:border-cyan-400/50 hover:bg-cyan-500/10'
        }`}
        aria-describedby={error ? 'file-picker-error' : 'file-picker-hint'}
      >
        {file ? (
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <FileText size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-white">{file.name}</span>
              <span className="mt-1 block text-xs text-slate-400">
                {formatSize(file.size)} · Ready for local review
              </span>
            </span>
            <button
              type="button"
              onClick={removeFile}
              onKeyDown={(event) => event.stopPropagation()}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-rose-400"
              aria-label="Remove selected file"
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl border border-cyan-400/30 bg-[#0b1220] text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.14)]">
              <UploadCloud size={24} />
            </span>
            <span className="mt-4 text-sm font-bold text-white">
              Drop a file here, or <span className="text-cyan-400">browse</span>
            </span>
            <span id="file-picker-hint" className="mt-2 text-xs text-slate-400">
              .txt, .csv, or .md · Maximum 2 MB
            </span>
          </div>
        )}
      </div>
      {error && (
        <p id="file-picker-error" role="alert" className="mt-2 text-sm text-rose-400">
          {error}
        </p>
      )}
      {file && file.size > MAX_SIZE && (
        <p role="alert" className="mt-2 text-sm text-rose-400">
          This file exceeds the 2 MB limit.
        </p>
      )}
    </div>
  );
}
