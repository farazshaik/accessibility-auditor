import { useState } from 'react';
import { Violation } from '../types/audit';

interface Props {
  violation: Violation;
  index: number;
}

const IMPACT_STYLES: Record<string, string> = {
  critical: 'bg-red-100 text-red-700 border-red-200',
  serious:  'bg-orange-100 text-orange-700 border-orange-200',
  moderate: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  minor:    'bg-blue-100 text-blue-700 border-blue-200',
};

const WCAG_STYLES: Record<string, string> = {
  'A':             'bg-purple-100 text-purple-700',
  'AA':            'bg-indigo-100 text-indigo-700',
  'AAA':           'bg-blue-100 text-blue-700',
  'Best Practice': 'bg-gray-100 text-gray-600',
};

export default function ViolationCard({ violation, index }: Props) {
  const [expanded, setExpanded] = useState(index < 3); // first 3 open by default

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-3 overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left px-5 py-4 flex items-start gap-3 hover:bg-gray-50 transition-colors"
      >
        <div className="flex gap-2 flex-shrink-0 mt-0.5">
          <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${IMPACT_STYLES[violation.impact] || 'bg-gray-100 text-gray-600'}`}>
            {violation.impact}
          </span>
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${WCAG_STYLES[violation.wcagLevel] || 'bg-gray-100 text-gray-600'}`}>
            WCAG {violation.wcagLevel}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-800 text-sm">{violation.help}</p>
          <p className="text-gray-500 text-xs mt-0.5 truncate">{violation.description}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xs text-gray-400">{violation.affectedCount} element{violation.affectedCount !== 1 ? 's' : ''}</span>
          <span className="text-gray-400 text-sm">{expanded ? '▲' : '▼'}</span>
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className="px-5 pb-5 border-t border-gray-100">

          {/* How to fix */}
          {violation.howToFix.length > 0 && (
            <div className="mt-4">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">How to Fix</h4>
              <ul className="space-y-1">
                {violation.howToFix.map((fix, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-700">
                    <span className="text-green-500 flex-shrink-0 mt-0.5">✓</span>
                    <span>{fix}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Affected HTML */}
          {violation.nodes.length > 0 && (
            <div className="mt-4">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Affected Elements ({violation.affectedCount} total, showing {violation.nodes.length})
              </h4>
              <div className="space-y-2">
                {violation.nodes.map((node, i) => (
                  <div key={i} className="bg-gray-900 rounded-lg p-3 overflow-x-auto">
                    <code className="text-green-400 text-xs font-mono whitespace-pre-wrap break-all">
                      {node.html}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WCAG reference link */}
          <div className="mt-4">
            <a
              href={violation.helpUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-blue-600 hover:underline"
            >
              📖 View WCAG guidance →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
