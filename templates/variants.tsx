// variants.tsx — REPLACE this file each run with N candidate components.
//
// Export each candidate as a named export. App.tsx picks them up via
// `import * as Variants` and looks them up by name (the same names
// listed in `config.json`'s `variants` array, e.g. "VariantA").
//
// The variant components should fill their parent (the frame): use
// `width: '100%'`, `height: '100%'`, no fixed dimensions.

import type { FC } from 'react';
import type { ThemeName } from './types.ts';

interface VariantProps {
  theme?: ThemeName;
}

export const VariantA: FC<VariantProps> = ({ theme = 'light' }) => {
  const isDark = theme === 'dark';
  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: isDark ? '#0a0a0a' : '#fafafa',
      color: isDark ? '#fafafa' : '#0f0f10',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 14, opacity: 0.6, marginBottom: 8 }}>VARIANT A</div>
        <div style={{ fontSize: 28, fontWeight: 700 }}>Replace me with a real prototype.</div>
      </div>
    </div>
  );
};

export const VariantB: FC<VariantProps> = ({ theme = 'light' }) => {
  const isDark = theme === 'dark';
  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: isDark ? '#1f1f22' : '#fff5e6',
      color: isDark ? '#fde68a' : '#7c2d12',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 14, opacity: 0.6, marginBottom: 8 }}>VARIANT B</div>
        <div style={{ fontSize: 28, fontWeight: 700 }}>(another visual approach)</div>
      </div>
    </div>
  );
};
