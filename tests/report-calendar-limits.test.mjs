import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = readFileSync(new URL("../src/pages/Reports/components/FilterPanel.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const exports = {};
runInNewContext(compiled, {
  exports,
  require: (name) => {
    if (name === "react/jsx-runtime") return require(name);
    if (name.endsWith("/dataFormatter")) return { currentIstYear: () => 2026 };
    if (name.endsWith("/useUnits")) return { useUnits: () => ({ data: [] }) };
    if (name.endsWith("/useUsers")) return { useUsers: () => ({ data: [] }) };
    for (const component of ["Select", "Label", "Button"]) {
      if (name.endsWith("/" + component)) return { [component]: component };
    }
    throw new Error("Unexpected import: " + name);
  },
});

function find(element, predicate) {
  if (!element || typeof element !== "object") return undefined;
  if (Array.isArray(element)) return element.map(child => find(child, predicate)).find(Boolean);
  if (predicate(element)) return element;
  return find(element.props?.children, predicate);
}
function harness(initial) {
  let filters = { day: "", month: "", year: "", unit: "Site A", userId: "user-a", ...initial };
  const setFilters = update => { filters = update(filters); };
  const panel = () => exports.FilterPanel({ filters, setFilters, onApply() {}, onReset() {} });
  const select = id => find(panel(), el => el.type === "Select" && el.props.id === id);
  return {
    select,
    days: () => select("day").props.children.flat().map(el => el.props.value),
    change: (id, value) => select(id).props.onChange({ target: { value } }),
    applyDisabled: () => find(panel(), el => el.type === "Button" && el.props.children === "Apply Filters").props.disabled,
    filters: () => filters,
  };
}

test("all 12 month dropdowns show only valid calendar days", () => {
  for (const [year, feb] of [["2024", 29], ["2026", 28], ["2000", 29], ["2100", 28]]) {
    [31, feb, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].forEach((max, i) => {
      const h = harness({ year, month: String(i + 1) });
      assert.deepEqual(Array.from(h.days()), ["", ...Array.from({ length: max }, (_, n) => String(n + 1))]);
    });
  }
});

test("February permits day 29 only after selecting a leap year", () => {
  const h = harness({ month: "2" });
  assert.equal(h.days().at(-1), "28");
  assert.equal(h.applyDisabled(), true);
  h.change("year", "2024");
  assert.equal(h.days().at(-1), "29");
  h.change("day", "29");
  assert.equal(h.applyDisabled(), false);
  h.change("year", "2025");
  assert.equal(h.days().at(-1), "28");
  assert.equal(h.filters().day, "");
  assert.equal(h.applyDisabled(), false);
});

test("month changes clear invalid day but preserve valid day and other filters", () => {
  const h = harness({ year: "2026", month: "1", day: "31" });
  h.change("month", "4");
  assert.equal(h.filters().day, "");
  assert.equal(h.select("day").props.value, "");
  h.change("day", "30");
  h.change("month", "6");
  assert.equal(h.filters().day, "30");
  assert.equal(h.filters().unit, "Site A");
  assert.equal(h.filters().userId, "user-a");
});

test("all-date options and existing incomplete-filter validation are preserved", () => {
  const h = harness({});
  assert.equal(h.days().at(-1), "31");
  assert.equal(h.applyDisabled(), false);
  h.change("day", "1");
  assert.equal(h.applyDisabled(), true);
  h.change("month", "1");
  assert.equal(h.applyDisabled(), true);
  h.change("year", "2026");
  assert.equal(h.applyDisabled(), false);
  h.change("month", "");
  assert.equal(h.applyDisabled(), true);
  h.change("day", "");
  assert.equal(h.applyDisabled(), false);
  h.change("year", "");
  assert.equal(h.applyDisabled(), false);
});

test("an invalid preexisting day cannot be applied", () => {
  const h = harness({ year: "2026", month: "2", day: "29" });
  assert.equal(h.applyDisabled(), true);
});
