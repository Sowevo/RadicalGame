#!/usr/bin/env node
import cnchar from "cnchar";
import radicalPlugin from "cnchar-radical";

cnchar.use(radicalPlugin);

const input = (process.argv[2] || "").trim();
if (!input) {
  console.error("请传入一个汉字，例如：node scripts/check-radical.js 汉");
  process.exit(1);
}
if (input.length !== 1 || !/^[\u4e00-\u9fff]$/.test(input)) {
  console.error("请输入单个汉字");
  process.exit(1);
}

const result = cnchar.radical(input);
console.log(JSON.stringify(result, null, 2));
