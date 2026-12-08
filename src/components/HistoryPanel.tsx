import { Trash2 } from 'lucide-react';
import type { CalculationEntry } from '../utils/calculatorEngine';
import { formatDisplayExpression } from '../utils/calculatorEngine';

interface HistoryPanelProps {
  entries: CalculationEntry[];
  onReuseExpression: (entry: CalculationEntry) => void;
  onClearHistory: () => void;
}

export function HistoryPanel({
  entries,
  onReuseExpression,
  onClearHistory,
}: HistoryPanelProps) {
  return (
    <section
      aria-label="Calculation history"
      className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-2.5">
        <span className="text-xs font-semibold text-slate-700">
          History ({entries.length})
        </span>

        <button
          type="button"
          onClick={onClearHistory}
          disabled={entries.length === 0}
          aria-label="Clear calculation history"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>

      {entries.length === 0 ? (
        <p data-testid="history-empty" className="py-6 text-center text-xs text-slate-500">
          No calculations recorded yet.
        </p>
      ) : (
        <ul
          data-testid="history-list"
          className="mt-2 divide-y divide-slate-200/70 overflow-y-auto max-h-48"
        >
          {entries.map((entry) => (
            <li key={entry.id} className="py-1.5 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => onReuseExpression(entry)}
                aria-label={`Reuse expression ${entry.expression} equals ${entry.result}`}
                className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <div className="min-w-0">
                  <div className="truncate font-mono text-xs text-slate-600">
                    {formatDisplayExpression(entry.expression)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {entry.mode === 'scientific'
                      ? `Scientific · ${entry.angleUnit.toUpperCase()}`
                      : 'Simple'}
                  </div>
                </div>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                  = {entry.result}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
