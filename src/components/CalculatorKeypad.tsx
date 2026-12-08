import { Delete } from 'lucide-react';
import { useState } from 'react';
import type { CalculatorMode } from '../utils/calculatorEngine';

interface CalculatorKeypadProps {
  mode: CalculatorMode;
  lastResult: string;
  onToken: (token: string) => void;
  onClear: () => void;
  onBackspace: () => void;
  onEvaluate: () => void;
  onToggleSign: () => void;
  onPercent: () => void;
  onMemoryClear: () => void;
  onMemoryRecall: () => void;
  onMemoryAdd: () => void;
  onMemorySubtract: () => void;
  onWrapUnary: (fnPrefix: string, suffix?: string) => void;
}

interface KeyDef {
  label: string;
  ariaLabel: string;
  onClick: () => void;
  variant?: 'digit' | 'operator' | 'utility' | 'primary' | 'scientific' | 'activeToggle';
  colSpan?: number;
}

export function CalculatorKeypad({
  mode,
  lastResult,
  onToken,
  onClear,
  onBackspace,
  onEvaluate,
  onToggleSign,
  onPercent,
  onMemoryClear,
  onMemoryRecall,
  onMemoryAdd,
  onMemorySubtract,
  onWrapUnary,
}: CalculatorKeypadProps) {
  const [secondFn, setSecondFn] = useState(false);

  const buttonStyles: Record<NonNullable<KeyDef['variant']>, string> = {
    digit:
      'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50 active:bg-slate-100 font-semibold',
    operator:
      'bg-slate-100 border border-slate-200 text-blue-700 hover:bg-blue-50 active:bg-blue-100 font-semibold',
    utility:
      'bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200/70 active:bg-slate-200 font-medium',
    scientific:
      'bg-slate-50 border border-slate-200 text-slate-800 hover:bg-slate-100 active:bg-slate-200 font-medium',
    activeToggle:
      'bg-blue-600 border border-blue-600 text-white hover:bg-blue-700 font-semibold',
    primary:
      'bg-blue-600 border border-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 font-semibold',
  };

  const scientificKeys: KeyDef[] = [
    {
      label: '2nd',
      ariaLabel: 'Toggle inverse scientific functions',
      onClick: () => setSecondFn((v) => !v),
      variant: secondFn ? 'activeToggle' : 'utility',
    },
    { label: 'MC', ariaLabel: 'Memory clear', onClick: onMemoryClear, variant: 'utility' },
    { label: 'MR', ariaLabel: 'Memory recall', onClick: onMemoryRecall, variant: 'utility' },
    { label: 'M+', ariaLabel: 'Memory add', onClick: onMemoryAdd, variant: 'utility' },
    { label: 'M-', ariaLabel: 'Memory subtract', onClick: onMemorySubtract, variant: 'utility' },

    {
      label: secondFn ? 'asin' : 'sin',
      ariaLabel: secondFn ? 'Inverse sine' : 'Sine',
      onClick: () => onToken(secondFn ? 'asin(' : 'sin('),
      variant: 'scientific',
    },
    {
      label: secondFn ? 'acos' : 'cos',
      ariaLabel: secondFn ? 'Inverse cosine' : 'Cosine',
      onClick: () => onToken(secondFn ? 'acos(' : 'cos('),
      variant: 'scientific',
    },
    {
      label: secondFn ? 'atan' : 'tan',
      ariaLabel: secondFn ? 'Inverse tangent' : 'Tangent',
      onClick: () => onToken(secondFn ? 'atan(' : 'tan('),
      variant: 'scientific',
    },
    {
      label: secondFn ? '10ˣ' : 'log',
      ariaLabel: secondFn ? 'Ten to the power x' : 'Logarithm base 10',
      onClick: () => (secondFn ? onToken('10^') : onToken('log(')),
      variant: 'scientific',
    },
    {
      label: secondFn ? 'eˣ' : 'ln',
      ariaLabel: secondFn ? 'Exponential e to x' : 'Natural logarithm',
      onClick: () => onToken(secondFn ? 'exp(' : 'ln('),
      variant: 'scientific',
    },

    { label: 'sinh', ariaLabel: 'Hyperbolic sine', onClick: () => onToken('sinh('), variant: 'scientific' },
    { label: 'cosh', ariaLabel: 'Hyperbolic cosine', onClick: () => onToken('cosh('), variant: 'scientific' },
    { label: 'tanh', ariaLabel: 'Hyperbolic tangent', onClick: () => onToken('tanh('), variant: 'scientific' },
    { label: 'x²', ariaLabel: 'Square', onClick: () => onWrapUnary('(', ')^2'), variant: 'scientific' },
    { label: 'x³', ariaLabel: 'Cube', onClick: () => onWrapUnary('(', ')^3'), variant: 'scientific' },

    { label: 'xʸ', ariaLabel: 'Power', onClick: () => onToken('^'), variant: 'scientific' },
    { label: '√x', ariaLabel: 'Square root', onClick: () => onToken('sqrt('), variant: 'scientific' },
    { label: '∛x', ariaLabel: 'Cube root', onClick: () => onToken('cbrt('), variant: 'scientific' },
    { label: '1/x', ariaLabel: 'Reciprocal', onClick: () => onWrapUnary('1/(', ')'), variant: 'scientific' },
    { label: 'n!', ariaLabel: 'Factorial', onClick: () => onToken('factorial('), variant: 'scientific' },

    { label: 'π', ariaLabel: 'Pi constant', onClick: () => onToken('pi'), variant: 'scientific' },
    { label: 'e', ariaLabel: 'Euler constant e', onClick: () => onToken('e'), variant: 'scientific' },
    { label: 'τ', ariaLabel: 'Tau constant', onClick: () => onToken('tau'), variant: 'scientific' },
    { label: '|x|', ariaLabel: 'Absolute value', onClick: () => onToken('abs('), variant: 'scientific' },
    { label: 'exp', ariaLabel: 'Exponential function', onClick: () => onToken('exp('), variant: 'scientific' },

    { label: 'asin', ariaLabel: 'Inverse sine', onClick: () => onToken('asin('), variant: 'scientific' },
    { label: 'acos', ariaLabel: 'Inverse cosine', onClick: () => onToken('acos('), variant: 'scientific' },
    { label: 'atan', ariaLabel: 'Inverse tangent', onClick: () => onToken('atan('), variant: 'scientific' },
    { label: 'round', ariaLabel: 'Round value', onClick: () => onToken('round('), variant: 'scientific' },
    { label: 'Ans', ariaLabel: 'Insert last result', onClick: () => onToken(lastResult), variant: 'utility' },
  ];

  const simpleKeys: KeyDef[] = [
    { label: 'AC', ariaLabel: 'All clear', onClick: onClear, variant: 'utility' },
    { label: '(', ariaLabel: 'Open parenthesis', onClick: () => onToken('('), variant: 'utility' },
    { label: ')', ariaLabel: 'Close parenthesis', onClick: () => onToken(')'), variant: 'utility' },
    { label: 'DEL', ariaLabel: 'Backspace', onClick: onBackspace, variant: 'utility' },

    { label: '+/-', ariaLabel: 'Toggle sign', onClick: onToggleSign, variant: 'utility' },
    { label: '%', ariaLabel: 'Percentage', onClick: onPercent, variant: 'utility' },
    { label: 'mod', ariaLabel: 'Modulo', onClick: () => onToken('%'), variant: 'utility' },
    { label: '÷', ariaLabel: 'Divide', onClick: () => onToken('/'), variant: 'operator' },

    { label: '7', ariaLabel: '7', onClick: () => onToken('7'), variant: 'digit' },
    { label: '8', ariaLabel: '8', onClick: () => onToken('8'), variant: 'digit' },
    { label: '9', ariaLabel: '9', onClick: () => onToken('9'), variant: 'digit' },
    { label: '×', ariaLabel: 'Multiply', onClick: () => onToken('*'), variant: 'operator' },

    { label: '4', ariaLabel: '4', onClick: () => onToken('4'), variant: 'digit' },
    { label: '5', ariaLabel: '5', onClick: () => onToken('5'), variant: 'digit' },
    { label: '6', ariaLabel: '6', onClick: () => onToken('6'), variant: 'digit' },
    { label: '−', ariaLabel: 'Subtract', onClick: () => onToken('-'), variant: 'operator' },

    { label: '1', ariaLabel: '1', onClick: () => onToken('1'), variant: 'digit' },
    { label: '2', ariaLabel: '2', onClick: () => onToken('2'), variant: 'digit' },
    { label: '3', ariaLabel: '3', onClick: () => onToken('3'), variant: 'digit' },
    { label: '+', ariaLabel: 'Add', onClick: () => onToken('+'), variant: 'operator' },

    { label: '0', ariaLabel: '0', onClick: () => onToken('0'), variant: 'digit', colSpan: 2 },
    { label: '.', ariaLabel: 'Decimal point', onClick: () => onToken('.'), variant: 'digit' },
    { label: '=', ariaLabel: 'Evaluate', onClick: onEvaluate, variant: 'primary' },
  ];

  const renderButton = (key: KeyDef, idx: number) => (
    <button
      key={`${key.label}-${idx}`}
      type="button"
      onClick={key.onClick}
      aria-label={key.ariaLabel}
      className={`flex min-h-[42px] sm:min-h-[48px] items-center justify-center rounded-lg px-2 py-2 font-mono text-sm sm:text-base transition-all duration-100 active:scale-[0.97] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
        key.colSpan === 2 ? 'col-span-2' : ''
      } ${buttonStyles[key.variant ?? 'digit']}`}
    >
      {key.label === 'DEL' ? <Delete className="h-4 w-4" aria-hidden="true" /> : key.label}
    </button>
  );

  return (
    <div
      className={`mt-4 grid gap-3 ${
        mode === 'scientific' ? 'grid-cols-1 lg:grid-cols-9' : 'grid-cols-1'
      }`}
    >
      {mode === 'scientific' && (
        <div
          aria-label="Scientific keypad"
          data-testid="scientific-keypad"
          className="grid grid-cols-5 gap-2 lg:col-span-5"
        >
          {scientificKeys.map(renderButton)}
        </div>
      )}

      <div
        aria-label="Standard keypad"
        data-testid="simple-keypad"
        className={`grid grid-cols-4 gap-2 ${mode === 'scientific' ? 'lg:col-span-4' : ''}`}
      >
        {simpleKeys.map(renderButton)}
      </div>
    </div>
  );
}
