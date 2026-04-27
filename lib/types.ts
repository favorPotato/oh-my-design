// lib/types.ts — Node-side schema for the contract between this skill's
// runtime (shoot.ts / serve.ts) and the project files copied
// out into `<cwd>/.design/<slug>/project/` (config.json + selected.json).
//
// Kept as a small, separate copy of the types defined in
// `templates/types.ts` on purpose: the `templates/` tree is meant to be
// portable scaffolding material that gets duplicated per run, so the
// Node-side code shouldn't reach across into it. If you change one of
// these shapes, update both files (they're each ~40 lines).

export type ThemeName = 'light' | 'dark';
export type FrameKey = 'bare' | 'android' | 'ios' | 'desktop';
export type ViewMode = 'canvas' | 'focus';
export type SubmitAction = 'iterate' | 'ship';

export interface VariantSpec {
  key: string;
  label?: string;
}

export interface UIPrototypeConfig {
  title: string;
  variants: VariantSpec[];
  frames: FrameKey[];
  themes: ThemeName[];
  defaults: {
    view: ViewMode;
    variant: string | null;
    frame: FrameKey;
    theme: ThemeName;
  };
}

export interface SelectedPick {
  action: SubmitAction;
  variant: string;
  frame: FrameKey;
  theme: ThemeName;
  view: ViewMode;
  feedback: string;
  timestamp: string;
}
