import 'dotenv/config';
import { spawn } from 'child_process';
import express from 'express';
import fs from 'fs';
import http from 'http';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function findAvailablePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        server.close();
        reject(new Error('Could not determine an available Python backend port'));
        return;
      }
      server.close((err) => {
        if (err) reject(err);
        else resolve(address.port);
      });
    });
  });
}

function startPythonBackend(pythonPort: number) {
  const pythonCommand = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  const child = spawn(pythonCommand, ['-m', 'backend.app'], {
    cwd: __dirname,
    env: { ...process.env, PYTHON_PORT: String(pythonPort) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.on('error', (err) => {
    console.error(`Failed to start Python backend with "${pythonCommand}": ${err.message}`);
  });

  child.stdout?.on('data', (chunk) => {
    process.stdout.write(`[python] ${chunk}`);
  });
  child.stderr?.on('data', (chunk) => {
    process.stderr.write(`[python-err] ${chunk}`);
  });

  const cleanup = () => {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  };
  process.on('exit', cleanup);
  process.on('SIGINT', () => {
    cleanup();
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    cleanup();
    process.exit(0);
  });

  return child;
}

async function waitForPython(pythonPort: number, child: ReturnType<typeof startPythonBackend>, retries = 30): Promise<void> {
  for (let i = 0; i < retries; i++) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error('Python backend exited before it became ready');
    }
    const ok = await new Promise<boolean>((resolve) => {
      const req = http.get(`http://127.0.0.1:${pythonPort}/api/health`, (res) => {
        res.resume();
        resolve(res.statusCode === 200);
      });
      req.on('error', () => resolve(false));
    });
    if (ok) return;
    await new Promise((r) => setTimeout(r, 150));
  }
  child.kill();
  throw new Error(`Python backend did not become ready on port ${pythonPort}`);
}

async function startServer() {
  const configuredPythonPort = process.env.PYTHON_PORT ? Number(process.env.PYTHON_PORT) : undefined;
  const pythonPort = configuredPythonPort ?? await findAvailablePort();
  const pythonBackend = startPythonBackend(pythonPort);
  await waitForPython(pythonPort, pythonBackend);

  const app = express();

  // Proxy all /api/* requests directly to the Python 3.10 + SQLite backend
  app.use('/api', (req, res) => {
    const options: http.RequestOptions = {
      hostname: '127.0.0.1',
      port: pythonPort,
      path: req.originalUrl,
      method: req.method,
      headers: req.headers,
    };

    const proxyReq = http.request(options, (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 500, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    });

    proxyReq.on('error', (err) => {
      res.status(502).json({ error: `Python backend unreachable: ${err.message}` });
    });

    req.pipe(proxyReq, { end: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd || !fs.existsSync(distPath)) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Frontend gateway listening on http://0.0.0.0:${port} (proxying /api -> Python:${pythonPort})`);
  });
}

startServer().catch((err: Error) => {
  console.error(`Failed to start app: ${err.message}`);
  process.exitCode = 1;
});
