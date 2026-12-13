import { lines } from "./input.js";

function parse(input: string): Map<string, Set<string>> {
  const graph = new Map<string, Set<string>>();
  for (const line of lines(input)) {
    const [id, neighbors] = line.split("-");
    if (!graph.has(id)) graph.set(id, new Set());
    for (const neighbor of neighbors.split(",")) {
      if (!graph.has(neighbor)) graph.set(neighbor, new Set());
      graph.get(id)!.add(neighbor);
      graph.get(neighbor)!.add(id);
    }
  }
  return graph;
}

export function part1(input: string): string {
  const graph = parse(input);
  const size = Math.sqrt(graph.size);
  if (!Number.isInteger(size) || size % 2 !== 1) throw new Error("Expected an odd square grid");
  const corners = [...graph].filter(([, neighbors]) => neighbors.size === 2).map(([id]) => id);
  if (corners.length !== 4) throw new Error("Expected four grid corners");
  const allDistances = corners.map(start => {
    const dist = new Map([[start, 0]]);
    const pending = [start];
    for (let i = 0; i < pending.length; i++) for (const next of graph.get(pending[i])!) if (!dist.has(next)) { dist.set(next, dist.get(pending[i])! + 1); pending.push(next); }
    return dist;
  });
  const center = [...graph.keys()].find(id => allDistances.every(dist => dist.get(id) === size - 1));
  if (!center) throw new Error("Grid center not found");
  return center;
}

export function part2(input: string): string | number {
  const graph = parse(input);
  const size = Math.sqrt(graph.size);
  const corners = [...graph].filter(([, neighbors]) => neighbors.size === 2).map(([id]) => id);
  function distances(start: string): Map<string, number> {
    const dist = new Map([[start, 0]]);
    const queue = [start];
    for (let i = 0; i < queue.length; i++) for (const next of graph.get(queue[i]) ?? []) if (!dist.has(next)) { dist.set(next, dist.get(queue[i])! + 1); queue.push(next); }
    return dist;
  }
  const first = distances(corners[0]);
  const adjacent = corners.find(id => first.get(id) === size - 1);
  if (!adjacent) throw new Error("Adjacent corner not found");
  const second = distances(adjacent);
  function position(id: string): [number, number] {
    const a = first.get(id), b = second.get(id);
    if (a === undefined || b === undefined) throw new Error(`Light ${id} not found`);
    const x = (a - b + size - 1) / 2;
    return [x, a - x];
  }
  const anchors = [["1", 47, 30], ["2", 29, 59], ["3", 56, 35]] as const;
  for (const swap of [false, true]) for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const transform = (id: string): [number, number] => {
      const [x, y] = position(id);
      return swap ? [sx * y, sy * x] : [sx * x, sy * y];
    };
    const [x0, y0] = transform("1");
    const offsetX = 47 - x0, offsetY = 30 - y0;
    if (anchors.every(([id, x, y]) => { const [a, b] = transform(id); return a + offsetX === x && b + offsetY === y; })) {
      const [x, y] = transform("2026");
      return `${x + offsetX},${y + offsetY}`;
    }
  }
  throw new Error("Grid orientation not found");
}
