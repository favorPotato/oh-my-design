// panel/types.ts — protocol SSOT for the oh-my-design Tweaks panel.
//
// This file is the single source of truth for the contract between the
// skill's runtime (lib/build.ts / shoot.ts / serve.ts) and any prototype
// app the agent produces under .design/<slug>/. Both lib/types.ts and
// examples/types.ts re-export from here.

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

// Payload posted by Tweaks → POST /__pick → written verbatim to selected.json.
export interface SelectedPick {
  action: SubmitAction;
  variant: string;
  frame: FrameKey;
  theme: ThemeName;
  view: ViewMode;
  feedback: string;
  timestamp: string;
}

// Tweaks component props (state lifted to the host App).
export interface TweaksProps {
  view: ViewMode;       setView: (v: ViewMode) => void;
  variant: string;      setVariant: (v: string) => void;
  frame: FrameKey;      setFrame: (f: FrameKey) => void;
  theme: ThemeName;     setTheme: (t: ThemeName) => void;
  feedback: string;     setFeedback: (s: string) => void;
  variants: VariantSpec[];
  frames: FrameKey[];
  themes: ThemeName[];
  submitted: boolean;
  onSubmit: (action: SubmitAction) => void;
}

export interface OptionGroupProps<T extends string> {
  title: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  /** testid prefix; final id = `${testidPrefix}-${option}` */
  testidPrefix: string;
  /** optional label override per option (defaults to option key as-is) */
  labelFor?: (opt: T) => string;
}

export interface FeedbackProps {
  value: string;
  onChange: (s: string) => void;
}

export interface ActionsProps {
  onSubmit: (action: SubmitAction) => void;
}
