// frames/ios.tsx — iPhone (Dynamic Island era) device frame.

import type { FC } from 'react';
import type { FrameProps } from '../types.ts';

const IOS_C = {
  bgLight: '#ffffff',
  bgDark:  '#000000',
  textLight: '#000000',
  textDark:  '#ffffff',
  frameBorder: '#1c1c1e',
};

interface DarkProp { dark?: boolean }

const IOSStatusBar: FC<DarkProp> = ({ dark = false }) => {
  const c = dark ? IOS_C.textDark : IOS_C.textLight;
  return (
    <div style={{
      height: 54, display: 'flex', alignItems: 'flex-end',
      justifyContent: 'space-between',
      padding: '0 28px 8px',
      position: 'relative',
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
      fontSize: 17, fontWeight: 600, color: c,
      flexShrink: 0,
    }}>
      <span>9:41</span>
      <div style={{
        position: 'absolute', left: '50%', top: 11,
        transform: 'translateX(-50%)',
        width: 124, height: 36, borderRadius: 22, background: '#000',
      }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <svg width="18" height="11" viewBox="0 0 18 11">
          <rect x="0" y="7" width="3" height="4" rx="0.5" fill={c}/>
          <rect x="5" y="5" width="3" height="6" rx="0.5" fill={c}/>
          <rect x="10" y="2" width="3" height="9" rx="0.5" fill={c}/>
          <rect x="15" y="0" width="3" height="11" rx="0.5" fill={c}/>
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13">
          <rect x="0.5" y="0.5" width="22" height="12" rx="3" stroke={c} strokeOpacity="0.4" fill="none"/>
          <rect x="2" y="2" width="19" height="9" rx="2" fill={c}/>
          <rect x="24" y="4" width="2" height="5" rx="1" fill={c} fillOpacity="0.4"/>
        </svg>
      </div>
    </div>
  );
};

const IOSHomeIndicator: FC<DarkProp> = ({ dark = false }) => (
  <div style={{
    height: 34, display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    paddingBottom: 8, flexShrink: 0,
  }}>
    <div style={{
      width: 134, height: 5, borderRadius: 3,
      background: dark ? IOS_C.textDark : IOS_C.textLight,
    }} />
  </div>
);

export const IOSFrame: FC<FrameProps> = ({
  children,
  width = 393,
  height = 852,
  theme = 'light',
}) => {
  const dark = theme === 'dark';
  return (
    <div style={{
      width, height,
      borderRadius: 54,
      overflow: 'hidden',
      background: dark ? IOS_C.bgDark : IOS_C.bgLight,
      border: `10px solid ${IOS_C.frameBorder}`,
      boxShadow: '0 30px 80px rgba(0,0,0,0.3)',
      display: 'flex',
      flexDirection: 'column',
      boxSizing: 'border-box',
      color: dark ? IOS_C.textDark : IOS_C.textLight,
    }}>
      <IOSStatusBar dark={dark} />
      <div style={{ flex: 1, overflow: 'auto' }}>{children}</div>
      <IOSHomeIndicator dark={dark} />
    </div>
  );
};
