#!/usr/bin/env node
// shoot.ts — Playwright screenshots of every variant in a project dir.
//
// Usage:
//   node lib/shoot.ts <project-dir> [--port <n>] [--width 1440] [--height 900]
//   (port default: 0 = OS-assigned)
//
// Reads <project-dir>/config.json (the per-run UI config), bundles
// <project-dir>/App.tsx with esbuild, then for each (variant × frame ×
// theme) combination flips the Tweaks panel into focus mode, selects
// the variant, and writes:
//
//   <project-dir>/shots/<variantKey>--<frame>--<theme>.png
//
// We serve the project dir over http:// (not file://) so the browser
// will execute ESM modules and `fetch('./config.json')`.

import { chromium, type Browser } from 'playwright';
import path from 'node:path';
import fs from 'node:fs/promises';
import type { UIPrototypeConfig } from './types.ts';
import { startStaticServer } from './static.ts';
import { buildAppBundle } from './build.ts';

interface ShootArgs {
  _: string[];
  port: number;
  width: number;
  height: number;
}

function parseArgs(argv: string[]): ShootArgs {
  const args: ShootArgs = { _: [], port: 0, width: 1440, height: 900 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--port') args.port = Number(argv[++i]);
    else if (a === '--width') args.width = Number(argv[++i]);
    else if (a === '--height') args.height = Number(argv[++i]);
    else if (a !== undefined) args._.push(a);
  }
  return args;
}

async function readConfig(projectDir: string): Promise<UIPrototypeConfig> {
  const configPath = path.join(projectDir, 'config.json');
  const raw = await fs.readFile(configPath, 'utf-8').catch(() => null);
  if (raw === null) throw new Error(`Missing config.json: ${configPath}`);
  return JSON.parse(raw) as UIPrototypeConfig;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const projectDir = path.resolve(args._[0] ?? process.cwd());

  const stat = await fs.stat(projectDir).catch(() => null);
  if (!stat || !stat.isDirectory()) {
    console.error(`Not a directory: ${projectDir}`);
    process.exit(1);
  }
  const cfg = await readConfig(projectDir);
  const shotsDir = path.join(projectDir, 'shots');
  await fs.mkdir(shotsDir, { recursive: true });

  console.log(`[shoot] esbuild bundle: ${path.relative(process.cwd(), projectDir)}/App.tsx`);
  const t0 = Date.now();
  await buildAppBundle({ projectDir });
  console.log(`[shoot] bundle done in ${Date.now() - t0}ms`);

  const server = await startStaticServer(projectDir, args.port);
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : args.port;
  const url = `http://127.0.0.1:${port}/`;
  console.log(`[shoot] static server: ${url}`);

  const browser: Browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: args.width, height: args.height },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') console.log(`[shoot:console:error] ${msg.text()}`);
  });
  page.on('pageerror', err => console.log(`[shoot:pageerror] ${err.message}`));

  // Hide the Tweaks panel entirely during screenshots so it cannot bias
  // a reviewing agent's read. The panel's data-testid buttons are still
  // in the DOM and respond to programmatic .click() through display:none,
  // so state setup below is unaffected. Re-injected after every goto
  // because each navigation rebuilds <head>.
  const hideTweaks = async (): Promise<void> => {
    await page.evaluate(() => {
      if (document.getElementById('__tweaks-hide-style')) return;
      const style = document.createElement('style');
      style.id = '__tweaks-hide-style';
      style.textContent = '#tweaks { display: none !important; }';
      document.head.appendChild(style);
    });
  };

  // Wait for App.tsx to mount + initial layout to settle. fetch+render
  // is async (top-level await on config.json), so #root won't have
  // children immediately on `load`.
  const waitForApp = async (): Promise<void> => {
    await page.waitForFunction(() => {
      const root = document.getElementById('root');
      return !!root && root.children.length > 0;
    }, { timeout: 10000 });
    await page.evaluate(() => document.fonts.ready);
  };

  // Click a Tweaks-panel button by its data-testid. Stable across UI
  // copy changes (vs. matching button.textContent).
  const clickTestId = async (testid: string): Promise<void> => {
    await page.evaluate((id) => {
      const btn = document.querySelector(`[data-testid="${id}"]`) as HTMLElement | null;
      btn?.click();
    }, testid);
  };

  let count = 0;
  for (const v of cfg.variants) {
    for (const frame of cfg.frames) {
      for (const theme of cfg.themes) {
        await page.goto(url, { waitUntil: 'load' });
        await waitForApp();
        await hideTweaks();

        await clickTestId('view-focus');
        await clickTestId(`variant-${v.key}`);
        await clickTestId(`frame-${frame}`);
        await clickTestId(`theme-${theme}`);

        // give React one frame to commit the state change
        await page.waitForTimeout(150);

        const out = path.join(shotsDir, `${v.key}--${frame}--${theme}.png`);
        await page.screenshot({ path: out, fullPage: false });
        console.log(`[shoot] ${path.relative(projectDir, out)}`);
        count++;
      }
    }
  }

  // canvas-view shots (all variants side by side, one per theme)
  await page.goto(url, { waitUntil: 'load' });
  await waitForApp();
  await hideTweaks();
  for (const theme of cfg.themes) {
    await clickTestId('view-canvas');
    await clickTestId(`theme-${theme}`);
    await page.waitForTimeout(200);
    const out = path.join(shotsDir, `__canvas--${theme}.png`);
    await page.screenshot({ path: out, fullPage: true });
    console.log(`[shoot] ${path.relative(projectDir, out)}`);
    count++;
  }

  await browser.close();
  server.close();
  console.log(`[shoot] done. ${count} shots in ${path.relative(process.cwd(), shotsDir)}/`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
