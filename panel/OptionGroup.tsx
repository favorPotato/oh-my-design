// panel/OptionGroup.tsx — uniform abstraction over view / variant / frame
// / theme pickers. Each picker is a labeled row of pill buttons; the
// active one is filled. Eliminates the four near-identical map blocks
// in the original Tweaks component.

import type { ReactElement } from 'react';
import type { OptionGroupProps } from './types.ts';

export function OptionGroup<T extends string>({
  title,
  options,
  value,
  onChange,
  testidPrefix,
  labelFor,
}: OptionGroupProps<T>): ReactElement {
  return (
    <div className="group">
      <h4>{title}</h4>
      <div className="row">
        {options.map((opt) => (
          <button
            key={opt}
            className={`opt${opt === value ? ' active' : ''}`}
            data-testid={`${testidPrefix}-${opt}`}
            onClick={() => onChange(opt)}
          >
            {labelFor ? labelFor(opt) : opt}
          </button>
        ))}
      </div>
    </div>
  );
}
