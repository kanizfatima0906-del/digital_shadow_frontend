import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  FileSearch,
  Filter,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { scanService } from '../services/scanService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import StatusMessage from '../components/common/StatusMessage';
import { formatDate } from '../utils/formatters';
import { getRiskStyle } from '../utils/risk';

export default function ScanHistory() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [sort, setSort] = useState('newest');

  const loadScans = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await scanService.list();
      setScans(data.scans);
    } catch {
      setError('Scan history could not be loaded. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScans();
  }, []);

  const filteredScans = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = scans.filter((scan) => {
      const matchesQuery = !normalizedQuery
        || scan.fileName.toLowerCase().includes(normalizedQuery)
        || scan.fileType.toLowerCase().includes(normalizedQuery);
      const level = scan.RiskAssessment?.riskLevel?.toLowerCase();
      const matchesRisk = riskFilter === 'all' || level === riskFilter;
      return matchesQuery && matchesRisk;
    });

    return [...filtered].sort((left, right) => {
      if (sort === 'risk') {
        return (right.RiskAssessment?.score ?? -1) - (left.RiskAssessment?.score ?? -1);
      }
      if (sort === 'oldest') {
        return new Date(left.scannedAt) - new Date(right.scannedAt);
      }
      return new Date(right.scannedAt) - new Date(left.scannedAt);
    });
  }, [scans, query, riskFilter, sort]);

  return (
    <section>
      <PageHeader
        eyebrow="Review archive"
        title="Scan history"
        description="Search, filter, and open the local file reviews stored in your workspace."
        actions={
          <Link to="/scan">
            <Button variant="brand" size="lg"><Plus size={18} /> New scan</Button>
          </Link>
        }
      />

      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4">
          <StatusMessage message={error} type="error" className="border-0 bg-transparent p-0" />
          <Button variant="secondary" size="sm" onClick={loadScans} loading={loading}>
            <RefreshCw size={15} /> Retry
          </Button>
        </div>
      )}

      <Card className="mb-5 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <label className="relative">
            <span className="sr-only">Search scans</span>
            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by file name or type"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
          </label>
          <label className="relative">
            <Filter size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={riskFilter}
              onChange={(event) => setRiskFilter(event.target.value)}
              className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-8 text-sm text-ink-950 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            >
              <option value="all">All risk levels</option>
              <option value="low">Low</option>
              <option value="moderate">Moderate</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </label>
          <label className="relative">
            <SlidersHorizontal size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-8 text-sm text-ink-950 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="risk">Highest risk</option>
            </select>
          </label>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="h-52 animate-pulse p-5">
              <div className="h-10 w-10 rounded-xl bg-slate-100" />
              <div className="mt-5 h-4 w-2/3 rounded bg-slate-100" />
              <div className="mt-3 h-3 w-1/2 rounded bg-slate-100" />
            </Card>
          ))}
        </div>
      ) : filteredScans.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-600">
            <FileSearch size={23} />
          </span>
          <h3 className="mt-5 text-lg font-bold text-ink-950">
            {scans.length ? 'No scans match your filters' : 'No scans yet'}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {scans.length
              ? 'Try a different file name or risk filter.'
              : 'Run your first browser-local review to start the archive.'}
          </p>
          {!scans.length && (
            <Link to="/scan" className="mt-5 inline-block">
              <Button variant="brand" size="sm">Start a scan <ArrowRight size={15} /></Button>
            </Link>
          )}
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredScans.map((scan) => {
            const risk = getRiskStyle(scan.RiskAssessment?.riskLevel);
            const score = scan.RiskAssessment?.score;
            return (
              <Link key={scan.id} to={`/scan/${scan.id}`} className="group">
                <Card className="h-full p-5 transition duration-200 group-hover:-translate-y-1 group-hover:border-brand-100 group-hover:shadow-[0_18px_45px_rgba(16,24,40,0.08)]">
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-500 group-hover:bg-brand-100 group-hover:text-brand-600">
                      <FileSearch size={20} />
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${risk.soft} ${risk.text}`}>
                      {scan.RiskAssessment?.riskLevel || 'Not scored'}
                    </span>
                  </div>
                  <h3 className="mt-5 truncate text-base font-bold text-ink-950">{scan.fileName}</h3>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                    {scan.fileType} file
                  </p>
                  <div className="mt-5 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-slate-400">Risk score</p>
                      <p className="mt-1 text-2xl font-bold tracking-tight text-ink-950">{score ?? '—'}</p>
                    </div>
                    <div className="text-right">
                      <p className="flex items-center gap-1.5 text-xs text-slate-400">
                        <CalendarDays size={13} /> {formatDate(scan.scannedAt)}
                      </p>
                      <p className="mt-2 flex items-center justify-end gap-1 text-xs font-semibold text-brand-600">
                        View details <ArrowRight size={13} />
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
