// panel/Submitted.tsx — terminal state shown after the user submits a pick.

import type { FC } from 'react';

export const Submitted: FC = () => (
  <div className="submitted" data-testid="submitted-banner">
    <div style={{ fontWeight: 600, color: '#22c55e', marginBottom: 4 }}>✓ Submitted</div>
    <div>The agent has your selection. You can close this tab.</div>
  </div>
);
