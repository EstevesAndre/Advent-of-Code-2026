import { lines } from "./input.js";

export function part1(input: string): number {
  let acc = 2026;
  for (const line of lines(input)) {
    const match = line.match(/^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/);
    if (!match) throw new Error(`Invalid instruction: ${line}`);
    const [, add, subtract, comparison, threshold] = match;
    if (comparison === "<" && acc >= Number(threshold)) continue;
    if (comparison === ">" && acc <= Number(threshold)) continue;
    acc = add !== undefined ? acc + Number(add) : Number(subtract) - acc;
  }
  return acc;
}

export function part2(input: string): string | number {
  let intervals: [number, number][] = [[2026, 2026]];
  for (const line of lines(input).reverse()) {
    const m = line.match(/^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/);
    if (!m) throw new Error(`Invalid instruction: ${line}`);
    const [, add, subtract, comparison, threshold] = m;
    const bound = Number(threshold);
    const active: [number, number] = comparison === "<" ? [-Infinity, bound - 1] : comparison === ">" ? [bound + 1, Infinity] : [-Infinity, Infinity];
    const inactive: [number, number] = comparison === "<" ? [bound, Infinity] : comparison === ">" ? [-Infinity, bound] : [1, 0];
    const next: [number, number][] = [];
    const intersect = (lo: number, hi: number, range: [number, number]) => {
      lo = Math.max(lo, range[0]); hi = Math.min(hi, range[1]);
      if (lo <= hi) next.push([lo, hi]);
    };
    for (const [lo, hi] of intervals) {
      intersect(lo, hi, inactive);
      if (add !== undefined) intersect(lo - Number(add), hi - Number(add), active);
      else intersect(Number(subtract) - hi, Number(subtract) - lo, active);
    }
    next.sort((a, b) => a[0] - b[0]);
    intervals = [];
    for (const [lo, hi] of next) {
      const last = intervals.at(-1);
      if (last && lo <= last[1] + 1) last[1] = Math.max(last[1], hi);
      else intervals.push([lo, hi]);
    }
  }
  return intervals.reduce((sum, [lo, hi]) => sum + hi - lo + 1, 0);
}
