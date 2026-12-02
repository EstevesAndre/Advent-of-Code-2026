import { readFile, writeFile } from "node:fs/promises";
import type { DayProgress } from "./types.js";

const day = Number(process.argv[2]);
const part = Number(process.argv[3]);
if (!Number.isInteger(day) || day < 1 || day > 25 || ![1, 2].includes(part)) {
  throw new Error("Usage: npm run star -- <day 1-25> <part 1-2>");
}

const progress = JSON.parse(await readFile("progress.json", "utf8")) as Record<string, DayProgress>;
const id = String(day).padStart(2, "0");
progress[id] ??= {};
progress[id][part === 1 ? "part1Star" : "part2Star"] = true;
await writeFile("progress.json", `${JSON.stringify(progress, null, 2)}\n`);
await import("./update-readme.js");
console.log(`Recorded Day ${day}, Part ${part} star.`);
