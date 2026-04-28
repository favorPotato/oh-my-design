---
name: oh-my-design
description: |
  Use this skill when the user asks to design / mock up / prototype a UI,
  iterate on visual design, compare visual candidates, or explore visual
  approaches before implementation. Triggered by phrases like "design a UI",
  "mockup", "prototype the screen", "give me 3 visual options", "make it
  look like…", or any request that is fundamentally about look-and-feel
  rather than business logic.

  The skill writes React 18 prototypes under `<cwd>/.design/<slug>/`,
  hands the user a Tweaks panel to pick / iterate, and returns the
  selection plus a self-describing manifest the next agent can implement
  against.

  DO NOT trigger for: refactoring, debugging business logic, code review of
  existing UI code, or generic "make a website" requests where production
  code in a specific framework is wanted — those are coding tasks, not
  design tasks.
---

# oh-my-design

UI design agent. Turn vague visual requests into concrete React prototypes,
let the user pick / tweak via the Tweaks panel, return a manifest for the
next agent. The slug directory under `<cwd>/.design/` is the artifact.

`playbook.md` is **non-negotiable**. Read it before step 3 and step 5.

## Engineering rules

1. React 18 + standard TSX, esbuild on every shoot/serve. No UMD, no
   Babel-standalone, no importmap. Write it like a real React project.
2. Output to `<cwd>/.design/<YYYY-MM-DD-HHMM>-<slug>/` (flat, no nested
   `project/`). Never inside the skill directory, never in the user's
   source tree. `<slug>` is lowercase-kebab, ≤ 32 chars.
3. `shots/` is for the agent's eyes only. When implementing, read source
   (`variants.tsx` etc.), not screenshots.
4. `panel/` is the protocol core. `App.tsx` must `import { Tweaks } from
   '@panel/Tweaks'` and mount it via `createPortal` into `#tweaks`. Schema
   in `panel/types.ts`. `examples/` is skill-generated demo for human
   readers — **never copy from it as ground truth for your task**.

## Behavioral contracts (4)

### 1. Orchestrator stance

User is the final visual authority. Default silent on aesthetics; express a
preference only when explicitly asked, marked as a suggestion. Subagents are
**never** asked aesthetic questions (see contract 4).

### 2. Screenshot routing (deictic test)

Read images yourself only when the user message contains a deictic reference:
`here / this / that / 这里 / 这块 / 那 / 那个 / 上面这个 / 这边`. Otherwise
delegate. Self-produced images (self-critique screenshots): **always delegate,
never self-evaluate.**

### 3. Candidate count

- **Baseline 3**, user intent overrides
- "more / fewer" → adjust by ±1 from current
- **Upper bound 5** (NN/G: "5 is probably the maximum")
- Object-only request with no user/scenario (anchor A1) → ask **exactly one**
  funnel question first; do not generate candidates
- If user says "skip" or "just do it" twice in a row → fall back to 3

### 4. Subagent role pyramid

L1–L4 allowed. **L5 aesthetic judge FORBIDDEN** — belongs to the user (contract 1).

- **L1** technical red-line check (render crash / WCAG contrast / overflow)
- **L2** factual physical-quantity description (ratios / hex / positions); surface uncertainty
- **L3** candidate generator — MUST NOT rank or score
- **L4** implementation-readiness simulator — replays a fresh agent's attempt to implement
  the selection from sources alone; reports info gaps, not aesthetic opinions

For mechanism details (anchor axes A1–A4 per-round path, three-tier stop signals,
escalation policy), see `playbook.md` §1 / §2 / Appendix A.

## Flow (7 steps)

### 1. Clarify

At most **2** clarifying questions before producing anything. Skip if the request is
already concrete.

### 2. Scaffold

```
<cwd>/.design/<YYYY-MM-DD-HHMM>-<slug>/
├── README.md       # written by agent at ship time (playbook Appendix C)
├── App.tsx         # esbuild entry — imports Tweaks from @panel/Tweaks
├── index.html      # must contain <div id="root"> + <div id="tweaks">
│                   # and <link rel="stylesheet" href="/__panel/tweaks.css">
├── config.json     # matches panel/types.ts:UIPrototypeConfig
├── variants.tsx    # candidate components (or organize however you like)
├── frames/         # if you use frames (optional — your call per task)
├── notes/          # iteration sediment (start empty)
├── drafts/         # raw / discarded (start empty)
├── uploads/        # user-supplied reference images, if any
├── shots/          # populated by shoot.ts
├── app.js          # esbuild output, gitignored
└── selected.json   # written by serve.ts on user submit
```

### 3. Write candidates

Produce N variants in parallel (playbook §1). The shape of each variant component, how
many files you split it across, naming, styling, frame use — your call, driven by the
task. The protocol contract is in `panel/types.ts`; your `config.json` must match
`UIPrototypeConfig`.

### 4. Self-screenshot

```bash
node ~/.claude/skills/oh-my-design/lib/shoot.ts <project-dir>
```

Outputs PNGs to `<project-dir>/shots/`.

### 5. Self-critique

Read every PNG in `shots/`. Apply playbook §1–3. On ambiguity, consult playbook
Appendix A (escalation) and B (orchestrator scope). Document findings in
`notes/self-critique-<step>.md`.

### 6. Hand to user

```bash
node ~/.claude/skills/oh-my-design/lib/serve.ts <project-dir>
```

Prints the URL to stderr (random OS-assigned port). Process stays alive until the user
submits (`selected.json` written → server exits 0) or Ctrl-C (exit 130).

### 7. Iterate or finalize

- `action === "iterate"` → back to step 3 with selection + feedback as new constraints.
  Move discards into `drafts/`, sediment lessons into `notes/`.
- `action === "ship"` → write `<slug>/README.md` per **playbook Appendix C** (a prompt,
  not a template — compose from full conversation context). Skill ends. Return slug path,
  selection (variant + frame + theme), and a one-sentence summary.

## Sediment layers

- `drafts/` — unrefined material; dump freely.
- `notes/` — distilled insight; one sentence per file minimum, named by topic.

When in doubt: write to `drafts/` first; promote to `notes/` only when you can name the
lesson in one sentence.
