// build.ts — bundle a project dir's templates into a single browser-loadable
// `app.js`. Called from shoot.ts (every screenshot run) and serve.ts (when
// serving locally). Uses esbuild, which speaks .ts/.tsx natively and
// also pulls in React + ReactDOM from node_modules so the browser only needs
// to load one file. No importmap, no Babel-standalone, no _vendor/.

import esbuild from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// react / react-dom are installed as devDependencies of the skill itself;
// the project dir lives under `<cwd>/.design/<slug>/project/` and has no
// node_modules of its own. `nodePaths` makes esbuild resolve bare specifiers
// (`react`, `react-dom/client`, …) against the skill's node_modules.
const SKILL_NODE_MODULES = path.resolve(__dirname, '..', 'node_modules');

interface BuildOpts {
  /** Project dir containing `App.tsx`, `variants.tsx`, `frames/`, etc. */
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
    nodePaths: [SKILL_NODE_MODULES],
    logLevel: 'error',
  });

  return outfile;
}
