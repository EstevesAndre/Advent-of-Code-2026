import { readFile, writeFile } from "node:fs/promises";
import type { DayProgress } from "./types.js";

const progress = JSON.parse(await readFile("progress.json", "utf8")) as Record<string, DayProgress>;
const stars = (day: DayProgress) => `${day.part1Star ? "⭐" : "☆"}${day.part2Star ? "⭐" : "☆"}`;
const ms = (value?: number) => value === undefined ? "—" : `${value.toFixed(3)} ms`;
const total = (day: DayProgress) => day.part1Ms === undefined && day.part2Ms === undefined ? "—" : `${((day.part1Ms ?? 0) + (day.part2Ms ?? 0)).toFixed(3)} ms`;
const dayCount = 12;
let starCount = 0;
const rows = Array.from({ length: dayCount }, (_, index) => {
  const id = String(index + 1).padStart(2, "0");
  const day = progress[id] ?? {};
  starCount += Number(Boolean(day.part1Star)) + Number(Boolean(day.part2Star));
  return `| [Day ${index + 1}](https://adventofcode.com/2026/day/${index + 1}) | ${stars(day)} | ${ms(day.part1Ms)} | ${ms(day.part2Ms)} | ${total(day)} | [solution](src/day${id}.ts) |`;
}).join("\n");

await writeFile("README.md", `# Advent of Code 2026\n\nTypeScript solutions for all 12 days of [Advent of Code 2026](https://adventofcode.com/2026). **${starCount}/${dayCount * 2} stars.**\n\n## Progress and timings\n\nRun both parts with \`npm run day -- <day>\`, or one part with \`npm run day -- <day> <part>\`. Timings measure each solution function once on your input; they are useful for comparison, not rigorous benchmarks. After AoC accepts an answer, record its star with \`npm run star -- <day> <part>\`.\n\n| Day | Stars | Part 1 | Part 2 | Total | Source |\n| :---: | :---: | ---: | ---: | ---: | :---: |\n${rows}\n\nDay 12 Part 2 is the final supply delivery on Advent of Code, so it has no local runtime.\n\n## Setup\n\nRequires Node.js 22.9 or newer.\n\n\`\`\`sh\nnpm install\ncp .env.example .env\n\`\`\`\n\nSet \`AOC_SESSION\` in \`.env\` to the \`session\` cookie value from your Advent of Code login. Keep \`.env\` private; it is ignored by Git. Run \`npm run day -- 1\` to download your private input and run Day 1. Downloaded inputs are also ignored by Git.\n`);
