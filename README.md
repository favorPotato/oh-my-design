# oh-my-design

A Claude Code skill that gives the code-agent a tight UI prototyping loop:

> write React (TSX) → esbuild bundle → render in a real browser → Playwright screenshot → look at it → iterate → hand
> back to the main conversation with a self-describing manifest.

The design medium is **standard React 18 + TypeScript** — `import` / `export`,
named function components, no UMD or globals or magic. esbuild bundles
`App.tsx` + everything it imports (incl. React/ReactDOM) into a single
`app.js` on every run, so the browser only ever loads one ES module. Fully
offline once `setup.sh` has installed deps.

## What this skill is for

- Quickly turn vague UI requests into multiple visual candidates, in parallel.
- Let the agent screenshot its own work and self-critique before showing the user.
- Let the user pick / tweak via a Tweaks panel that posts the choice back.
- Hand the user's selection back to the main conversation along with a
  self-describing manifest so the same agent (or whatever agent is next)
  can implement it pixel-perfectly in any target stack (React, Vue,
  Compose, SwiftUI…). For cross-machine archival, just `git commit`
  the slug directory.

## Layout

```
oh-my-design/
├── SKILL.md                  # the contract Claude Code reads on invocation
├── playbook.md               # 3-rule playbook + 2 appendices (escalation, scope)
├── tsconfig.json             # IDE type-checking only; Node runs lib/*.ts directly
├── package.json              # esbuild + playwright + react@18 (devDeps)
├── setup.sh                  # one-shot: npm install + playwright install chromium
├── lib/
│   ├── types.ts              # Node-side schema (UIPrototypeConfig, SelectedPick…)
│   ├── build.ts              # esbuild bundler (App.tsx → app.js)
│   ├── static.ts             # shared static-file HTTP handler
│   ├── shoot.ts              # bundle + Playwright screenshots
│   └── serve.ts              # bundle + local HTTP for the Tweaks panel
└── templates/
    ├── index.html            # entry — loads app.js, hosts <div id="root">
    ├── App.tsx               # generic shell (mount + Tweaks panel)
    ├── variants.tsx          # candidate components (one named export each)
    ├── types.ts              # browser-side schema (mirror of lib/types.ts)
    └── frames/               # device frames (bare / android / ios / desktop)
```

## Per-run output

Every invocation creates an isolated tree under the calling project's cwd:

```
<cwd>/.design/<YYYY-MM-DD-HHMM>-<slug>/
├── README.md          # ← the agent writes this at ship time (self-describing manifest)
└── project/
    ├── index.html
    ├── config.json    # title, variants, frames, themes, defaults
    ├── App.tsx        # copied from templates
    ├── variants.tsx   # ← the agent writes this
    ├── types.ts
    ├── frames/
    ├── notes/         # curated insights
    ├── drafts/        # discarded scraps
    ├── uploads/       # user-supplied reference images
    ├── shots/         # Playwright self-critique (agent's eyes only)
    ├── app.js         # esbuild output (gitignored, regenerated each run)
    └── selected.json  # user pick + free-form feedback
```

## Setup

```bash
cd ~/.claude/skills/oh-my-design
./setup.sh
```

Installs Node deps (esbuild, playwright, react, react-dom, @types/*) into
the skill's own `node_modules/` and downloads Chromium for Playwright.
After that, every cwd reuses the same install — fully offline.

Requires **Node ≥ 23** (for native TS strip-types — `lib/*.ts` runs directly
via `node lib/foo.ts`, no build step).

## Use

The skill triggers automatically when the user asks for a UI / mockup /
prototype / visual design. It can also be invoked explicitly via
`/oh-my-design` if registered as a slash command.

See `SKILL.md` for the full flow contract.

## License

MIT.
