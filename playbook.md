# UI tuning playbook

The ship-time README prompt — referenced from SKILL.md flow step 7.

## Ship-time README prompt

When the user clicks **Ship it** (`selected.json.action === "ship"`), write
`<slug>/README.md` as a self-describing manifest. The next reader may be:

- the same agent in the same conversation (already has full context — README is redundant for it but harmless)
- the same agent in a future conversation (no context — README is the only bootstrap)
- a different agent (e.g. user shares the slug dir to a teammate)

Treat the README as written for the **no-context reader** by default;
same-context readers will skim past.

### Required sections (in this order)

Skip a section only if it has no content; never invent content to fill it.

1. **Original request** — one paragraph paraphrasing what the user asked for.
   Pull from the opening turns of the conversation.
2. **Selection** — variant key, frame, theme (verbatim from `selected.json`).
3. **Why this variant** — 2–3 bullets distilled from `selected.json.feedback`
   plus your own observation during iteration. Be specific. **If rationale
   is thin** (e.g. user clicked Ship without feedback), say so explicitly:
   *"User picked without comment."* Do NOT manufacture reasons.
4. **Discarded variants** — for each candidate not selected, one line:
   `<key> — <one-line why dropped>` (key matches `config.json:variants[].key`).
   If you can't recall why, say *"discarded without recorded rationale"*.
5. **Reading guide for the next reader** — explicit "read X, skip Y" against
   the slug dir (paths relative to `<slug>/`):
   - **Read**: the selected variant's source (whichever file holds it,
     typically `variants.tsx`) and `selected.json`
   - **Skip**: `shots/` (agent's self-critique, not reference) and `app.js`
     (esbuild output)
   - **Consult**: `uploads/` if user supplied reference images, `notes/` for
     iteration rationale, `drafts/` for context on dropped approaches
6. **Open questions** — anything the user didn't pin down (omit section
   if none).

### Anti-hallucination guard

The README is a **factual record** of what happened, not a marketing
document. If you don't know, say so. If feedback is empty, write that.
If iteration was short, that's fine to say.
