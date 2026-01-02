export function isSingleChineseChar(input) {
  if (!input) {
    return false;
  }
  const value = String(input).trim();
  if (value.length !== 1) {
    return false;
  }
  return /^[\u4e00-\u9fff]$/.test(value);
}

export function normalizeInput(input) {
  return String(input || "").trim();
}
