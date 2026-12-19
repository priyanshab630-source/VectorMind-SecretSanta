/**
 * Standalone mock API on http://localhost:8000
 * Use it when you want the Vite proxy instead of the built-in dev middleware:
 *   npm run mock      (terminal 1)
 *   npm run dev       (terminal 2, with VITE_USE_MOCK=false)
 */
import http from 'node:http';
import { handle } from './api.mjs';

const PORT = Number(process.env.MOCK_PORT || 8000);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname.replace(/^\/api/, '');

  let raw = '';
  for await (const chunk of req) raw += chunk;

  let body = {};
  if (raw) {
    try {
      body = JSON.parse(raw);
    } catch {
      body = {};
    }
  }

  const result = await handle({ method: req.method, path, body });

  res.statusCode = result.status;
  if (result.body === null) {
    res.end();
    return;
  }
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(result.body));
});

server.listen(PORT, () => {
  console.log(`Mock API listening on http://localhost:${PORT}/api`);
});
