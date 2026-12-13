type Distances = number[][];

export function part1(input: string): number {
  const rooms = new Map<string, { recursive: string[]; mundane: string[] }>();
  for (const match of input.matchAll(/Room "(.)":\s*\n\s*([\s\S]*?)(?=\nRoom "|\s*$)/g)) {
    const blocks = match[2].trim().split(/\n\s*\n/);
    rooms.set(match[1], { recursive: blocks[0].split("\n"), mundane: blocks[1].split("\n") });
  }
  if (!rooms.has("T")) throw new Error("Room T not found");
  let distances = new Map<string, Distances>();
  for (const [name, room] of rooms) {
    const grid = room.mundane, n = grid.length, center = Math.floor(n / 2);
    const ports = [[center, 0], [n - 1, center], [center, n - 1], [0, center]];
    distances.set(name, ports.map(([sx, sy]) => {
      const d = Array.from({ length: n }, () => Array<number>(n).fill(Infinity));
      const queue = [[sx, sy]]; d[sy][sx] = 0;
      for (let i = 0; i < queue.length; i++) {
        const [x, y] = queue[i];
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
          const xx = x + dx, yy = y + dy;
          if (grid[yy]?.[xx] === "." && d[yy][xx] === Infinity) { d[yy][xx] = d[y][x] + 1; queue.push([xx, yy]); }
        }
      }
      return ports.map(([x, y]) => d[y][x]);
    }));
  }
  for (let depth = 0; depth < 9; depth++) {
    const next = new Map<string, Distances>();
    for (const [name, room] of rooms) {
      const grid = room.recursive, n = grid.length, mid = Math.floor(n / 2), count = n * n * 4;
      const outer = [(mid * 4), ((mid * n + n - 1) * 4 + 1), (((n - 1) * n + mid) * 4 + 2), ((mid * n) * 4 + 3)];
      next.set(name, outer.map(start => {
        const d = Array<number>(count).fill(Infinity), heap: [number, number][] = [[0, start]]; d[start] = 0;
        const push = (entry: [number, number]) => { let i = heap.push(entry) - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= entry[0]) break; heap[i] = heap[p]; i = p; } heap[i] = entry; };
        while (heap.length) {
          const [cost, node] = heap[0], last = heap.pop()!;
          if (heap.length) { let i = 0; while (2 * i + 1 < heap.length) { let c = 2 * i + 1; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= last[0]) break; heap[i] = heap[c]; i = c; } heap[i] = last; }
          if (cost !== d[node]) continue;
          const cell = Math.floor(node / 4), port = node % 4, x = cell % n, y = Math.floor(cell / n);
          const relax = (v: number, weight: number) => { if (cost + weight < d[v]) { d[v] = cost + weight; push([d[v], v]); } };
          const internal = distances.get(grid[y][x]);
          if (!internal) throw new Error(`Unknown room ${grid[y][x]}`);
          for (let p = 0; p < 4; p++) relax(cell * 4 + p, internal[port][p]);
          const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][port];
          const xx = x + dx, yy = y + dy;
          if (xx >= 0 && xx < n && yy >= 0 && yy < n) relax((yy * n + xx) * 4 + (port + 2) % 4, 1);
        }
        return outer.map(port => d[port]);
      }));
    }
    distances = next;
  }
  return distances.get("T")![3][1];
}

// Part 2 is completed on Advent of Code by delivering the supplies.
