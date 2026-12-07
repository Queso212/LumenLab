export const PRINT_LAYERS = 180;
export const PRINT_SEGMENTS = 80;
export const PRINT_HEIGHT = 1.65;
export const PRINT_BED_TOP = 0.085;
export const PRINT_NOZZLE_HEIGHT = 2.135;

export function printRadius(p: number, angle = 0) {
  return 0.43 + 0.18 * Math.sin(p * Math.PI * 1.5) + 0.11 * p + 0.025 * Math.cos(angle * 16 + p * 4.5);
}

export function printingPose(progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const steps = Math.floor(p * PRINT_LAYERS * PRINT_SEGMENTS);
  const layer = Math.min(PRINT_LAYERS, Math.floor(steps / PRINT_SEGMENTS) + 1);
  const height = layer / PRINT_LAYERS * PRINT_HEIGHT;
  const angle = (steps % PRINT_SEGMENTS) / PRINT_SEGMENTS * Math.PI * 2;
  const r = printRadius(layer / PRINT_LAYERS, angle);
  return {
    vertices: steps * 18,
    bedY: PRINT_NOZZLE_HEIGHT - PRINT_BED_TOP - height,
    headX: p === 1 ? 1.08 : Math.cos(angle) * r,
    headZ: p === 1 ? -0.8 : Math.sin(angle) * r,
    headY: PRINT_NOZZLE_HEIGHT + 0.145,
    height,
  };
}