// Browser-side schema for the oh-my-design skill — imported by App.tsx,
// variants.tsx, and frames/*.tsx (all bundled into app.js by esbuild via
// `lib/build.ts`). The Node side keeps its own copy at `lib/types.ts`;
// if you change one of these shapes, update both files (each ~40 lines).

import type { ReactNode } from 'react';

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

export interface FrameProps {
  children?: ReactNode;
  width?: number;
  height?: number;
  theme?: ThemeName;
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
