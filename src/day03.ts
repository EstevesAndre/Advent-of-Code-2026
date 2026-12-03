import { lines } from "./input.js";

export function part1(input: string): string | number {
  const parsedInput = lines(input)
  const dimension = parsedInput.length
  const width = parsedInput[0]?.length ?? 0

  let result = 0

  const checkSquare = (i: number, j: number, size: number): boolean => 
    parsedInput[i][j] === '#' &&
    parsedInput[i][j + size] === '#' &&
    parsedInput[i + size][j] === '#' &&
    parsedInput[i + size][j + size] === '#'

  for (let i = 0; i < dimension; i++) {
    for (let j = 0; j < width; j++) {
      const loop = Math.min(width - j, dimension - i)
      for (let k = 1; k < loop; k++) {
         if (checkSquare(i,j,k)) result++
      }
    }
  }
   
  return result
}

export function part2(input: string): string | number {
  const grid = lines(input);
  const height = grid.length;
  const width = grid[0]?.length ?? 0;
  let result = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (grid[y][x] !== "#") continue;
      for (let dx = 1; x + dx < width && y + dx < height; dx++) {
        for (let dy = 0; dy <= x && y + dx + dy < height; dy++) {
          if (grid[y + dy][x + dx] === "#" &&
              grid[y + dx][x - dy] === "#" &&
              grid[y + dx + dy][x + dx - dy] === "#") result++;
        }
      }
    }
  }
  return result;
}
