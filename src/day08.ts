export function part1(input: string): string {
  const seed = input.match(/Seed: (\w+)/)?.[1];
  const start = Number(input.match(/Password start: (\d+)/)?.[1]);
  const length = Number(input.match(/Password length: (\d+)/)?.[1]);
  if (!seed || !start || !length) throw new Error("Invalid password parameters");
  let value = seed;
  for (let step = 1; value.length < start - 1 + length; step++) {
    value += [...value.slice(step - 1, step - 1 + step)].reverse().join("");
  }
  return value.slice(start - 1, start - 1 + length);
}

export function part2(input: string): string | number {
  const seed = input.match(/Seed: (\w+)/)?.[1];
  const start = Number(input.match(/Password start: (\d+)/)?.[1]) + 100000000000000;
  const length = Number(input.match(/Password length: (\d+)/)?.[1]);
  if (!seed || !Number.isSafeInteger(start) || !length) throw new Error("Invalid password parameters");
  function character(index: number): string {
    while (index >= seed!.length) {
      let step = Math.ceil((Math.sqrt(1 + 8 * (index - seed!.length + 1)) - 1) / 2);
      while (seed!.length + step * (step + 1) / 2 <= index) step++;
      while (seed!.length + (step - 1) * step / 2 > index) step--;
      const previous = seed!.length + (step - 1) * step / 2;
      index = 2 * step - 2 - (index - previous);
    }
    return seed![index];
  }
  return Array.from({ length }, (_, i) => character(start - 1 + i)).join("");
}
