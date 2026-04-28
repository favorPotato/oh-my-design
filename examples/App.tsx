// examples/App.tsx — host shell that loads config.json, renders the
// variants in canvas/focus mode, and mounts <Tweaks /> from @panel into
// the #tweaks portal target. The agent-produced .design/<slug>/App.tsx
// is expected to follow the same pattern (App.tsx is the esbuild entry).

import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import type { FC } from 'react';
import type {
  ThemeName, FrameKey, ViewMode, SubmitAction,
  VariantSpec, UIPrototypeConfig, FrameProps,
} from './types.ts';
import { Tweaks } from '@panel/Tweaks';
import { BareFrame }    from './frames/bare.tsx';
import { AndroidFrame } from './frames/android.tsx';
import { IOSFrame }     from './frames/ios.tsx';
import { DesktopFrame } from './frames/desktop.tsx';
import * as Variants from './variants.tsx';

type FrameComponent   = FC<FrameProps>;
type VariantComponent = FC<{ theme?: ThemeName }>;

const FRAMES: Record<FrameKey, FrameComponent> = {
  bare: BareFrame,
  android: AndroidFrame,
  ios: IOSFrame,
  desktop: DesktopFrame,
};

function lookupVariant(name: string): VariantComponent | undefined {
  return (Variants as Record<string, unknown>)[name] as VariantComponent | undefined;
}

interface VariantCardProps {
  variantKey: string;
  frame: FrameKey;
  theme: ThemeName;
  label?: string;
  name?: string;
}

const VariantCard: FC<VariantCardProps> = ({ variantKey, frame, theme, label, name }) => {
  const Frame = FRAMES[frame] ?? BareFrame;
  const Component = lookupVariant(variantKey);
  if (!Component) {
    return (
      <div style={{ padding: 24, color: '#dc2626', fontFamily: 'monospace' }}>
        Variant component <code>{variantKey}</code> is not exported by{' '}
        <code>variants.tsx</code>.
      </div>
    );
  }
  return (
    <div className="card">
      <Frame theme={theme}>
        <Component theme={theme} />
      </Frame>
      {label && <div className="label">{label}</div>}
      {name && <div className="name">{name}</div>}
    </div>
  );
};

interface AppProps { config: UIPrototypeConfig }

const App: FC<AppProps> = ({ config }) => {
  const { variants, frames, themes } = config;

  const [view,     setView]     = useState<ViewMode>(config.defaults.view);
  const [variant,  setVariant]  = useState<string>(config.defaults.variant || (variants[0]?.key ?? ''));
  const [frame,    setFrame]    = useState<FrameKey>(config.defaults.frame);
  const [theme,    setTheme]    = useState<ThemeName>(config.defaults.theme);
  const [feedback, setFeedback] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.style.colorScheme = theme;
    document.body.style.background = theme === 'dark' ? '#0a0a0a' : '#ece9e2';
    document.body.style.color      = theme === 'dark' ? '#fafafa' : '#0f0f10';
  }, [theme]);

  function submit(action: SubmitAction): void {
    fetch('/__pick', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        action, variant, frame, theme, view,
        feedback: feedback.trim(),
        timestamp: new Date().toISOString(),
      }),
    }).then((r) => {
      if (r.ok) setSubmitted(true);
    }).catch(() => {
      alert('Could not reach the local server. Is serve.ts still running?');
    });
  }

  const tweaksHost = document.getElementById('tweaks');

  return (
    <>
      {view === 'canvas' ? (
        <div className="canvas">
          {variants.map((v: VariantSpec) => (
            <VariantCard
              key={v.key}
              variantKey={v.key}
              frame={frame} theme={theme}
              label={v.label} name={v.key}
            />
          ))}
        </div>
      ) : (
        <div className="focus">
          <VariantCard variantKey={variant} frame={frame} theme={theme} />
        </div>
      )}

      {tweaksHost && createPortal(
        <Tweaks
          view={view}         setView={setView}
          variant={variant}   setVariant={setVariant}
          frame={frame}       setFrame={setFrame}
          theme={theme}       setTheme={setTheme}
          feedback={feedback} setFeedback={setFeedback}
          variants={variants} frames={frames} themes={themes}
          submitted={submitted}
          onSubmit={submit}
        />,
        tweaksHost,
      )}
    </>
  );
};

const config = await fetch('./config.json').then((r) => r.json()) as UIPrototypeConfig;

const rootEl = document.getElementById('root');
if (rootEl) {
  document.title = config.title;
  createRoot(rootEl).render(<App config={config} />);
}
