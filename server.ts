import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PYTHON_SCRIPT_PATH = path.resolve(__dirname, 'python_calculator', 'calculator.py');
const PYTHON_TEST_PATH = path.resolve(__dirname, 'python_calculator', 'test_calculator.py');
const PYTHON_README_PATH = path.resolve(__dirname, 'python_calculator', 'README.md');

interface PythonPayload {
  ok: boolean;
  expression?: string;
  mode?: string;
  angleUnit?: string;
  result?: number;
  formatted?: string;
  error?: string;
  errorType?: string;
}

function runPythonCalculator(
  expression: string,
  mode: 'simple' | 'scientific',
  angleUnit: 'deg' | 'rad',
): Promise<{ payload: PythonPayload; elapsedMs: number }> {
  const started = performance.now();
  return new Promise((resolve) => {
    execFile(
      'python3',
      [
        PYTHON_SCRIPT_PATH,
        '--json',
        '--mode',
        mode,
        '--angle',
        angleUnit,
        '--expr',
        expression,
      ],
      { timeout: 3000, maxBuffer: 256 * 1024 },
      (err, stdout, stderr) => {
        const elapsedMs = Math.round((performance.now() - started) * 100) / 100;
        const output = stdout.trim();
        if (output) {
          try {
            const parsed = JSON.parse(output) as PythonPayload;
            resolve({ payload: parsed, elapsedMs });
            return;
          } catch {
            // Fall through to generic error formatting
          }
        }
        const message = stderr.trim() || err?.message || 'Python execution failed';
        resolve({
          payload: { ok: false, error: message, errorType: 'ExecutionError' },
          elapsedMs,
        });
      },
    );
  });
}

async function createServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, runtime: 'python3' });
  });

  app.post('/api/calculate', async (req: Request, res: Response) => {
    const body = req.body as {
      expression?: unknown;
      mode?: unknown;
      angleUnit?: unknown;
    };

    const expression = typeof body?.expression === 'string' ? body.expression.trim() : '';
    const mode = body?.mode === 'scientific' ? 'scientific' : 'simple';
    const angleUnit = body?.angleUnit === 'rad' ? 'rad' : 'deg';

    if (!expression || expression.length > 256) {
      res.status(400).json({
        ok: false,
        error: 'Expression must be between 1 and 256 characters.',
        errorType: 'ValidationError',
      });
      return;
    }

    const { payload, elapsedMs } = await runPythonCalculator(expression, mode, angleUnit);
    if (!payload.ok) {
      res.status(422).json({ ...payload, elapsedMs });
      return;
    }

    res.json({
      ...payload,
      pythonVersion: 'Python 3.11',
      elapsedMs,
    });
  });

  app.get('/api/python-source', async (_req: Request, res: Response) => {
    try {
      const [calculatorPy, testCalculatorPy, readmeMd] = await Promise.all([
        fs.readFile(PYTHON_SCRIPT_PATH, 'utf8'),
        fs.readFile(PYTHON_TEST_PATH, 'utf8'),
        fs.readFile(PYTHON_README_PATH, 'utf8'),
      ]);
      res.json({
        ok: true,
        files: {
          'calculator.py': calculatorPy,
          'test_calculator.py': testCalculatorPy,
          'README.md': readmeMd,
        },
      });
    } catch (error) {
      res.status(500).json({
        ok: false,
        error: error instanceof Error ? error.message : 'Unable to read Python source files',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`PyCalc Studio server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
