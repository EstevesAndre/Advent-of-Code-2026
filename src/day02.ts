export function part1(input: string): string | number {
  const colors = "roygbv";
  let position = 0;
  let distance = 0;
  for (const color of input.trim()) {
    const next = colors.indexOf(color);
    if (next === -1) throw new Error(`Unknown waypoint: ${color}`);
    distance += (next - position + 5) % 6 + 1;
    position = next;
  }
  return distance;
}

export function part2(input: string): string | number {
  const colors = "roygbv";
  const counts = Array<number>(6).fill(0);
  for (const color of input.trim()) {
    const index = colors.indexOf(color);
    if (index === -1) throw new Error(`Unknown waypoint: ${color}`);
    counts[index]++;
  }
  let position = 0;
  let distance = 0;
  while (counts.some(count => count > 0)) {
    for (let step = 6; step >= 1; step--) {
      const next = (position + step) % 6;
      if (counts[next] > 0) {
        counts[next]--;
        position = next;
        distance += step;
        break;
      }
    }
  }
  return distance;
}
