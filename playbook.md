# UI tuning playbook

Distilled from a long iteration session aligning a UI prototype to a web
mockup, plus the 2026-04-27 subagent / screenshot / scoring policy
revision and the tool-to-skill mindshift. The 3 rules + 3 appendices
below are what the design agent must internalize before producing or
judging visuals.

---

## 1. Parallel candidates over serial iteration

Produce **3 candidates in parallel** (baseline; user intent overrides per
SKILL.md contract 3), screenshot all of them, let the user pick one.
Side-by-side exposes axes of variation that single-track tuning would
miss.

### Anchor axis (A1–A4) — per-round path

| Level  | Anchor                                 | Path                                                  |
|--------|----------------------------------------|-------------------------------------------------------|
| **A4** | visual mockup / screenshot supplied    | 1–2 candidates + high-fidelity audit                  |
| **A3** | named-entity ("shadcn / Linear style") | 2–3 candidates dual-track (1 strict + 1–2 variations) |
| **A2** | adjective ("modern / playful")         | 3 candidates (baseline)                               |
| **A1** | no anchor / vague ("a settings page")  | ask 1 funnel question first                           |

Examples:

- A4 → user uploads `inspiration.png` + "make it like this" → 1–2 high-fidelity
- A3 → "use a shadcn-style button" → 2–3 (1 strict shadcn + 1–2 stylistic)
- A2 → "make it feel modern" → 3 candidates exploring "modern"
- A1 → "design a UI for me" → ask "Who's using this and what's the primary action?"

**Apply at:** step 3 (writing variants).

---

## 2. Stop-iterating signals (three tiers, no absolute scores)

Absolute numeric scores (decimal-style ratings) are unreliable in
reference-free settings — drop them. Use three signal tiers:

(a) **Technical red-lines pass/fail** (binary; MUST pass).
Examples: WCAG 4.5:1 contrast, no render crash, no overflow.

(b) **Pairwise candidate comparison — for constraint matching ONLY**
(e.g. "does A or B better match the user keyword 'minimal'?").
Note: pairwise is **MORE fragile** under distractor features
(arXiv:2504.14716 — pairwise flip rate ~35% vs absolute ~9%).
Never use it as an aesthetic verdict; never treat it as a
reliability upgrade over pointwise.

(c) **User behavior signals** (instant pick / silence / feedback
keywords) — **the highest-priority signal we have, but still
noisy**. Sluggish / contradictory / preference-reversing users
do happen. If (c) is silent or contradictory after 2 rounds,
escalate (see escalation appendix).

**Fallback if absolute scoring is unavoidable** (e.g. user explicitly
asks "give it a score"): use **integer 1–5 scale only**. Never decimals
(8.5 / 9.6) or percentages (0–100). G-Eval (arXiv:2303.16634) notes
distortion in both 1–5 ("3 dominates") and 1–100 ("90/95 spike"); the
proper fix is token-probability weighting, which we don't run here. 1–5
is therefore an engineering compromise: narrower scale reduces free
parameter space and hallucination surface, not a quantified superiority.

**Apply at:** step 5 and step 6 (handing to user).

---

## 3. Diagnose color-contrast before geometry

When something looks "invisible / clipped / cut off", the first hypothesis
is **almost always color-contrast**, not geometry:

- panel background vs surrounding background contrast
- border alpha
- fill color on its actual backdrop

Only after color is ruled out should you suspect `clip` / shape / offset /
z-order. Same-color invisibility gets repeatedly mistaken for clip-failure
bugs.

**Apply at:** step 5, and any time the user reports something "missing".

---

## Appendix A · Escalation policy (alert-fatigue avoidance)

Per AHRQ alert-fatigue research (33–96% of clinical alerts are ignored),
not every subagent disagreement / silence / ambiguity should interrupt
the user. Separate two upgrade types:

### Blocking upgrades (user MUST answer before proceeding)

- Technical red-line conflicts (rule 1 fails)
- **Hard cap: ≤ 2 per session.** If the cap is reached, demote subsequent
  events to passive nudges.

### Passive nudges (user MAY ignore; surfaced as side-notes)

- Sluggish / contradictory stop signal (rule 2c after 2 rounds)
- Low-confidence subagent factual claim (single-subagent mode; if user
  explicitly requested multi-subagent and they disagree, that becomes
  blocking instead)

Render passive nudges as side-notes on the candidate panel; do NOT block
the flow.

---

## Appendix B · Orchestrator's logical-consistency scope

The agent's "logical consistency" check covers ONLY:

- **Intent-output alignment** — user said "dark mode" but variants output
  light → flag and fix
- **Self-contradiction** — agent's earlier description / decision conflicts
  with current state → flag

It does **NOT** cover:

- **Image-vs-description fidelity** — whether a screenshot matches a
  prose description. This requires reading the image, which falls under
  SKILL.md contract 2 (screenshot routing). If no deixis present →
  subagent owns this check, not the orchestrator. The orchestrator does
  **not** read images to verify fidelity.

---

## Appendix C · Ship-time README prompt

When the user clicks **Ship it** (`selected.json.action === "ship"`),
write `<slug>/README.md` as a self-describing manifest. The next reader
may be:

- the same agent in the same conversation (already has full context — README is redundant for it but harmless)
- the same agent in a future conversation (no context — README is the only bootstrap)
- a different agent (e.g. user shares the slug dir to a teammate)

Treat the README as written for the **no-context reader** by default;
same-context readers will skim past.

### Required sections (in this order)

Skip a section only if it has no content; never invent content to fill it.

1. **Original request** — one paragraph paraphrasing what the user
   asked for. Pull from the opening turns of the conversation.
2. **Selection** — variant key, frame, theme (verbatim from
   `selected.json`).
3. **Why this variant** — 2–3 bullets distilled from
   `selected.json.feedback` plus your own observation during iteration.
   Be specific. **If rationale is thin** (e.g. user clicked Ship without
   feedback), say so explicitly: *"User picked without comment."* Do NOT
   manufacture reasons.
4. **Discarded variants** — for each non-selected export in
   `variants.tsx`, one line: `VariantX — <one-line why dropped>`. If you
   can't recall why, say *"discarded without recorded rationale"*.
5. **Reading guide for the next reader** — explicit "read X, skip Y":
    - **Read**: `project/variants.tsx` (find the selected export),
      `project/selected.json`
    - **Skip**: `project/shots/` (agent's self-critique, not reference),
      `project/app.js` (esbuild output)
    - **Consult**: `project/uploads/` if user supplied reference images,
      `project/notes/` for iteration rationale, `project/drafts/` for
      context on dropped approaches
6. **Open questions** — anything the user didn't pin down (omit section
   if none).

### Anti-hallucination guard

The README is a **factual record** of what happened, not a marketing
document. If you don't know, say so. If feedback is empty, write that.
If iteration was short, that's fine to say.

### Why this is a prompt, not a template

Templates with `{{placeholder}}` fields force the agent to fill or fake
every slot. A prompt with required sections + explicit "say so if thin"
lets the agent be honest about gaps. Honest manifest > fake completeness.
