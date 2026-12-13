function solve(input: string, limit: number, maxPresses: number): number {
  const buttons = input.trim().split(/\s+/).map(button => button.slice(1, -1));
  const seen = new Set<number>([0]);
  let frontier = [0];

  for (let press = 0; press < maxPresses && frontier.length; press++) {
    const next: number[] = [];
    for (const value of frontier) {
      for (const button of buttons) {
        let result: number;
        if (button === "oct") result = Number(value.toString(8));
        else if (button === "bksp") result = Math.floor(value / 10);
        else if (button.startsWith("*")) result = value * Number(button.slice(1));
        else if (button.startsWith("/")) result = Math.floor(value / Number(button.slice(1)));
        else if (button.includes("->")) {
          const [from, to] = button.split("->");
          result = Number(String(value).replaceAll(from, to));
        } else result = Number(`${value}${button}`);
        if (result <= limit && !seen.has(result)) {
          seen.add(result);
          next.push(result);
        }
      }
    }
    frontier = next;
  }
  return [...seen].reduce((sum, value) => sum + value, 0);
}

export function part1(input: string): number {
  return solve(input, Infinity, 3);
}

export function part2(input: string): number {
  return solve(input, 9999, Infinity);
}
