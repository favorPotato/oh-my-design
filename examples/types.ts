// examples/types.ts — re-exports the protocol SSOT from panel/types.ts
// and adds FrameProps (frames are an examples concern, not a panel one).

export type {
  ThemeName,
  FrameKey,
  ViewMode,
  SubmitAction,
  VariantSpec,
  UIPrototypeConfig,
  SelectedPick,
} from '../panel/types.ts';

import type { ReactNode } from 'react';
import type { ThemeName } from '../panel/types.ts';

export interface FrameProps {
  children?: ReactNode;
  width?: number;
  height?: number;
  theme?: ThemeName;
}
