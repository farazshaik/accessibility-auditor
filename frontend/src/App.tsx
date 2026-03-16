import { useState } from 'react';
import { AuditResult, ScanStatus } from './types/audit';
import SummaryCard from './components/SummaryCard';
import ViolationCard from './components/ViolationCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function App() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('all');

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setStatus('scanning');
    setResult(null);
    setError('');
    setFilter('all');

    try {
      const res = await fetch(`${API_URL}/api/audit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Scan failed.');
      }

      setResult(data);
      setStatus('done');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setStatus('error');
    }
  };

  const filteredViolations = result?.violations.filter(v =>
    filter === 'all' || v.impact === filter
  ) ?? [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg">A</div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Accessibility Auditor</h1>
            <p className="text-xs text-gray-500">WCAG 2.1 AA compliance checker powered by axe-core</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Scan form */}
        <form onSubmit={handleScan} className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Enter a URL to audit
          </label>
          <div className="flex gap-3">
            <input
              type="text"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={status === 'scanning'}
            />
            <button
              type="submit"
              disabled={status === 'scanning' || !url.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors"
            >
              {status === 'scanning' ? 'Scanning…' : 'Scan'}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">Scans for WCAG 2.0/2.1 A and AA violations. Works on any publicly accessible URL.</p>
        </form>

        {/* Loading */}
        {status === 'scanning' && (
          <div className="flex flex-col items-center justify-center py-16 text-gray-500">
            <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4" />
            <p className="text-sm font-medium">Scanning for accessibility issues…</p>
            <p className="text-xs text-gray-400 mt-1">This usually takes 10–20 seconds</p>
          </div>
        )}

        {/* Error */}
        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-700 text-sm">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Results */}
        {status === 'done' && result && (
          <>
            <SummaryCard summary={result.summary} />

            {result.violations.length === 0 ? (
              <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
                <div className="text-4xl mb-3">🎉</div>
                <h3 className="font-bold text-green-800 text-lg">No violations found!</h3>
                <p className="text-green-700 text-sm mt-1">This page passes all checked WCAG 2.1 AA rules.</p>
              </div>
            ) : (
              <>
                {/* Filter tabs */}
                <div className="flex gap-2 mb-4 flex-wrap">
                  {['all', 'critical', 'serious', 'moderate', 'minor'].map(f => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors capitalize ${
                        filter === f
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {f === 'all' ? `All (${result.violations.length})` : (
                        `${f} (${result.summary[f as keyof typeof result.summary]})`
                      )}
                    </button>
                  ))}
                </div>

                {/* Violation list */}
                {filteredViolations.map((v, i) => (
                  <ViolationCard key={v.id} violation={v} index={i} />
                ))}
              </>
            )}
          </>
        )}
      </main>

      <footer className="text-center text-xs text-gray-400 py-6">
        Built by{' '}
        <a href="https://github.com/farazshaik" className="text-blue-500 hover:underline" target="_blank" rel="noreferrer">
          Ahmar Faraz
        </a>{' '}
        · Powered by axe-core
      </footer>
    </div>
  );
}
