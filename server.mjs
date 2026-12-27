// Local server: the same files and functions Vercel runs, with nothing to install.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import handle from './api/index.js';

const root = fileURLToPath(new URL('.', import.meta.url));
try {
  process.loadEnvFile(join(root, '.env'));
} catch {
  /* no .env: the app runs in sample mode */
}
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};
// The same security headers as the live site, so a page that works here works there.
const HEADERS = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8')).headers[0].headers;
const LOCAL = process.env.SARVAM_BASE_URL
  ? ' ws://localhost:*'
  : ''; // the test stand-in answers calls on this computer

export const server = createServer(async (req, res) => {
  for (const { key, value } of HEADERS) {
    res.setHeader(key, value.replace(' wss:', `${LOCAL} wss:`));
  }
  const { pathname } = new URL(req.url, 'http://x');
  if (pathname.startsWith('/api/')) return handle(req, res);
  const file = normalize(
    join(root, 'public', decodeURIComponent(pathname), pathname.endsWith('/') ? 'index.html' : ''),
  );
  if (!file.startsWith(join(root, 'public'))) {
    res.statusCode = 403;
    return res.end();
  }
  try {
    const body = await readFile(file);
    res.setHeader('content-type', TYPES[extname(file)] || 'application/octet-stream');
    res.setHeader('cache-control', 'no-cache');
    res.end(body);
  } catch {
    res.statusCode = 404;
    res.end('Not found');
  }
});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4527;
  server.listen(port, () => console.log(
    `Hazaar Patang is flying at http://localhost:${port}  (${process.env.SARVAM_API_KEY ? 'live, with Sarvam' : 'sample mode, no key'})`,
  ));
}
