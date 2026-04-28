// build.ts — bundle a project dir into a single browser-loadable `app.js`.
// Called from shoot.ts (every screenshot run) and serve.ts (when serving
// locally). Uses esbuild, which speaks .ts/.tsx natively and pulls React
// + ReactDOM from the skill's node_modules so the browser loads one file.
// No importmap, no Babel-standalone, no _vendor/.
//
// Project dirs (examples/ for self-test, .design/<slug>/ in production)
// import the Tweaks panel via `@panel/*`, which esbuild's `alias` config
// resolves to <skillRoot>/panel/. No relative path traversal across the
// skill boundary.

import esbuild from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT          = path.resolve(__dirname, '..');
const SKILL_NODE_MODULES  = path.join(SKILL_ROOT, 'node_modules');
const PANEL_DIR           = path.join(SKILL_ROOT, 'panel');

interface BuildOpts {
  /** Project dir containing `App.tsx` (esbuild entry) + sibling sources. */
  projectDir: string;
  /** Minify + production NODE_ENV. Default false (dev mode, faster + readable). */
  minify?: boolean;
}

export async function buildAppBundle({ projectDir, minify = false }: BuildOpts): Promise<string> {
  const entry = path.join(projectDir, 'App.tsx');
  const outfile = path.join(projectDir, 'app.js');

  await esbuild.build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    format: 'esm',
    target: 'es2022',
    jsx: 'automatic',
    sourcemap: minify ? false : 'inline',
    minify,
    define: {
      'process.env.NODE_ENV': minify ? '"production"' : '"development"',
    },
    alias: {
      '@panel': PANEL_DIR,
    },
    nodePaths: [SKILL_NODE_MODULES],
    logLevel: 'error',
  });

  return outfile;
}
