import http from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { gzipSync, brotliCompressSync } from 'node:zlib';

const root = resolve(process.argv[2] || '.vercel/output/static');
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || '0.0.0.0';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8'
};

const compressible = /\.(html|js|mjs|css|json|svg|txt)$/i;
const cache = new Map();

function load(path) {
  if (cache.has(path)) return cache.get(path);
  const raw = readFileSync(path);
  const ext = extname(path).toLowerCase();
  const type = types[ext] || 'application/octet-stream';
  const headers = {
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': ext === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=300'
  };
  let body = raw;
  if (compressible.test(path)) {
    const br = brotliCompressSync(raw);
    const gz = gzipSync(raw);
    const entry = { body: raw, br, gz, headers };
    cache.set(path, entry);
    return entry;
  }
  const entry = { body, headers };
  cache.set(path, entry);
  return entry;
}

// The one installer is the loki repository's install.sh. LOKI_INSTALL_SH names
// a local copy for previews before the change lands on main; otherwise the
// repository's main branch is read, byte for byte.
const installerSource = 'https://raw.githubusercontent.com/Unanimous-Inc/loki/main/install.sh';

async function installerBytes() {
  const local = process.env.LOKI_INSTALL_SH;
  if (local && existsSync(local)) return readFileSync(local);
  const res = await fetch(installerSource, { headers: { 'cache-control': 'no-cache' } });
  if (!res.ok) return null;
  return Buffer.from(await res.arrayBuffer());
}

async function serveInstaller(req, res) {
  let body;
  try {
    body = await installerBytes();
  } catch {
    body = null;
  }
  if (!body) {
    res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' }).end('cannot reach the loki installer\n');
    return;
  }
  res.writeHead(200, {
    'Content-Type': 'text/x-shellscript; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=300',
    'Content-Length': String(body.length)
  });
  if (req.method === 'HEAD') res.end();
  else res.end(body);
}

const server = http.createServer((req, res) => {
  if (!req.url) {
    res.writeHead(400).end('bad request');
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const url = new URL(req.url, 'http://localhost');
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/install.sh') {
    serveInstaller(req, res);
    return;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const filePath = normalize(join(root, pathname));
  if (!filePath.startsWith(root)) {
    res.writeHead(403).end('forbidden');
    return;
  }
  let target = filePath;
  if (!existsSync(target) || statSync(target).isDirectory()) {
    const html = target.replace(/\/?$/, '.html');
    if (existsSync(html)) target = html;
    else if (existsSync(join(root, '404.html'))) target = join(root, '404.html');
    else target = join(root, 'index.html');
  }
  const entry = load(target);
  const accept = String(req.headers['accept-encoding'] || '');
  const headers = { ...entry.headers };
  let body = entry.body;
  if (entry.br && accept.includes('br')) {
    body = entry.br;
    headers['Content-Encoding'] = 'br';
  } else if (entry.gz && accept.includes('gzip')) {
    body = entry.gz;
    headers['Content-Encoding'] = 'gzip';
  }
  headers['Vary'] = 'Accept-Encoding';
  headers['Content-Length'] = String(body.length);
  res.writeHead(target.endsWith('404.html') ? 404 : 200, headers);
  if (req.method === 'HEAD') res.end();
  else res.end(body);
});

server.listen(port, host, () => {
  console.log(`serving ${root} on http://${host}:${port}`);
});
