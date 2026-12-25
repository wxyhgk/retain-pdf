/** 能级图里每条能级的纵向位置：能量越高越靠上；全一样时放中间。 */
export function levelYs(energies: readonly number[], top: number, bottom: number): number[] {
  const min = Math.min(...energies);
  const max = Math.max(...energies);
  if (max - min < 1e-12) return energies.map(() => (top + bottom) / 2);
  return energies.map((energy) => bottom - ((energy - min) / (max - min)) * (bottom - top));
}
