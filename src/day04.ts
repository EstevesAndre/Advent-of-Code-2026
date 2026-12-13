import { lines } from "./input.js";

function shortestPattern(barcode: string): number {
    for (let length = 1; length <= barcode.length; length++) {
      const pattern = Array<string | undefined>(length);
      let valid = true;
      for (let i = 0; i < barcode.length; i++) {
        const color = barcode[i];
        if (color === "?") continue;
        const position = i % length;
        if (pattern[position] !== undefined && pattern[position] !== color) {
          valid = false;
          break;
        }
        pattern[position] = color;
      }
      if (valid) return length;
    }
    return 0;
}

export function part1(input: string): string | number {
  return lines(input).reduce((total, barcode) => total + shortestPattern(barcode), 0);
}

export function part2(input: string): string | number {
  return shortestPattern(input.replace(/\s/g, ""));
}
