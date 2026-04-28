// static.ts — minimal static-file HTTP handler shared by shoot.ts and
// serve.ts. Both need to serve a project dir over http:// (file:// breaks
// ESM module loading + can't run fetch('./config.json')).
//
// Special route: `/__panel/*` is served from <skillRoot>/panel/ so that
// browser-side <link rel="stylesheet" href="/__panel/tweaks.css"> works
// regardless of which project dir is the static root.

import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PANEL_DIR = path.resolve(__dirname, '..', 'panel');

export const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.jsx':  'application/javascript; charset=utf-8',
  '.ts':   'application/javascript; charset=utf-8',
  '.tsx':  'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map':  'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg':  'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
};

export interface ServeStaticOpts {
  /** Send `cache-control: no-cache` so the browser always re-fetches. */
  noCache?: boolean;
}

/**
 * Resolve and respond with a static file under `rootDir`. Returns true if
 * a response was sent, false if the request was not GET/HEAD (caller can
 * try other handlers).
 */
export async function handleStatic(
  rootDir: string,
  req: http.IncomingMessage,
  res: http.ServerResponse,
  opts: ServeStaticOpts = {},
): Promise<boolean> {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;

  const rawUrl = (req.url ?? '/').split('?')[0] ?? '/';
  const urlPath = decodeURIComponent(rawUrl);

  // /__panel/* → <skillRoot>/panel/* (cross-root alias for tweaks.css etc.)
  let filePath: string;
  let resolveRoot: string;
  if (urlPath.startsWith('/__panel/')) {
    resolveRoot = PANEL_DIR;
    filePath = path.join(PANEL_DIR, urlPath.slice('/__panel/'.length));
  } else {
    resolveRoot = rootDir;
    filePath = path.join(rootDir, urlPath === '/' ? 'index.html' : urlPath);
  }
  if (!filePath.startsWith(resolveRoot)) {
    res.writeHead(403); res.end('forbidden');
    return true;
  }
  const stat = await fs.stat(filePath).catch(() => null);
  if (!stat) {
    res.writeHead(404); res.end('not found: ' + urlPath);
    return true;
  }
  if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
  const ext = path.extname(filePath).toLowerCase();
  const headers: http.OutgoingHttpHeaders = {
    'content-type': MIME[ext] ?? 'application/octet-stream',
  };
  if (opts.noCache) headers['cache-control'] = 'no-cache, no-store, must-revalidate';
  res.writeHead(200, headers);
  res.end(await fs.readFile(filePath));
  return true;
}

/** Spin up a one-shot static server under `rootDir`. */
export function startStaticServer(rootDir: string, port: number): Promise<http.Server> {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const handled = await handleStatic(rootDir, req, res);
        if (!handled) { res.writeHead(405); res.end('method not allowed'); }
      } catch (err) {
        res.writeHead(500); res.end(String(err));
      }
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
    server.on('error', reject);
  });
}
