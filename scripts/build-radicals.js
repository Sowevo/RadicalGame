#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import cnchar from "cnchar";
import radicalPlugin from "cnchar-radical";

cnchar.use(radicalPlugin);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const INPUT_PATH = path.resolve(ROOT, "data", "common_8105.txt");
const OUTPUT_ALL = path.resolve(ROOT, "data", "radicals.json");
const OUTPUT_TOP = path.resolve(ROOT, "data", "radicals_top.json");
const TOP_N = Number(process.env.TOP_N || 80);

const CHINESE_RE = /[\u4e00-\u9fff]/;

function getRadicalSymbol(char) {
  if (!char || !CHINESE_RE.test(char)) {
    return null;
  }
  const radical = typeof cnchar.radical === "function"
    ? cnchar.radical(char)
    : typeof cnchar.getRadical === "function"
      ? cnchar.getRadical(char)
      : null;
  if (!radical) {
    return null;
  }
  if (Array.isArray(radical)) {
    const first = radical[0];
    if (first && typeof first === "object" && first.radical) {
      return first.radical;
    }
    return typeof first === "string" ? first : null;
  }
  if (typeof radical === "object" && radical.radical) {
    return radical.radical;
  }
  return typeof radical === "string" ? radical : null;
}

async function loadNameMap() {
  const nameMapPath = path.resolve(ROOT, "data", "radicalNameMap.js");
  const module = await import(pathToFileURL(nameMapPath).href);
  return module.default || module;
}

async function main() {
  if (!fs.existsSync(INPUT_PATH)) {
    console.error(`Missing input file: ${INPUT_PATH}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(INPUT_PATH, "utf8");
  const chars = raw
    .replace(/\s+/g, "")
    .split("")
    .filter((char) => CHINESE_RE.test(char));

  const radicalsMap = {};
  const seen = new Set();
  for (const char of chars) {
    if (seen.has(char)) {
      continue;
    }
    seen.add(char);
    const symbol = getRadicalSymbol(char);
    if (!symbol) {
      continue;
    }
    if (!radicalsMap[symbol]) {
      radicalsMap[symbol] = [];
    }
    radicalsMap[symbol].push(char);
  }

  fs.writeFileSync(OUTPUT_ALL, JSON.stringify(radicalsMap, null, 2), "utf8");

  const nameMap = await loadNameMap();
  const sorted = Object.entries(radicalsMap)
    .map(([symbol, list]) => ({ symbol, count: list.length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, Math.min(Math.max(TOP_N, 50), 100));

  const topSymbols = new Set(sorted.map((item) => item.symbol));
  const topData = {};
  for (const symbol of topSymbols) {
    topData[symbol] = radicalsMap[symbol];
  }

  const meta = sorted.map((item) => ({
    symbol: item.symbol,
    name: nameMap[item.symbol] || item.symbol,
    count: item.count,
  }));

  const output = { meta, data: topData };
  fs.writeFileSync(OUTPUT_TOP, JSON.stringify(output, null, 2), "utf8");

  console.log(`Generated: ${OUTPUT_ALL}`);
  console.log(`Generated: ${OUTPUT_TOP}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
