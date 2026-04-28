// panel/Tweaks.tsx — the Tweaks panel: the user's only interface for
// switching variants / frames / themes / view, leaving feedback, and
// submitting (Iterate / Ship). All state lives in the host App; this
// component renders + dispatches.
//
// The host is expected to mount this into a `#tweaks` portal target,
// so that #tweaks CSS in panel/tweaks.css applies. See
// examples/index.html for the canonical mount.

import type { FC } from 'react';
import type {
  TweaksProps, ViewMode, FrameKey, ThemeName,
} from './types.ts';
import { OptionGroup } from './OptionGroup.tsx';
import { Feedback } from './Feedback.tsx';
import { Actions } from './Actions.tsx';
import { Submitted } from './Submitted.tsx';

export const Tweaks: FC<TweaksProps> = (props) => {
  const {
    view, setView,
    variant, setVariant,
    frame, setFrame,
    theme, setTheme,
    feedback, setFeedback,
    variants, frames, themes,
    submitted, onSubmit,
  } = props;

  if (submitted) return <Submitted />;

  return (
    <>
      <OptionGroup<ViewMode>
        title="View"
        options={['canvas', 'focus'] as const}
        value={view}
        onChange={setView}
        testidPrefix="view"
        labelFor={(v) => (v === 'canvas' ? 'All side-by-side' : 'Zoom one')}
      />

      {view === 'focus' && variants.length > 0 && (
        <OptionGroup<string>
          title="Variant"
          options={variants.map((v) => v.key)}
          value={variant}
          onChange={setVariant}
          testidPrefix="variant"
        />
      )}

      {frames.length > 1 && (
        <OptionGroup<FrameKey>
          title="Frame"
          options={frames}
          value={frame}
          onChange={setFrame}
          testidPrefix="frame"
        />
      )}

      {themes.length > 1 && (
        <OptionGroup<ThemeName>
          title="Theme"
          options={themes}
          value={theme}
          onChange={setTheme}
          testidPrefix="theme"
        />
      )}

      <Feedback value={feedback} onChange={setFeedback} />
      <Actions onSubmit={onSubmit} />
    </>
  );
};
