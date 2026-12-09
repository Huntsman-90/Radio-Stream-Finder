import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const RADIO_BROWSER_MIRRORS = [
  'https://all.api.radio-browser.info',
  'https://de2.api.radio-browser.info',
  'https://de1.api.radio-browser.info',
  'https://fi1.api.radio-browser.info',
];

const ALLOWED_RB_PREFIXES = ['/json/stations/', '/json/tags', '/json/countrycodes'];

async function fetchUpstreamJson(url: string, timeoutMs = 8000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'RadioStreamFinder/1.0',
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function createApp() {
  const app = express();

  app.get('/api/radiobrowser', async (req, res) => {
    const rawPath = typeof req.query.path === 'string' ? req.query.path.trim() : '';
    const isAllowed = ALLOWED_RB_PREFIXES.some((prefix) => rawPath.startsWith(prefix));
    if (!rawPath || !isAllowed || rawPath.includes('..') || rawPath.includes('://')) {
      res.status(400).json({ error: 'Invalid Radio Browser path' });
      return;
    }

    for (const mirror of RADIO_BROWSER_MIRRORS) {
      try {
        const data = await fetchUpstreamJson(`${mirror}${rawPath}`, 6000);
        if (Array.isArray(data)) {
          res.setHeader('X-Radio-Mirror', mirror.replace('https://', ''));
          res.json(data);
          return;
        }
      } catch {
        // Try next mirror
      }
    }

    res.status(502).json({ error: 'All Radio Browser mirrors unavailable' });
  });

  app.get('/api/somafm', async (_req, res) => {
    try {
      const data = await fetchUpstreamJson('https://api.somafm.com/channels.json', 6000);
      res.json(data);
    } catch {
      res.status(502).json({ error: 'SomaFM catalog unavailable' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RadioStream Finder server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
