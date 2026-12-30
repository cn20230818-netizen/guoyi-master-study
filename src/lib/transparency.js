export const defaultLevel = 72;
export const levelKey = 'guoyi.glass.level.v1';

export function levelFromStorage(value) {
  return /^(?:100|[1-9]?\d)$/.test(String(value)) ? Number(value) : defaultLevel;
}

// Only the material changes. Fading a parent view also fades its text and hit targets.
export function materialFor(level) {
  const alpha = (100 - level) / 100;
  return { alpha, blur: 2 + 9 * alpha };
}
