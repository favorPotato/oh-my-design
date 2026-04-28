// lib/types.ts — re-export of the protocol SSOT from panel/types.ts so
// the Node side (shoot.ts / serve.ts) reads the same shapes the browser
// side does. Single source of truth lives in panel/.

export type {
  ThemeName,
  FrameKey,
  ViewMode,
  SubmitAction,
  VariantSpec,
  UIPrototypeConfig,
  SelectedPick,
} from '../panel/types.ts';
