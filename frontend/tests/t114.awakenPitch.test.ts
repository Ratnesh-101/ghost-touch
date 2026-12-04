import { describe, expect, it } from 'vitest';
import { getEarconSteps } from '../src/drivers/audio';

describe('T114: awaken earcon pitch above voice range', () => {
  it('all awaken earcon steps are >= 480 Hz and still descend', () => {
    const steps = getEarconSteps('awaken');
    expect(steps.length).toBeGreaterThanOrEqual(2);
    for (const step of steps) {
      expect(step.hz).toBeGreaterThanOrEqual(480);
    }
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i]!.hz).toBeLessThan(steps[i - 1]!.hz);
    }
  });
});
