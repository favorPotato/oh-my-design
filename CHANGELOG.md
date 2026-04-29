# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-04-29

### Fixed

- Tweaks panel was always visible and biased screenshot review. Panel
  now starts collapsed as a small ⚙ fab in the bottom-right corner;
  click to expand, click × to collapse. The panel body uses the
  `hidden` attribute when collapsed so its `data-testid` buttons still
  respond to programmatic clicks (the screenshot pipeline keeps working
  without UI changes).
- `lib/shoot.ts` now injects `#tweaks { display: none !important }`
  after every navigation, so screenshots are 100% free of panel chrome
  (including the fab) and cannot bias a reviewing subagent.

### Changed

- `panel/tweaks.css` reorganized: `#tweaks` is now a transparent fixed
  anchor; chrome (background, padding, radius, shadow) lives on the new
  `.tweaks-body` and `.tweaks-fab` classes.

## [0.1.0] - 2026-04-28

Initial release.

### Features

- Tight UI prototyping loop for coding agents: write React (TSX) → esbuild bundle →
  render in a real browser → Playwright screenshots → Tweaks panel for user pick →
  self-describing manifest handoff to the main conversation.
- `panel/` protocol core: Tweaks panel UI shell, shared `types.ts` schema,
  namespaced CSS isolated from page color-scheme via `color-scheme: dark`.
- `examples/` demo prototype as structural reference (mount points, file naming,
  types) — explicitly not a copy-paste template.
- `lib/` Node tooling: `build.ts` (esbuild), `shoot.ts` (Playwright screenshots),
  `serve.ts` (local HTTP for the panel), `static.ts` (cross-root `@panel` alias).
- Native TypeScript strip-types via Node ≥ 23 — `lib/*.ts` runs directly,
  no separate build step.
- `examples/` covers 4 device frames (bare / android / ios / desktop) × 2 themes
  (light / dark) for self-test.
- Per-run isolated output under `<cwd>/.design/<YYYY-MM-DD-HHMM>-<slug>/`,
  fully gitignored from the calling project.

### Skill design

- 4 engineering rules (React 18 + TSX standard, output isolation, shots/ private,
  panel/ as protocol core).
- 3 behavioral contracts (screenshot routing, candidate count, subagent role).
- Task-driven candidate count: reproduce → 1, explore → multiple, unclear → ask.
  No preset baseline number.
- L5 aesthetic judgment forbidden — belongs to the user (rationale: documented
  LLM self-preference bias, arXiv:2410.21819).
- Anti-priming on `examples/`: never copy variant content, theme tokens,
  frame/theme picker schema, or aesthetic choices from it.
- Axis-inversion check before writing `config.json`: trace each axis value to
  user-stated need or task constraint; reject values whose only origin is `examples/`.
- 7-step flow: Clarify → Scaffold → Write candidates → Self-screenshot →
  Self-critique → Hand to user → Iterate or finalize.
- Ship-time README prompt (in `playbook.md`, lazy-loaded at step 7) for
  self-describing cross-conversation manifest.

[0.1.1]: https://github.com/favorPotato/oh-my-design/releases/tag/v0.1.1
[0.1.0]: https://github.com/favorPotato/oh-my-design/releases/tag/v0.1.0
