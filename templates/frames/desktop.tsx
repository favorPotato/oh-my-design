// frames/desktop.tsx — macOS-style browser window chrome.

import type { FC } from 'react';
import type { FrameProps } from '../types.ts';

interface DesktopFrameProps extends FrameProps {
  url?: string;
}

export const DesktopFrame: FC<DesktopFrameProps> = ({
  children,
  width = 880,
  height = 560,
  theme = 'light',
  url = 'app.local',
}) => {
  const isDark = theme === 'dark';
  const chromeBg = isDark ? '#1f1f22' : '#e6e6e9';
  const chromeBorder = isDark ? '#2e2e33' : '#d1d1d6';
  const addrBg = isDark ? '#2a2a2f' : '#fafafa';
  const addrText = isDark ? '#d4d4d8' : '#52525b';
  return (
    <div style={{
      width, height,
      borderRadius: 12,
      overflow: 'hidden',
      boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
      display: 'flex',
      flexDirection: 'column',
      background: isDark ? '#0a0a0a' : '#ffffff',
      border: `1px solid ${chromeBorder}`,
    }}>
      {/* traffic lights + address bar */}
      <div style={{
        height: 38,
        background: chromeBg,
        borderBottom: `1px solid ${chromeBorder}`,
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '0 14px',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff5f57' }} />
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#febc2e' }} />
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#28c840' }} />
        </div>
        <div style={{
          flex: 1, height: 24, borderRadius: 6,
          background: addrBg, color: addrText,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 11, letterSpacing: 0.2,
        }}>
          {url}
        </div>
      </div>
      <div style={{ flex: 1, overflow: 'auto', background: isDark ? '#0a0a0a' : '#ffffff' }}>
        {children}
      </div>
    </div>
  );
};
