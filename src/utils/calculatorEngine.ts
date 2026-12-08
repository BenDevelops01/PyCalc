export type CalculatorMode = 'simple' | 'scientific';
export type AngleUnit = 'deg' | 'rad';

export interface CalculationEntry {
  id: string;
  expression: string;
  result: string;
  mode: CalculatorMode;
  angleUnit: AngleUnit;
  timestamp: number;
  engine: 'python3' | 'local';
}

export interface CalculateResponse {
  ok: boolean;
  expression?: string;
  mode?: CalculatorMode;
  angleUnit?: AngleUnit;
  result?: number;
  formatted?: string;
  pythonVersion?: string;
  elapsedMs?: number;
  error?: string;
  errorType?: string;
}

const BINARY_OPERATORS = new Set(['+', '-', '*', '/', '%', '^']);

export function appendToken(current: string, token: string, justEvaluated: boolean, lastResult: string): string {
  if (justEvaluated) {
    if (BINARY_OPERATORS.has(token)) {
      return `${lastResult}${token}`;
    }
    if (token === ')') {
      return current;
    }
    return token === '.' ? '0.' : token;
  }

  if (current === '0') {
    if (token === '.') return '0.';
    if (BINARY_OPERATORS.has(token) && token !== '-') return `0${token}`;
    if (token === ')') return '0';
    return token;
  }

  const lastChar = current[current.length - 1];
  if (BINARY_OPERATORS.has(token) && BINARY_OPERATORS.has(lastChar)) {
    // Allow negative sign after operator except '-' itself
    if (token === '-' && lastChar !== '-') {
      return `${current}-`;
    }
    return `${current.slice(0, -1)}${token}`;
  }

  if (token === '.') {
    // Prevent multiple decimals in the current numeric segment
    const segments = current.split(/[^0-9.]/);
    const activeNumber = segments[segments.length - 1] ?? '';
    if (activeNumber.includes('.')) {
      return current;
    }
    if (activeNumber === '') {
      return `${current}0.`;
    }
  }

  return `${current}${token}`;
}

export function backspaceExpression(current: string): string {
  if (!current || current.length <= 1) {
    return '0';
  }
  const fnMatch = current.match(/(?:sin|cos|tan|asin|acos|atan|sinh|cosh|tanh|log|ln|exp|sqrt|cbrt|factorial|abs)\($/);
  if (fnMatch) {
    const sliced = current.slice(0, -fnMatch[0].length);
    return sliced.length > 0 ? sliced : '0';
  }
  if (current.endsWith('pi') || current.endsWith('tau')) {
    const len = current.endsWith('tau') ? 3 : 2;
    const sliced = current.slice(0, -len);
    return sliced.length > 0 ? sliced : '0';
  }
  const next = current.slice(0, -1);
  return next.length > 0 ? next : '0';
}

export function toggleSignExpression(current: string): string {
  if (!current || current === '0') return '0';
  // If the expression is a single signed or unsigned number, toggle its sign cleanly
  if (/^-?\d+(\.\d+)?$/.test(current)) {
    return current.startsWith('-') ? current.slice(1) : `-${current}`;
  }
  if (current.startsWith('-(') && current.endsWith(')')) {
    return current.slice(2, -1);
  }
  return `-(${current})`;
}

export function balanceParentheses(expression: string): string {
  let openCount = 0;
  for (const ch of expression) {
    if (ch === '(') openCount += 1;
    else if (ch === ')' && openCount > 0) openCount -= 1;
  }
  return openCount > 0 ? `${expression}${')'.repeat(openCount)}` : expression;
}

export function applyPercentage(current: string): string {
  if (!current || current === '0') return '0';
  return `(${current}) / 100`;
}

export function formatDisplayExpression(expression: string): string {
  return expression
    .replace(/\*\*/g, '^')
    .replace(/\*/g, '×')
    .replace(/\//g, '÷');
}

export function isValidExpressionInput(expression: string): boolean {
  const trimmed = expression.trim();
  return trimmed.length > 0 && trimmed.length <= 256;
}
