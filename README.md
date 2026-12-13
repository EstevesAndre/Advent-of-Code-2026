# Advent of Code 2026

Solutions in TypeScript.

## Progress and timings

Run both parts with `npm run day -- <day>`, or one part with `npm run day -- <day> <part>`. Timings measure each solution function once on your input; they are useful for comparison, not rigorous benchmarks. After AoC accepts an answer, record its star with `npm run star -- <day> <part>`.

| Day | Stars | Part 1 | Part 2 | Total |
| :---: | :---: | ---: | ---: | ---: |
| [Day 1](https://adventofcode.com/2026/day/1) | ⭐⭐ | 0.379 ms | 0.316 ms | 0.695 ms | [solution](src/day01.ts) |
| [Day 2](https://adventofcode.com/2026/day/2) | ⭐⭐ | 0.070 ms | 0.136 ms | 0.206 ms | [solution](src/day02.ts) |
| [Day 3](https://adventofcode.com/2026/day/3) | ⭐⭐ | 5.614 ms | 14.424 ms | 20.038 ms | [solution](src/day03.ts) |
| [Day 4](https://adventofcode.com/2026/day/4) | ⭐⭐ | 1.126 ms | 4.769 ms | 5.895 ms | [solution](src/day04.ts) |
| [Day 5](https://adventofcode.com/2026/day/5) | ⭐⭐ | 0.165 ms | 8.350 ms | 8.515 ms | [solution](src/day05.ts) |
| [Day 6](https://adventofcode.com/2026/day/6) | ⭐⭐ | 3.587 ms | 2.139 ms | 5.726 ms | [solution](src/day06.ts) |
| [Day 7](https://adventofcode.com/2026/day/7) | ⭐⭐ | 0.582 ms | 7.643 ms | 8.225 ms | [solution](src/day07.ts) |
| [Day 8](https://adventofcode.com/2026/day/8) | ⭐⭐ | 0.096 ms | 0.110 ms | 0.206 ms | [solution](src/day08.ts) |
| [Day 9](https://adventofcode.com/2026/day/9) | ⭐⭐ | 55.984 ms | 22.955 ms | 78.939 ms | [solution](src/day09.ts) |
| [Day 10](https://adventofcode.com/2026/day/10) | ⭐⭐ | 3.295 ms | 233.793 ms | 237.088 ms | [solution](src/day10.ts) |
| [Day 11](https://adventofcode.com/2026/day/11) | ⭐⭐ | 0.250 ms | 104.743 ms | 104.993 ms | [solution](src/day11.ts) |
| [Day 12](https://adventofcode.com/2026/day/12) | ⭐⭐ | 174.582 ms | — | 174.582 ms | [solution](src/day12.ts) |
| [Day 13](https://adventofcode.com/2026/day/13) | ☆☆ | — | — | — | [solution](src/day13.ts) |
| [Day 14](https://adventofcode.com/2026/day/14) | ☆☆ | — | — | — | [solution](src/day14.ts) |
| [Day 15](https://adventofcode.com/2026/day/15) | ☆☆ | — | — | — | [solution](src/day15.ts) |
| [Day 16](https://adventofcode.com/2026/day/16) | ☆☆ | — | — | — | [solution](src/day16.ts) |
| [Day 17](https://adventofcode.com/2026/day/17) | ☆☆ | — | — | — | [solution](src/day17.ts) |
| [Day 18](https://adventofcode.com/2026/day/18) | ☆☆ | — | — | — | [solution](src/day18.ts) |
| [Day 19](https://adventofcode.com/2026/day/19) | ☆☆ | — | — | — | [solution](src/day19.ts) |
| [Day 20](https://adventofcode.com/2026/day/20) | ☆☆ | — | — | — | [solution](src/day20.ts) |
| [Day 21](https://adventofcode.com/2026/day/21) | ☆☆ | — | — | — | [solution](src/day21.ts) |
| [Day 22](https://adventofcode.com/2026/day/22) | ☆☆ | — | — | — | [solution](src/day22.ts) |
| [Day 23](https://adventofcode.com/2026/day/23) | ☆☆ | — | — | — | [solution](src/day23.ts) |
| [Day 24](https://adventofcode.com/2026/day/24) | ☆☆ | — | — | — | [solution](src/day24.ts) |
| [Day 25](https://adventofcode.com/2026/day/25) | ☆☆ | — | — | — | [solution](src/day25.ts) |

## Setup

Requires Node.js 22.9 or newer.

```sh
npm install
cp .env.example .env
```

Set `AOC_SESSION` in `.env` to the `session` cookie value from your Advent of Code login. Keep `.env` private; it is ignored by Git. Run `npm run day -- 1` to download your private input and run Day 1. Downloaded inputs are also ignored by Git.

Create `src/dayNN.ts` with two exports:

```ts
export function part1(input: string): string | number {
  return 0;
}

export function part2(input: string): string | number {
  return 0;
}
```
