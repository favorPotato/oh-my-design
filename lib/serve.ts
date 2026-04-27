#!/usr/bin/env node
// serve.ts — local HTTP server that hosts the prototype + receives the
// user's pick from the Tweaks panel.
//
// Usage:
//   node lib/serve.ts <project-dir> [--port <n>]   (default: 0 = OS-assigned)
//
// Behavior:
//   GET  /*         → serve files from <project-dir> (incl. config.json)
//   POST /__pick    → write JSON body to <project-dir>/selected.json,
//                     respond 200, then exit(0) so the SKILL flow can
//                     pick up the result and continue.
//
// Stays alive until the user submits or Ctrl-C is pressed.

import http, { type IncomingMessage } from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
import type { SelectedPick } from './types.ts';
import { handleStatic } from './static.ts';
import { buildAppBundle } from './build.ts';

interface ServeArgs {
  _: string[];
  port: number;
}

function parseArgs(argv: string[]): ServeArgs {
  const args: ServeArgs = { _: [], port: 0 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--port') args.port = Number(argv[++i]);
    else if (a !== undefined) args._.push(a);
  }
  return args;
}

async function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const projectDir = path.resolve(args._[0] ?? process.cwd());

  const stat = await fs.stat(projectDir).catch(() => null);
  if (!stat || !stat.isDirectory()) {
    console.error(`Not a directory: ${projectDir}`);
    process.exit(1);
  }

  console.log(`[serve] esbuild bundle: ${path.relative(process.cwd(), projectDir)}/App.tsx`);
  const t0 = Date.now();
  await buildAppBundle({ projectDir });
  console.log(`[serve] bundle done in ${Date.now() - t0}ms`);

  const server = http.createServer(async (req, res) => {
    try {
      // ── POST /__pick ─────────────────────────────────
      if (req.method === 'POST' && req.url === '/__pick') {
        const body = await readBody(req);
        let parsed: SelectedPick;
        try {
          parsed = JSON.parse(body) as SelectedPick;
        } catch {
          res.writeHead(400, { 'content-type': 'text/plain' });
          res.end('bad json');
          return;
        }
        const out = path.join(projectDir, 'selected.json');
        await fs.writeFile(out, JSON.stringify(parsed, null, 2) + '\n', 'utf-8');
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
        console.log(`[serve] received pick → ${path.relative(process.cwd(), out)}`);
        console.log(`[serve] action=${parsed.action} variant=${parsed.variant} frame=${parsed.frame} theme=${parsed.theme}`);
        if (parsed.feedback) console.log(`[serve] feedback: ${parsed.feedback}`);
        // give the response a moment to flush, then shut down.
        setTimeout(() => {
          server.close(() => process.exit(0));
        }, 200);
        return;
      }

      // ── static files ─────────────────────────────────
      const handled = await handleStatic(projectDir, req, res, { noCache: true });
      if (!handled) {
        res.writeHead(405);
        res.end('method not allowed');
      }
    } catch (err) {
      res.writeHead(500); res.end(String(err));
    }
  });

  server.listen(args.port, '127.0.0.1', () => {
    const addr = server.address();
    const port = typeof addr === 'object' && addr ? addr.port : args.port;
    const url = `http://127.0.0.1:${port}/`;
    console.log(`[serve] ${path.relative(process.cwd(), projectDir)}/`);
    console.log(`[serve] open: ${url}`);
    console.log(`[serve] waiting for pick (Ctrl-C to abort)…`);
  });

  process.on('SIGINT', () => {
    console.log('\n[serve] aborted by user');
    server.close(() => process.exit(130));
  });
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
