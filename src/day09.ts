import { lines } from "./input.js";

const shapes: Record<string, number> = { "|": 5, "-": 10, F: 6, "7": 12, L: 3, J: 9 };
const costs: Record<string, number> = { "|": 2, "-": 3, F: 5, "7": 7, L: 11, J: 13 };
const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];

export function part1(input: string): number {
  const grid = lines(input);
  const possibilities = grid.map(row => [...row].map(c => c === "#" ? [0] : c === "." ? Object.values(shapes) : [shapes[c]]));
  let changed = true;
  while (changed) {
    changed = false;
    for (let y = 0; y < grid.length; y++) for (let x = 0; x < grid[y].length; x++) {
      const current = possibilities[y][x];
      const filtered = current.filter(mask => directions.every(([dx, dy], dir) => {
        const adjacent = possibilities[y + dy]?.[x + dx] ?? [0];
        return adjacent.some(other => Boolean(mask & (1 << dir)) === Boolean(other & (1 << ((dir + 2) % 4))));
      }));
      if (!filtered.length) throw new Error(`No valid trace at ${x},${y}`);
      if (filtered.length !== current.length) { possibilities[y][x] = filtered; changed = true; }
    }
  }
  const costByMask = new Map(Object.entries(shapes).map(([name, mask]) => [mask, costs[name]]));
  let total = 0;
  for (let y = 0; y < grid.length; y++) for (let x = 0; x < grid[y].length; x++) {
    const choices = possibilities[y][x];
    if (choices.length === 1) total += (costByMask.get(choices[0]) ?? 0) * (1 + y + 1000 * x);
  }
  return total;
}

export function part2(input: string): number {
  const grid = lines(input);
  const width = grid[0]?.length;
  if (!width || grid.some(row => row.length !== width || /[^#.|F7LJ-]/.test(row))) {
    throw new Error("Expected a rectangular board with valid tiles");
  }
  const tiles = grid.join("");
  const count = tiles.length;
  const traces = [...tiles].filter(tile => tile !== "#").length;
  const edges: { a: number; b: number; dir: number }[] = [];
  const incident = Array.from({ length: count }, () => new Int32Array(4).fill(-1));
  for (let a = 0; a < count; a++) {
    if (tiles[a] === "#") continue;
    for (const dir of [1, 2]) {
      if (dir === 1 && a % width === width - 1) continue;
      const b = a + (dir === 1 ? 1 : width);
      if (b >= count || tiles[b] === "#") continue;
      incident[a][dir] = incident[b][dir + (dir === 1 ? 2 : -2)] = edges.length;
      edges.push({ a, b, dir });
    }
  }

  const masks = Object.values(shapes);
  const withPort = directions.map((_, dir) =>
    masks.reduce((bits, mask, i) => mask & (1 << dir) ? bits | (1 << i) : bits, 0));
  const all = (1 << masks.length) - 1;
  const domains = new Int32Array(count).fill(all);
  const edgeState = new Int8Array(edges.length);
  const parent = Int32Array.from(domains, (_, i) => i);
  const size = new Int32Array(count).fill(1);
  const left = parent.slice(), right = parent.slice();
  const undo: (() => void)[] = [];
  function root(tile: number): number {
    while (parent[tile] !== tile) tile = parent[tile];
    return tile;
  }

  type Restriction = [tile: number, allowed: number];
  function propagate(queue: Restriction[]): boolean {
    function constrainEdge(edge: number, state: number): boolean {
      if (edgeState[edge]) return edgeState[edge] === state;
      edgeState[edge] = state;
      undo.push(() => { edgeState[edge] = 0; });
      const { a, b, dir } = edges[edge];
      queue.push([a, state === 1 ? withPort[dir] : all ^ withPort[dir]]);
      const opposite = (dir + 2) % 4;
      queue.push([b, state === 1 ? withPort[opposite] : all ^ withPort[opposite]]);
      if (state === -1) return true;

      let first = root(a), second = root(b);
      if (first === second) return size[first] === traces;
      const endA = left[first] === a ? right[first] : left[first];
      const endB = left[second] === b ? right[second] : left[second];
      if (size[first] < size[second]) [first, second] = [second, first];
      const oldLeft = left[first], oldRight = right[first];
      parent[second] = first;
      size[first] += size[second];
      left[first] = endA;
      right[first] = endB;
      undo.push(() => {
        parent[second] = second;
        size[first] -= size[second];
        left[first] = oldLeft;
        right[first] = oldRight;
      });

      // The endpoints of a forced path cannot close a loop before it spans the board.
      if (size[first] < traces) {
        for (const edge of incident[endA]) {
          if (edge < 0) continue;
          const link = edges[edge];
          if ((link.a === endA ? link.b : link.a) === endB && edgeState[edge] !== 1) {
            if (!constrainEdge(edge, -1)) return false;
          }
        }
      }
      return true;
    }

    for (let i = 0; i < queue.length; i++) {
      const [tile, allowed] = queue[i];
      const old = domains[tile], next = old & allowed;
      if (!next) return false;
      if (old === next) continue;
      domains[tile] = next;
      undo.push(() => { domains[tile] = old; });
      for (let dir = 0; dir < 4; dir++) {
        const edge = incident[tile][dir];
        if (edge < 0) continue;
        const port = next & withPort[dir];
        if ((port === 0 || port === next) && !constrainEdge(edge, port === 0 ? -1 : 1)) return false;
      }
    }
    return true;
  }

  const initial: Restriction[] = [];
  for (let tile = 0; tile < count; tile++) {
    if (tiles[tile] === "#") continue;
    let allowed = tiles[tile] === "." ? all : 1 << masks.indexOf(shapes[tiles[tile]]);
    for (let dir = 0; dir < 4; dir++) {
      if (incident[tile][dir] === -1) allowed &= ~withPort[dir];
    }
    initial.push([tile, allowed]);
  }
  if (!propagate(initial)) throw new Error("Inconsistent traces");
  undo.length = 0;

  function solve(): boolean {
    let choice = -1;
    let best = masks.length + 1;
    let longest = -1;
    for (let tile = 0; tile < count; tile++) {
      if (tiles[tile] === "#") continue;
      const domain = domains[tile];
      if ((domain & (domain - 1)) === 0) continue;
      let choices = 0;
      for (let bits = domain; bits; bits &= bits - 1) choices++;
      const length = size[root(tile)];
      if (choices < best || (choices === best && length > longest)) {
        choice = tile;
        best = choices;
        longest = length;
      }
    }
    if (choice === -1) return true;
    for (let bits = domains[choice]; bits; bits &= bits - 1) {
      const checkpoint = undo.length;
      if (propagate([[choice, bits & -bits]]) && solve()) return true;
      while (undo.length > checkpoint) undo.pop()!();
    }
    return false;
  }

  if (!solve()) throw new Error("No single circuit fits the traces");
  const price = Object.keys(shapes).map(tile => costs[tile]);
  let total = 0;
  for (let tile = 0; tile < count; tile++) {
    if (tiles[tile] === "#") continue;
    total += price[Math.log2(domains[tile])] * (1 + Math.floor(tile / width) + 1000 * (tile % width));
  }
  return total;
}
