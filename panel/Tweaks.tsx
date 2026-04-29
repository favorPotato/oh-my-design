// panel/Tweaks.tsx — the Tweaks panel: the user's only interface for
// switching variants / frames / themes / view, leaving feedback, and
// submitting (Iterate / Ship). All state lives in the host App; this
// component renders + dispatches.
//
// The panel is collapsed by default to a small ⚙ fab in the corner so
// it does not interfere with screenshot review. Clicking the fab toggles
// a full options body. The body is rendered with the `hidden` attribute
// when collapsed so its data-testid buttons remain programmatically
// clickable from shoot.ts (no UI flow needed to set state for shots).
//
// The host is expected to mount this into a `#tweaks` portal target,
// so that #tweaks CSS in panel/tweaks.css applies. See
// examples/index.html for the canonical mount.

import { useState } from 'react';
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

  const [open, setOpen] = useState<boolean>(false);

  if (submitted) {
    return (
      <div className="tweaks-body">
        <Submitted />
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        className="tweaks-fab"
        data-testid="panel-fab"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close Tweaks panel' : 'Open Tweaks panel'}
        aria-expanded={open}
      >
        {open ? '×' : '⚙'}
      </button>

      <div className="tweaks-body" hidden={!open}>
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
      </div>
    </>
  );
};
