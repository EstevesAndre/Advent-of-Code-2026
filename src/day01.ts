export function part1(input: string): string | number {
  const counts = new Map<number, number>();
  for (const id of input.trim().split(/\s+/).map(Number)) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  const topThree = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3);
  if (topThree.length < 3) throw new Error("Expected at least three distinct IDs.");
  return topThree.reduce((product, [id]) => product * id, 1);
}

export function part2(input: string): string | number {
  void input;
  const counts = new Map<number, number>();
  for (const id of input.trim().split(/\s+/).map(Number)) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  const topThree = [...counts].sort((a, b) => a[1] - b[1]).slice(0, 3);
  if (topThree.length < 3) throw new Error("Expected at least three distinct IDs.");
  return topThree.reduce((product, [id]) => product * id, 1);
}
