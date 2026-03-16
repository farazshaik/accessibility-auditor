import { AuditSummary } from '../types/audit';

interface Props {
  summary: AuditSummary;
}

const StatBox = ({ count, label, color }: { count: number; label: string; color: string }) => (
  <div className={`flex flex-col items-center p-4 rounded-lg ${color}`}>
    <span className="text-3xl font-bold">{count}</span>
    <span className="text-sm font-medium mt-1 capitalize">{label}</span>
  </div>
);

export default function SummaryCard({ summary }: Props) {
  const score = Math.max(0, 100 - summary.critical * 15 - summary.serious * 8 - summary.moderate * 4 - summary.minor * 1);
  const scoreColor = score >= 80 ? 'text-green-600' : score >= 50 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800 truncate">{summary.pageTitle || 'Untitled Page'}</h2>
          <a href={summary.scannedUrl} target="_blank" rel="noreferrer"
            className="text-sm text-blue-600 hover:underline truncate block">
            {summary.scannedUrl}
          </a>
        </div>
        <div className="text-center">
          <div className={`text-5xl font-extrabold ${scoreColor}`}>{score}</div>
          <div className="text-xs text-gray-500 mt-1">Accessibility Score</div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatBox count={summary.total}    label="Total"    color="bg-gray-100 text-gray-700" />
        <StatBox count={summary.critical} label="Critical" color="bg-red-100 text-red-700" />
        <StatBox count={summary.serious}  label="Serious"  color="bg-orange-100 text-orange-700" />
        <StatBox count={summary.moderate} label="Moderate" color="bg-yellow-100 text-yellow-700" />
        <StatBox count={summary.minor}    label="Minor"    color="bg-blue-100 text-blue-700" />
      </div>
    </div>
  );
}
