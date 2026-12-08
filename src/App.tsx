import { History } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CalculatorDisplay } from './components/CalculatorDisplay';
import { CalculatorKeypad } from './components/CalculatorKeypad';
import { HistoryPanel } from './components/HistoryPanel';
import type {
  AngleUnit,
  CalculateResponse,
  CalculationEntry,
  CalculatorMode,
} from './utils/calculatorEngine';
import {
  appendToken,
  applyPercentage,
  backspaceExpression,
  balanceParentheses,
  isValidExpressionInput,
  toggleSignExpression,
} from './utils/calculatorEngine';

const HISTORY_STORAGE_KEY = 'pycalc_history_v1';
const MODE_STORAGE_KEY = 'pycalc_mode_v1';
const ANGLE_STORAGE_KEY = 'pycalc_angle_v1';

function loadStoredHistory(): CalculationEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 50) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [mode, setMode] = useState<CalculatorMode>(() => {
    try {
      const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
      return saved === 'scientific' ? 'scientific' : 'simple';
    } catch {
      return 'simple';
    }
  });

  const [angleUnit, setAngleUnit] = useState<AngleUnit>(() => {
    try {
      const saved = window.localStorage.getItem(ANGLE_STORAGE_KEY);
      return saved === 'rad' ? 'rad' : 'deg';
    } catch {
      return 'deg';
    }
  });

  const [expression, setExpression] = useState<string>('0');
  const [result, setResult] = useState<string>('0');
  const [justEvaluated, setJustEvaluated] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [memory, setMemory] = useState<number>(0);
  const [history, setHistory] = useState<CalculationEntry[]>(loadStoredHistory);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // Storage unavailable
    }
  }, [mode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ANGLE_STORAGE_KEY, angleUnit);
    } catch {
      // Storage unavailable
    }
  }, [angleUnit]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Storage unavailable
    }
  }, [history]);

  const handleClear = useCallback(() => {
    setExpression('0');
    setResult('0');
    setJustEvaluated(false);
    setError(null);
  }, []);

  const handleToken = useCallback(
    (token: string) => {
      setError(null);
      setExpression((prev) => appendToken(prev, token, justEvaluated, result));
      setJustEvaluated(false);
    },
    [justEvaluated, result],
  );

  const handleBackspace = useCallback(() => {
    setError(null);
    if (justEvaluated) {
      setExpression('0');
      setResult('0');
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => backspaceExpression(prev));
  }, [justEvaluated]);

  const handleToggleSign = useCallback(() => {
    setError(null);
    setExpression((prev) => toggleSignExpression(justEvaluated ? result : prev));
    setJustEvaluated(false);
  }, [justEvaluated, result]);

  const handlePercent = useCallback(() => {
    setError(null);
    setExpression((prev) => applyPercentage(justEvaluated ? result : prev));
    setJustEvaluated(false);
  }, [justEvaluated, result]);

  const handleWrapUnary = useCallback(
    (prefix: string, suffix = ')') => {
      setError(null);
      const base = justEvaluated ? result : expression;
      setExpression(`${prefix}${base}${suffix}`);
      setJustEvaluated(false);
    },
    [expression, justEvaluated, result],
  );

  const handleEvaluate = useCallback(async () => {
    const balanced = balanceParentheses(expression);
    if (!isValidExpressionInput(balanced)) {
      setError('Enter a valid mathematical expression.');
      return;
    }

    setExpression(balanced);
    setIsEvaluating(true);
    setError(null);

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expression: balanced,
          mode,
          angleUnit,
        }),
      });
      const data = (await response.json()) as CalculateResponse;

      if (!response.ok || !data.ok || data.formatted === undefined) {
        setError(data.error ?? 'Could not evaluate this expression.');
        setJustEvaluated(false);
        return;
      }

      setResult(data.formatted);
      setJustEvaluated(true);

      const entry: CalculationEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        expression: balanced,
        result: data.formatted,
        mode,
        angleUnit,
        timestamp: Date.now(),
        engine: 'python3',
      };
      setHistory((prev) => [entry, ...prev].slice(0, 50));
    } catch {
      setError('Failed to connect to the Python calculation server.');
    } finally {
      setIsEvaluating(false);
    }
  }, [angleUnit, expression, mode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (isInput) return;

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleToken(e.key);
      } else if (['+', '-', '*', '/', '%', '(', ')', '.'].includes(e.key)) {
        e.preventDefault();
        handleToken(e.key);
      } else if (e.key === '^' && mode === 'scientific') {
        e.preventDefault();
        handleToken('^');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        void handleEvaluate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleClear, handleEvaluate, handleToken, mode]);

  const activeNumericResult = Number.isFinite(Number(result)) ? Number(result) : 0;

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900 flex items-center justify-center p-3 sm:p-6">
      <div
        data-testid="calculator-shell"
        className={`w-full rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm transition-all duration-150 ${
          mode === 'scientific' ? 'max-w-[780px]' : 'max-w-[420px]'
        }`}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Calculator mode"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'simple'}
              onClick={() => {
                setMode('simple');
                setError(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                mode === 'simple'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Simple
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'scientific'}
              onClick={() => {
                setMode('scientific');
                setError(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                mode === 'scientific'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Scientific
            </button>
          </div>

          <div className="flex items-center gap-2">
            {mode === 'scientific' && (
              <div
                role="tablist"
                aria-label="Angle unit"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={angleUnit === 'deg'}
                  onClick={() => setAngleUnit('deg')}
                  className={`rounded-md px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    angleUnit === 'deg'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  DEG
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={angleUnit === 'rad'}
                  onClick={() => setAngleUnit('rad')}
                  className={`rounded-md px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    angleUnit === 'rad'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  RAD
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              aria-expanded={showHistory}
              aria-label="Toggle calculation history"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                showHistory
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span>History</span>
            </button>
          </div>
        </div>

        <CalculatorDisplay
          expression={expression}
          result={result}
          mode={mode}
          angleUnit={angleUnit}
          memory={memory}
          error={error}
          isEvaluating={isEvaluating}
          onExpressionChange={(next) => {
            setError(null);
            setJustEvaluated(false);
            setExpression(next);
          }}
          onSubmit={() => {
            void handleEvaluate();
          }}
        />

        <CalculatorKeypad
          mode={mode}
          lastResult={result}
          onToken={handleToken}
          onClear={handleClear}
          onBackspace={handleBackspace}
          onEvaluate={() => {
            void handleEvaluate();
          }}
          onToggleSign={handleToggleSign}
          onPercent={handlePercent}
          onMemoryClear={() => setMemory(0)}
          onMemoryRecall={() => handleToken(String(memory))}
          onMemoryAdd={() => setMemory((m) => m + activeNumericResult)}
          onMemorySubtract={() => setMemory((m) => m - activeNumericResult)}
          onWrapUnary={handleWrapUnary}
        />

        {showHistory && (
          <HistoryPanel
            entries={history}
            onReuseExpression={(entry) => {
              setMode(entry.mode);
              setAngleUnit(entry.angleUnit);
              setExpression(entry.expression);
              setResult(entry.result);
              setJustEvaluated(false);
              setError(null);
            }}
            onClearHistory={() => setHistory([])}
          />
        )}
      </div>
    </main>
  );
}
