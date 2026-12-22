import { test } from "node:test";
import assert from "node:assert/strict";
import ts from "typescript";
import { readFileSync } from "node:fs";
const source = readFileSync(new URL("../src/utils/dataFormatter.ts", import.meta.url), "utf8");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { parseDisplayDate, formatDisplayDate, formatDisplayDateTime, formatLocalDisplayDate } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
test("calendar dates stay stable and use hyphens", () => {
  assert.equal(formatDisplayDate("2024-02-29T00:00:00.000Z"), "29-02-2024");
  assert.equal(formatDisplayDate("29/02/2024"), "29-02-2024");
  assert.equal(formatDisplayDate("29-02-2024"), "29-02-2024");
  assert.equal(formatDisplayDate(null), "-");
  assert.equal(formatDisplayDate("not a date"), "-");
});
test("strict edit validation round trips without timezone changes", () => {
  assert.equal(parseDisplayDate("29-02-2024"), "2024-02-29");
  for (const bad of ["29-02-2025", "31-04-2026", "00-12-2026", "12-13-2026", "1-2-2026", "01-01-0000", "2026-01-02", ""]) assert.equal(parseDisplayDate(bad), null, bad);
});
test("timestamps preserve local time and use hyphenated dates", () => {
  const date = new Date(2026, 11, 22, 14, 15, 16).toISOString();
  assert.equal(formatLocalDisplayDate(date), "22-12-2026");
  assert.match(formatDisplayDateTime(date), /^22-12-2026 /);
});
