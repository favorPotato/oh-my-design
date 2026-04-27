// frames/bare.tsx — no chrome. Just a light shadow + rounded corners
// so the variant has a defined edge against the canvas background.

import type { FC } from 'react';
import type { FrameProps } from '../types.ts';

export const BareFrame: FC<FrameProps> = ({
  children,
  width = 640,
  height = 420,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  return (
    <div style={{
      width, height,
      borderRadius: 12,
      overflow: 'hidden',
      background: isDark ? '#0a0a0a' : '#ffffff',
      color: isDark ? '#fafafa' : '#0f0f10',
      boxShadow: isDark
        ? '0 24px 64px rgba(0,0,0,0.5)'
        : '0 24px 64px rgba(0,0,0,0.08)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {children}
    </div>
  );
};
