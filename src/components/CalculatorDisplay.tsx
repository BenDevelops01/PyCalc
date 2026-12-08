import { AlertCircle, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { AngleUnit, CalculatorMode } from '../utils/calculatorEngine';
import { formatDisplayExpression } from '../utils/calculatorEngine';

interface CalculatorDisplayProps {
  expression: string;
  result: string;
  mode: CalculatorMode;
  angleUnit: AngleUnit;
  memory: number;
  error: string | null;
  isEvaluating: boolean;
  onExpressionChange: (next: string) => void;
  onSubmit: () => void;
}

export function CalculatorDisplay({
  expression,
  result,
  mode,
  angleUnit,
  memory,
  error,
  isEvaluating,
  onExpressionChange,
  onSubmit,
}: CalculatorDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-slate-50">
      <div className="flex items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2 font-mono">
          <span>{mode === 'scientific' ? 'Scientific' : 'Simple'}</span>
          {mode === 'scientific' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="uppercase">{angleUnit}</span>
            </>
          )}
          {memory !== 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-400 tabular-nums">M = {memory}</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy result"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="mt-3"
      >
        <label htmlFor="calculator-expression-input" className="sr-only">
          Python math expression
        </label>
        <input
          id="calculator-expression-input"
          type="text"
          value={expression}
          onChange={(e) => onExpressionChange(e.target.value)}
          placeholder="0"
          spellCheck={false}
          autoComplete="off"
          aria-label="Calculator expression"
          className="w-full bg-transparent text-right font-mono text-sm sm:text-base text-slate-300 placeholder:text-slate-600 focus:outline-none tabular-nums"
        />
        {formatDisplayExpression(expression) !== expression && (
          <div className="mt-0.5 text-right font-mono text-xs text-slate-500 truncate" aria-hidden="true">
            {formatDisplayExpression(expression)}
          </div>
        )}
      </form>

      <div className="mt-2 flex items-baseline justify-end gap-2 min-h-[48px]">
        <output
          htmlFor="calculator-expression-input"
          aria-live="polite"
          data-testid="calculator-result"
          className={`w-full text-right font-mono text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums break-all transition-opacity duration-150 ${
            isEvaluating ? 'opacity-60' : 'opacity-100'
          } ${error ? 'text-rose-400' : 'text-white'}`}
        >
          {error ? 'Error' : result}
        </output>
      </div>

      {error && (
        <div
          role="alert"
          data-testid="calculator-error"
          className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-950/50 px-3 py-2 text-xs text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
