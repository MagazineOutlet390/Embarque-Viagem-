/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

import {
  handleHealthGet,
  handleNewsletterConfirmPost,
  handleNewsletterPost,
  handleRoutePost,
} from './src/api/handlers';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function toWebRequest(req: express.Request): Promise<Request> {
  const host = req.get('host') || '127.0.0.1';
  const url = `${req.protocol}://${host}${req.originalUrl}`;
  const headers = new Headers();
  for (const [key, val] of Object.entries(req.headers)) {
    if (typeof val === 'string') headers.set(key, val);
    else if (Array.isArray(val)) headers.set(key, val.join(', '));
  }
  const body =
    req.method === 'GET' || req.method === 'HEAD'
      ? undefined
      : Buffer.isBuffer(req.body)
        ? new Uint8Array(req.body)
        : typeof req.body === 'string'
          ? req.body
          : undefined;
  return new Request(url, { method: req.method, headers, body });
}

async function sendWebResponse(res: express.Response, webRes: Response) {
  res.status(webRes.status);
  webRes.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });
  const text = await webRes.text();
  return res.send(text);
}

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '3000', 10);

  // Raw body capture for strict API JSON/size/method validation matching Cloudflare Workers
  app.use('/api', express.raw({ type: '*/*', limit: '32kb' }));

  app.all('/api/newsletter', async (req, res) => {
    const webReq = await toWebRequest(req);
    const webRes = await handleNewsletterPost(webReq, process.env, {
      isDevLocal: process.env.NODE_ENV !== 'production',
    });
    return sendWebResponse(res, webRes);
  });

  app.all('/api/newsletter/confirm', async (req, res) => {
    const webReq = await toWebRequest(req);
    const webRes = await handleNewsletterConfirmPost(webReq, process.env, {
      isDevLocal: process.env.NODE_ENV !== 'production',
    });
    return sendWebResponse(res, webRes);
  });

  app.all('/api/route', async (req, res) => {
    const webReq = await toWebRequest(req);
    const webRes = await handleRoutePost(webReq, process.env);
    return sendWebResponse(res, webRes);
  });

  app.get('/api/health', async (req, res) => {
    const webReq = await toWebRequest(req);
    const webRes = await handleHealthGet(process.env, webReq);
    return sendWebResponse(res, webRes);
  });

  // Mount Vite middlewares in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');

    // Simula Pretty URLs da Cloudflare: redireciona *.html -> URL limpa (308)
    app.use((req, res, next) => {
      if (req.method === 'GET' && req.path === '/index.html') {
        return res.redirect(308, '/');
      }
      if (req.method === 'GET' && req.path.endsWith('.html') && req.path !== '/404.html') {
        return res.redirect(308, req.path.slice(0, -5) || '/');
      }
      next();
    });

    // Serve arquivos estáticos reais (assets, imagens, robots.txt, sitemap.xml)
    app.use(express.static(distDir, { index: 'index.html', redirect: false }));

    // Resolve rotas limpas pré-renderizadas (<rota>.html) ou devolve HTTP 404 real
    app.get('*', (req, res) => {
      const cleanPath = req.path.replace(/\/+$/, '');
      if (cleanPath === '') {
        return res.sendFile(path.join(distDir, 'index.html'));
      }
      const htmlCandidate = path.join(distDir, `${cleanPath.replace(/^\/+/, '')}.html`);
      if (htmlCandidate.startsWith(distDir) && fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
        return res.status(200).sendFile(htmlCandidate);
      }
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      const notFoundPath = path.join(distDir, '404.html');
      if (fs.existsSync(notFoundPath)) {
        return res.status(404).sendFile(notFoundPath);
      }
      return res.status(404).send('404 Not Found');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Embarque] Dev server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Embarque server:', err);
  process.exit(1);
});
