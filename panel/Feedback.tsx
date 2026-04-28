// panel/Feedback.tsx — free-form feedback textarea inside the Tweaks panel.

import type { FC } from 'react';
import type { FeedbackProps } from './types.ts';

export const Feedback: FC<FeedbackProps> = ({ value, onChange }) => (
  <div className="group">
    <h4>Feedback (optional)</h4>
    <div className="row">
      <textarea
        data-testid="feedback-input"
        placeholder="e.g. Like B's color but A's spacing — try smaller radius"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  </div>
);
