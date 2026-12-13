export function part1(input: string): string {
  let product = 1n;
  for (const region of input.trim().split(/\r?\n\s*\r?\n/)) {
    const grid = region.split(/\r?\n/);
    const robots: [number, number][] = [], shelters: [number, number][] = [];
    for (let y = 0; y < grid.length; y++) for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === "@") robots.push([x, y]);
      if (grid[y][x] === "S") shelters.push([x, y]);
    }
    if (robots.length !== shelters.length) throw new Error("Expected equal numbers of robots and shelters");
    const costs = robots.map(([sx, sy]) => {
      const distances = new Map<string, number>([[`${sx},${sy}`, 0]]);
      const queue: [number, number][] = [[sx, sy]];
      for (let i = 0; i < queue.length; i++) {
        const [x, y] = queue[i], distance = distances.get(`${x},${y}`)!;
        for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const xx = x + dx, yy = y + dy, key = `${xx},${yy}`;
          if (grid[yy]?.[xx] && grid[yy][xx] !== "#" && !distances.has(key)) {
            distances.set(key, distance + 1); queue.push([xx, yy]);
          }
        }
      }
      return shelters.map(([x, y]) => distances.get(`${x},${y}`) ?? Infinity);
    });
    const dp = Array<number>(2 ** robots.length).fill(Infinity); dp[0] = 0;
    for (let mask = 0; mask < dp.length; mask++) {
      const robot = mask.toString(2).replaceAll("0", "").length;
      if (robot === robots.length) continue;
      for (let s = 0; s < shelters.length; s++) if (!(mask & (1 << s))) {
        const next = mask | (1 << s);
        dp[next] = Math.min(dp[next], dp[mask] + costs[robot][s]);
      }
    }
    const result = dp.at(-1)!;
    if (!Number.isFinite(result)) throw new Error("No assignment reaches every shelter");
    product *= BigInt(result);
  }
  return product.toString();
}

const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function independentTracksDistance(grid: string[]): number | undefined {
  const width = grid[0].length;
  const visited = new Set<number>();
  const tracks: { start: number; goal: number; moves: number[][]; reverse: number[][][] }[] = [];
  for (let y = 0; y < grid.length; y++) for (let x = 0; x < width; x++) {
    if (grid[y][x] !== "@" || visited.has(y * width + x)) continue;
    const positions = [y * width + x];
    const ids = new Map([[positions[0], 0]]);
    const moves: number[][] = [];
    let goal = -1;
    for (let i = 0; i < positions.length; i++) {
      const px = positions[i] % width, py = Math.floor(positions[i] / width);
      visited.add(positions[i]);
      if (i && grid[py][px] === "@") return undefined;
      if (grid[py][px] === "S") {
        if (goal !== -1) return undefined;
        goal = i;
      }
      moves.push(directions.map(([dx, dy]) => {
        const tile = grid[py + dy]?.[px + dx];
        if (!tile || tile === "#") return i;
        const dest = (py + dy) * width + px + dx;
        if (!ids.has(dest)) {
          ids.set(dest, positions.length);
          positions.push(dest);
        }
        return ids.get(dest)!;
      }));
    }
    if (goal === -1) throw new Error("Robot has no shelter");
    const reverse = moves.map(() => directions.map(() => [] as number[]));
    moves.forEach((row, from) => row.forEach((to, dir) => reverse[to][dir].push(from)));
    tracks.push({ start: 0, goal, moves, reverse });
  }

  if (tracks.length === 0) return 0;
  if (tracks.length === 1) tracks.push(tracks[0]);
  const pairs: { i: number; j: number; width: number; distance: Int32Array }[] = [];
  for (let i = 0; i < tracks.length; i++) for (let j = i + 1; j < tracks.length; j++) {
    const a = tracks[i], b = tracks[j], width = b.moves.length;
    const distance = new Int32Array(a.moves.length * width).fill(-1);
    const goal = a.goal * width + b.goal;
    const queue = new Int32Array(distance.length);
    queue[0] = goal;
    distance[goal] = 0;
    for (let head = 0, tail = 1; head < tail; head++) {
      const state = queue[head];
      for (let dir = 0; dir < 4; dir++) {
        for (const x of a.reverse[Math.floor(state / width)][dir]) {
          for (const y of b.reverse[state % width][dir]) {
            const previous = x * width + y;
            if (distance[previous] !== -1) continue;
            distance[previous] = distance[state] + 1;
            queue[tail++] = previous;
          }
        }
      }
    }
    if (distance[0] === -1) throw new Error("No broadcast sequence reaches both shelters");
    if (tracks.length === 2) return distance[0];
    pairs.push({ i, j, width, distance });
  }

  // Every full solution must also solve each pair of tracks.
  const failed = new Map<string, number>();
  let nextLimit = Infinity;
  function search(state: number[], remaining: number, limit: number): boolean {
    let lowerBound = 0;
    for (const { i, j, width, distance } of pairs) {
      const steps = distance[state[i] * width + state[j]];
      if (steps === -1) return false;
      lowerBound = Math.max(lowerBound, steps);
    }
    if (lowerBound === 0) return true;
    if (lowerBound > remaining) {
      nextLimit = Math.min(nextLimit, limit - remaining + lowerBound);
      return false;
    }
    const key = state.join(",");
    if ((failed.get(key) ?? -1) >= remaining) return false;
    failed.set(key, remaining);
    for (let dir = 0; dir < 4; dir++) {
      const moved = tracks.map((track, i) => track.moves[state[i]][dir]);
      if (moved.some((pos, i) => pos !== state[i]) && search(moved, remaining - 1, limit)) return true;
    }
    return false;
  }
  for (let limit = Math.max(...pairs.map(pair => pair.distance[0])); Number.isFinite(limit); limit = nextLimit) {
    nextLimit = Infinity;
    failed.clear();
    if (search(tracks.map(track => track.start), limit, limit)) return limit;
  }
  throw new Error("No broadcast sequence reaches every shelter");
}

function sharedTracksDistance(grid: string[]): number {
  const width = grid[0].length;
  const start = [], shelters = new Set<number>();
  for (let y = 0; y < grid.length; y++) for (let x = 0; x < width; x++) {
    if (grid[y][x] === "@") start.push(y * width + x);
    if (grid[y][x] === "S") shelters.add(y * width + x);
  }
  const seen = new Set([start.join(",")]);
  let frontier = [start];
  // shortcut: BFS stores every visited shared-track state, switch to a bounded search for large shared tracks.
  for (let steps = 0; frontier.length; steps++) {
    const next: number[][] = [];
    for (const state of frontier) {
      if (state.every(tile => shelters.has(tile))) return steps;
      for (const [dx, dy] of directions) {
        const ordered = dx > 0 || dy > 0 ? [...state].reverse() : state;
        const occupied = new Set(state);
        for (const tile of ordered) {
          const x = tile % width + dx, y = Math.floor(tile / width) + dy;
          const destination = y * width + x;
          if (grid[y]?.[x] && grid[y][x] !== "#" && !occupied.has(destination)) {
            occupied.delete(tile);
            occupied.add(destination);
          }
        }
        const moved = [...occupied].sort((a, b) => a - b);
        const key = moved.join(",");
        if (seen.has(key)) continue;
        seen.add(key);
        next.push(moved);
      }
    }
    frontier = next;
  }
  throw new Error("No broadcast sequence reaches every shelter");
}

export function part2(input: string): string {
  let product = 1n;
  for (const region of input.trim().split(/\r?\n\s*\r?\n/)) {
    const grid = region.split(/\r?\n/);
    product *= BigInt(independentTracksDistance(grid) ?? sharedTracksDistance(grid));
  }
  return product.toString();
}
