// Local preview that runs the same middleware as Vercel in front of dist/.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import middleware from '../middleware.js';
process.env.DEMO_PASSWORD ||= 'local-preview';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const request = new Request(`http://localhost${req.url}`, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined });
  const out = await middleware(request);
  if (!out.headers.get('x-middleware-next')) {
    const headers = Object.fromEntries(out.headers); if (headers['set-cookie']) headers['set-cookie'] = headers['set-cookie'].replace(' Secure;', '');
    res.writeHead(out.status, headers); return res.end(Buffer.from(await out.arrayBuffer()));
  }
  const path = new URL(request.url).pathname; const file = join('dist', path === '/' ? 'index.html' : path);
  try { res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }); res.end(await readFile(file)); }
  catch { res.writeHead(404); res.end('Not found'); }
}).listen(4173, () => console.log('http://localhost:4173  (password: local-preview unless DEMO_PASSWORD is set)'));
