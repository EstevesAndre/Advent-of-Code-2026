import { mkdir, readFile, writeFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";

type DayProgress = { part1Star?: boolean; part2Star?: boolean; part1Ms?: number; part2Ms?: number };

const day = Number(process.argv[2]);
const requestedPart = process.argv[3] === undefined ? undefined : Number(process.argv[3]);
if (!Number.isInteger(day) || day < 1 || day > 25 || (requestedPart !== undefined && ![1, 2].includes(requestedPart))) {
  throw new Error("Usage: npm run day -- <day 1-25> [part 1-2]");
}

const id = String(day).padStart(2, "0");
const inputPath = `inputs/day${id}.txt`;
let input: string;
try {
  input = await readFile(inputPath, "utf8");
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  const session = process.env.AOC_SESSION?.trim();
  if (!session) throw new Error("Set AOC_SESSION in .env to download your puzzle input.");
  const response = await fetch(`https://adventofcode.com/2026/day/${day}/input`, {
    headers: { Cookie: `session=${session}`, "User-Agent": "EstevesAndre Advent of Code solutions" },
  });
  input = await response.text();
  if (!response.ok || /<html|please log in/i.test(input)) {
    throw new Error(`Could not download Day ${day} input (HTTP ${response.status}); check AOC_SESSION.`);
  }
  await mkdir("inputs", { recursive: true });
  await writeFile(inputPath, input);
}
const solution = await import(pathToFileURL(`${process.cwd()}/src/day${id}.ts`).href);
const progress = JSON.parse(await readFile("progress.json", "utf8")) as Record<string, DayProgress>;
const entry = progress[id] ?? {};

const parts: (1 | 2)[] = requestedPart === undefined ? [1, 2] : [requestedPart as 1 | 2];
for (const part of parts) {
  const solve = solution[`part${part}`];
  if (typeof solve !== "function") {
    console.log(`Part ${part}: no local solution to run`);
    continue;
  }
  const start = performance.now();
  const answer = await solve(input);
  const elapsed = performance.now() - start;
  entry[`part${part}Ms`] = Number(elapsed.toFixed(3));
  console.log(`Part ${part}: ${answer} (${elapsed.toFixed(3)} ms)`);
}

progress[id] = entry;
await writeFile("progress.json", `${JSON.stringify(progress, null, 2)}\n`);
await import("./update-readme.js");
