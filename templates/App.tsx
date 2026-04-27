// App.tsx — generic shell for the oh-my-design skill.
// The agent rarely touches this file; per-run customization happens in:
//   • `variants.tsx` — the candidate React components
//   • `config.json`  — title, which frames/themes are enabled, defaults
//
// Both are loaded at runtime, so this entry stays universal.

import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import type { ReactNode, FC } from 'react';
import type {
  ThemeName, FrameKey, ViewMode, SubmitAction,
  VariantSpec, UIPrototypeConfig, FrameProps,
} from './types.ts';
import { BareFrame } from './frames/bare.tsx';
import { AndroidFrame } from './frames/android.tsx';
import { IOSFrame } from './frames/ios.tsx';
import { DesktopFrame } from './frames/desktop.tsx';
import * as Variants from './variants.tsx';

type FrameComponent = FC<FrameProps>;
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

function VariantCard({ variantKey, frame, theme, label, name }: VariantCardProps) {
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
}

interface AppProps {
  config: UIPrototypeConfig;
}

function App({ config }: AppProps) {
  const variants = config.variants;
  const frames   = config.frames;
  const themes   = config.themes;

  const [view,    setView]    = useState<ViewMode>(config.defaults.view);
  const [variant, setVariant] = useState<string>(config.defaults.variant || (variants[0]?.key ?? ''));
  const [frame,   setFrame]   = useState<FrameKey>(config.defaults.frame);
  const [theme,   setTheme]   = useState<ThemeName>(config.defaults.theme);
  const [feedback, setFeedback] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.style.colorScheme = theme;
    document.body.style.background = theme === 'dark' ? '#0a0a0a' : '#ece9e2';
    document.body.style.color = theme === 'dark' ? '#fafafa' : '#0f0f10';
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
    }).then(r => {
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
            <VariantCard key={v.key} variantKey={v.key}
                         frame={frame} theme={theme}
                         label={v.label} name={v.key} />
          ))}
        </div>
      ) : (
        <div className="focus">
          <VariantCard variantKey={variant} frame={frame} theme={theme} />
        </div>
      )}

      {tweaksHost && createPortal(
        <Tweaks
          view={view}        setView={setView}
          variant={variant}  setVariant={setVariant}
          frame={frame}      setFrame={setFrame}
          theme={theme}      setTheme={setTheme}
          feedback={feedback} setFeedback={setFeedback}
          variants={variants} frames={frames} themes={themes}
          submitted={submitted}
          onSubmit={submit}
        />,
        tweaksHost,
      )}
    </>
  );
}

interface TweaksProps {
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

function Tweaks(props: TweaksProps) {
  const {
    view, setView, variant, setVariant, frame, setFrame, theme, setTheme,
    feedback, setFeedback, variants, frames, themes, submitted, onSubmit,
  } = props;

  if (submitted) {
    return (
      <div className="submitted" data-testid="submitted-banner">
        <div style={{ fontWeight: 600, color: '#22c55e', marginBottom: 4 }}>✓ Submitted</div>
        <div>The agent has your selection. You can close this tab.</div>
      </div>
    );
  }

  const Group = ({ title, children }: { title: string; children: ReactNode }) => (
    <div className="group">
      <h4>{title}</h4>
      <div className="row">{children}</div>
    </div>
  );

  return (
    <>
      <Group title="View">
        <button className={`opt${view === 'canvas' ? ' active' : ''}`}
                data-testid="view-canvas"
                onClick={() => setView('canvas')}>All side-by-side</button>
        <button className={`opt${view === 'focus' ? ' active' : ''}`}
                data-testid="view-focus"
                onClick={() => setView('focus')}>Zoom one</button>
      </Group>

      {view === 'focus' && (
        <Group title="Variant">
          {variants.map(v => (
            <button key={v.key}
                    className={`opt${variant === v.key ? ' active' : ''}`}
                    data-testid={`variant-${v.key}`}
                    onClick={() => setVariant(v.key)}>{v.key}</button>
          ))}
        </Group>
      )}

      {frames.length > 1 && (
        <Group title="Frame">
          {frames.map(f => (
            <button key={f}
                    className={`opt${frame === f ? ' active' : ''}`}
                    data-testid={`frame-${f}`}
                    onClick={() => setFrame(f)}>{f}</button>
          ))}
        </Group>
      )}

      {themes.length > 1 && (
        <Group title="Theme">
          {themes.map(t => (
            <button key={t}
                    className={`opt${theme === t ? ' active' : ''}`}
                    data-testid={`theme-${t}`}
                    onClick={() => setTheme(t)}>{t}</button>
          ))}
        </Group>
      )}

      <Group title="Feedback (optional)">
        <textarea
          data-testid="feedback-input"
          placeholder="e.g. Like B's color but A's spacing — try smaller radius"
          value={feedback}
          onChange={e => setFeedback(e.target.value)}
        />
      </Group>

      <div className="actions">
        <button className="action iterate"
                data-testid="submit-iterate"
                onClick={() => onSubmit('iterate')}>Iterate</button>
        <button className="action ship"
                data-testid="submit-ship"
                onClick={() => onSubmit('ship')}>Ship it</button>
      </div>
    </>
  );
}

// Top-level await: Chrome 89+ supports it inside <script type="module">,
// and esbuild's `target: es2022` keeps it as-is in the output bundle.
const config = await fetch('./config.json').then(r => r.json()) as UIPrototypeConfig;

const rootEl = document.getElementById('root');
if (rootEl) {
  document.title = config.title;
  createRoot(rootEl).render(<App config={config} />);
}
