// panel/Actions.tsx — Iterate / Ship buttons. The host wires onSubmit to
// the network call (POST /__pick); this component is purely visual.

import type { FC } from 'react';
import type { ActionsProps } from './types.ts';

export const Actions: FC<ActionsProps> = ({ onSubmit }) => (
  <div className="actions">
    <button
      className="action iterate"
      data-testid="submit-iterate"
      onClick={() => onSubmit('iterate')}
    >
      Iterate
    </button>
    <button
      className="action ship"
      data-testid="submit-ship"
      onClick={() => onSubmit('ship')}
    >
      Ship it
    </button>
  </div>
);
