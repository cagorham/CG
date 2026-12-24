const http = require('http');
const fs = require('fs');
const path = require('path');

// Minimal .env loader (no external dependencies required)
function loadDotEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadDotEnv();

const PORT = parseInt(process.env.PORT || '3000', 10);
const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readRequestBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let data = '';
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      data += chunk;
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

async function handleGeminiProxy(req, res) {
  try {
    const raw = await readRequestBody(req);
    const body = JSON.parse(raw || '{}');
    const apiKey = (req.headers['x-gemini-api-key'] || process.env.GEMINI_API_KEY || '').toString().trim();

    if (!apiKey) {
      return sendJson(res, 400, {
        error: 'Missing Gemini API key. Configure GEMINI_API_KEY in .env or enter your key in the Gemini API settings.'
      });
    }

    const model = (body.model || DEFAULT_MODEL).replace(/[^a-zA-Z0-9._-]/g, '');
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const payload = {
      contents: body.contents || []
    };
    if (body.systemInstruction) {
      payload.system_instruction = body.systemInstruction;
    }
    if (body.generationConfig) {
      payload.generationConfig = body.generationConfig;
    }

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(payload)
    });

    const text = await upstream.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { raw: text };
    }

    if (!upstream.ok) {
      const msg = parsed?.error?.message || `Gemini API returned HTTP ${upstream.status}`;
      return sendJson(res, upstream.status, { error: msg, details: parsed });
    }

    return sendJson(res, 200, parsed);
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Internal proxy error' });
  }
}

function serveStatic(req, res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const fullPath = path.normalize(path.join(__dirname, safePath));
  if (!fullPath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(err.code === 'ENOENT' ? 'Not Found' : 'Server Error');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/api/config') {
    return sendJson(res, 200, {
      serverKeyConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
      defaultModel: DEFAULT_MODEL
    });
  }

  if (req.method === 'POST' && url.pathname === '/api/gemini') {
    return handleGeminiProxy(req, res);
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStatic(req, res, url.pathname);
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Method Not Allowed');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Software PM Simulator running at http://localhost:${PORT}`);
  if (process.env.GEMINI_API_KEY) {
    console.log(`Gemini API key detected from environment (default model: ${DEFAULT_MODEL})`);
  } else {
    console.log('No GEMINI_API_KEY in environment — users can enter their API key directly in the app.');
  }
});
