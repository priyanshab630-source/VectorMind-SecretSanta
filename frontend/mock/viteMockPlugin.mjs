/**
 * Mounts the mock API inside the Vite dev and preview servers, so
 * `npm run dev` works with no backend at all. Enabled by VITE_USE_MOCK=true.
 */
import { handle } from './api.mjs';

function mount(server) {
  server.middlewares.use('/api', async (req, res, next) => {
    const path = (req.url || '/').split('?')[0];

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

    try {
      const result = await handle({ method: req.method, path, body });
      res.statusCode = result.status;
      if (result.body === null) {
        res.end();
        return;
      }
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(result.body));
    } catch (error) {
      next(error);
    }
  });
}

export default function mockApiPlugin() {
  return {
    name: 'santa-mock-api',
    configureServer(server) {
      mount(server);
    },
    configurePreviewServer(server) {
      mount(server);
    },
  };
}
