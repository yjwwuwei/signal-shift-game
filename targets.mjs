export function nextTarget(previous, roll) {
  if (!Number.isInteger(previous) || previous < -1 || previous > 8) {
    throw new RangeError("Invalid previous cell");
  }
  if (!Number.isFinite(roll) || roll < 0 || roll >= 1) {
    throw new RangeError("Invalid random value");
  }
  if (previous === -1) {
    return Math.floor(roll * 9);
  }
  const slot = Math.floor(roll * 8);
  return slot >= previous ? slot + 1 : slot;
}
