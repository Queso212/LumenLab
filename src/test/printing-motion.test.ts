import { describe, expect, it } from 'vitest';
import { printingPose, PRINT_BED_TOP, PRINT_LAYERS, PRINT_SEGMENTS, PRINT_NOZZLE_HEIGHT } from '../lib/printing-motion';

describe('printing mechanics', () => {
  it('keeps the deposited layer at the nozzle tip as the bed lowers', () => {
    for (const p of [0, 0.1, 0.5, 0.8, 0.999]) {
      const pose = printingPose(p);
      expect(pose.bedY + PRINT_BED_TOP + pose.height).toBeCloseTo(PRINT_NOZZLE_HEIGHT, 8);
      expect(pose.headY - 0.145).toBeCloseTo(PRINT_NOZZLE_HEIGHT, 8);
    }
  });
  it('reveals partial rings and parks only after all layers are deposited', () => {
    expect(printingPose(0).vertices).toBe(0);
    expect(printingPose(0.5 / PRINT_LAYERS).vertices).toBe(PRINT_SEGMENTS / 2 * 18);
    expect(printingPose(1).vertices).toBe(PRINT_LAYERS * PRINT_SEGMENTS * 18);
    expect(printingPose(1).headX).toBe(1.08);
  });
});