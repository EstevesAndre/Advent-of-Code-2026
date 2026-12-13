import { lines } from "./input.js";

function locate(input: string, target: string): string {
  const rules = new Map(lines(input).map(line => {
    const [name, rule] = line.split(" is ");
    return [name, rule];
  }));
  const cache = new Map<string, [number, number]>();
  function resolve(name: string): [number, number] {
    const known = cache.get(name);
    if (known) return known;
    const rule = rules.get(name);
    if (!rule) throw new Error(`Unknown location: ${name}`);
    let result: [number, number];
    const direct = rule.match(/^at (-?\d+),(-?\d+)$/);
    const offset = rule.match(/^([+-]\d+),([+-]\d+) from (\w+)$/);
    const between = rule.match(/^between (\w+) and (\w+)$/);
    if (direct) result = [Number(direct[1]), Number(direct[2])];
    else if (offset) {
      const [x, y] = resolve(offset[3]);
      result = [x + Number(offset[1]), y + Number(offset[2])];
    } else if (between) {
      const a = resolve(between[1]);
      const b = resolve(between[2]);
      result = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    } else throw new Error(`Invalid rule: ${rule}`);
    cache.set(name, result);
    return result;
  }
  return resolve(target).join(",");
}

export const part1 = (input: string): string => locate(input, "SHOVEL");
export function part2(input: string): string {
  const pivots = new Map<string, { row: Map<string, number>; x: number; y: number }>();
  for (const line of lines(input)) {
    const direct = line.match(/^(\w+) is at (-?\d+),(-?\d+)$/);
    const offset = line.match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/);
    const middle = line.match(/^(\w+) is between (\w+) and (\w+)$/);
    const row = new Map<string, number>();
    const add = (name: string, value: number) => row.set(name, (row.get(name) ?? 0) + value);
    let x = 0, y = 0;
    if (direct) { add(direct[1], 1); x = Number(direct[2]); y = Number(direct[3]); }
    else if (offset) { add(offset[1], 1); add(offset[4], -1); x = Number(offset[2]); y = Number(offset[3]); }
    else if (middle) { add(middle[1], 2); add(middle[2], -1); add(middle[3], -1); }
    else throw new Error(`Invalid rule: ${line}`);
    for (const [name, value] of row) if (value === 0) row.delete(name);
    while (row.size) {
      const name = [...row.keys()].sort((a, b) => a === "X" ? 1 : b === "X" ? -1 : a.localeCompare(b))[0];
      const factor = row.get(name)!;
      const pivot = pivots.get(name);
      if (!pivot) {
        for (const [key, value] of row) row.set(key, value / factor);
        pivots.set(name, { row, x: x / factor, y: y / factor });
        break;
      }
      for (const [key, value] of pivot.row) {
        const next = (row.get(key) ?? 0) - factor * value;
        if (Math.abs(next) < 1e-10) row.delete(key); else row.set(key, next);
      }
      x -= factor * pivot.x; y -= factor * pivot.y;
    }
  }
  const result = pivots.get("X");
  if (!result || result.row.size !== 1) throw new Error("X is not uniquely determined");
  if (Math.abs(result.x - Math.round(result.x)) > 1e-6 || Math.abs(result.y - Math.round(result.y)) > 1e-6) throw new Error("X coordinates are not integers");
  return `${Math.round(result.x)},${Math.round(result.y)}`;
}
