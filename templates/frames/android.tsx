// frames/android.tsx — Material 3 Android device frame.
// Adapted from Anthropic's claude.ai/design android-frame.jsx.

import type { FC } from 'react';
import type { FrameProps } from '../types.ts';

const ANDROID_C = {
  surface: '#f4fbf8',
  surfaceDark: '#1d1b20',
  onSurface: '#171d1b',
  onSurfaceDark: '#e6e1e5',
  frameBorder: 'rgba(116,119,117,0.5)',
};

interface DarkProp { dark?: boolean }

const AndroidStatusBar: FC<DarkProp> = ({ dark = false }) => {
  const c = dark ? '#fff' : ANDROID_C.onSurface;
  return (
    <div style={{
      height: 36, display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', padding: '0 16px',
      position: 'relative',
      fontFamily: 'Roboto, system-ui, sans-serif',
      fontSize: 13, fontWeight: 500, color: c,
      flexShrink: 0,
    }}>
      <span>9:30</span>
      <div style={{
        position: 'absolute', left: '50%', top: 8,
        transform: 'translateX(-50%)',
        width: 22, height: 22, borderRadius: 100, background: '#2e2e2e',
      }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <svg width="14" height="14" viewBox="0 0 16 16">
          <path d="M8 13.3L.67 5.97a10.37 10.37 0 0114.66 0L8 13.3z" fill={c}/>
        </svg>
        <svg width="14" height="14" viewBox="0 0 16 16">
          <rect x="3.75" y="2" width="8.5" height="13" rx="1.5" fill={c}/>
          <rect x="5.5" y="0.9" width="5" height="2" rx="0.5" fill={c}/>
        </svg>
      </div>
    </div>
  );
};

const AndroidNavBar: FC<DarkProp> = ({ dark = false }) => (
  <div style={{
    height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  }}>
    <div style={{
      width: 108, height: 4, borderRadius: 2,
      background: dark ? '#fff' : ANDROID_C.onSurface, opacity: 0.4,
    }} />
  </div>
);

export const AndroidFrame: FC<FrameProps> = ({
  children,
  width = 412,
  height = 892,
  theme = 'light',
}) => {
  const dark = theme === 'dark';
  return (
    <div style={{
      width, height,
      borderRadius: 36,
      overflow: 'hidden',
      background: dark ? ANDROID_C.surfaceDark : ANDROID_C.surface,
      border: `8px solid ${ANDROID_C.frameBorder}`,
      boxShadow: '0 30px 80px rgba(0,0,0,0.25)',
      display: 'flex',
      flexDirection: 'column',
      boxSizing: 'border-box',
      color: dark ? ANDROID_C.onSurfaceDark : ANDROID_C.onSurface,
    }}>
      <AndroidStatusBar dark={dark} />
      <div style={{ flex: 1, overflow: 'auto' }}>{children}</div>
      <AndroidNavBar dark={dark} />
    </div>
  );
};
