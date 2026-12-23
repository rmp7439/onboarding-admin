import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/hooks/useEmployeeSearch.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

// Deterministic hook-level harness: simulate synchronous state, delayed router
// transitions, and a fake clock without any employee data or API requests.
// This does not simulate a browser's native caret.
function harness(initial = "") {
  let params = new URLSearchParams(initial);
  let location = { key: "initial" };
  let navigationType = "POP";
  let pending = [];
  let writes = [];
  let slots = [];
  let index = 0;
  let dirty = false;
  let effects = [];
  let clock = 0;
  let timers = new Map();
  let nextTimer = 0;
  let nextKey = 0;
  const same = (a, b) => b && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
  const react = {
    useState(initialValue) {
      const i = index++;
      if (!slots[i]) {
        const slot = { value: initialValue };
        slot.set = value => {
          if (!Object.is(slot.value, value)) { slot.value = value; dirty = true; }
        };
        slots[i] = slot;
      }
      return [slots[i].value, slots[i].set];
    },
    useCallback(fn, deps) {
      const i = index++;
      if (!slots[i] || !same(deps, slots[i].deps)) slots[i] = { fn, deps };
      return slots[i].fn;
    },
    useEffect(fn, deps) {
      const i = index++;
      const previous = slots[i];
      if (!previous || !same(deps, previous.deps)) {
        effects.push(() => {
          previous?.cleanup?.();
          slots[i] = { deps, cleanup: fn() };
        });
      }
    },
  };
  function makeSetter(snapshot) {
    return (next, options) => {
      const result = new URLSearchParams(typeof next === "function" ? next(new URLSearchParams(snapshot)) : next);
      writes.push({ query: result.toString(), options });
      pending.push(result);
    };
  }
  let setter = makeSetter(params);
  const router = {
    useSearchParams: () => [params, setter],
    useLocation: () => location,
    useNavigationType: () => navigationType,
  };
  const exports = {};
  runInNewContext(compiled, {
    exports, require: name => name === "react" ? react : router,
    URLSearchParams,
    setTimeout: (fn, delay) => { timers.set(++nextTimer, { fn, until: clock + delay }); return nextTimer; },
    clearTimeout: id => timers.delete(id),
  });
  let state;
  function render() {
    do {
      dirty = false; index = 0; effects = [];
      state = exports.useEmployeeSearch();
    } while (dirty);
    effects.forEach(fn => fn());
    return state;
  }
  function navigate(query, type) {
    params = new URLSearchParams(query);
    setter = makeSetter(params);
    location = { key: String(++nextKey) };
    navigationType = type;
    render();
  }
  render();
  return {
    get state() { return state; },
    get params() { return params; },
    get writes() { return writes; },
    type(value) { state.setSearchQuery(value); render(); },
    tick(ms) {
      clock += ms;
      for (const [id, timer] of [...timers]) {
        if (timer.until <= clock) { timers.delete(id); timer.fn(); }
      }
      render();
    },
    commit() { assert.ok(pending.length); navigate(pending.shift(), "REPLACE"); },
    pop(query) { pending = []; navigate(query, "POP"); },
    filter(key, value) { state.updateParams(key, value); render(); },
    reset() { state.reset(); render(); },
  };
}

test("inserting letters at the beginning or middle updates the input before navigation", () => {
  const h = harness("search=Kumar+Sharma");
  h.type("RKumar Sharma");
  assert.equal(h.state.searchQuery, "RKumar Sharma");
  assert.equal(h.state.debouncedSearch, "Kumar Sharma");
  h.tick(100);
  h.type("Ravi Kumar Sharma");
  h.tick(299);
  assert.equal(h.writes.length, 0);
  h.tick(1);
  assert.equal(h.writes.length, 1);
  h.commit();
  assert.equal(h.state.debouncedSearch, "Ravi Kumar Sharma");
  assert.equal(h.state.searchQuery, "Ravi Kumar Sharma");
});

test("a delayed older navigation does not overwrite the latest typing", () => {
  const h = harness("search=Sharma");
  h.type("Kumar Sharma");
  h.tick(300);
  h.type("Ravi Kumar Sharma");
  h.commit();
  assert.equal(h.state.searchQuery, "Ravi Kumar Sharma");
  h.tick(300);
  h.commit();
  assert.equal(h.state.debouncedSearch, "Ravi Kumar Sharma");
});

test("search preserves other filters and resets pagination", () => {
  const h = harness("status=PENDING&unit=Hazira&date=2026-12-23&page=4");
  h.type("Ravi Kumar");
  h.tick(300);
  h.commit();
  assert.equal(h.params.get("search"), "Ravi Kumar");
  assert.equal(h.params.get("status"), "PENDING");
  assert.equal(h.params.get("unit"), "Hazira");
  assert.equal(h.params.get("date"), "2026-12-23");
  assert.equal(h.params.has("page"), false);
  assert.equal(h.writes[0].options.replace, true);
});

test("a filter changed while typing survives the search commit", () => {
  const h = harness("search=Kumar&status=PENDING");
  h.type("Ravi Kumar");
  h.filter("unit", "Dahej");
  h.commit();
  h.tick(300);
  h.commit();
  assert.equal(h.params.get("unit"), "Dahej");
  assert.equal(h.params.get("search"), "Ravi Kumar");
  assert.equal(h.params.get("status"), "PENDING");
});

test("back/forward restores URL search and cancels pending typing", () => {
  const h = harness("search=Kumar");
  h.type("Ravi Kumar");
  h.tick(100);
  h.pop("search=Sharma&page=2");
  h.tick(500);
  assert.equal(h.state.searchQuery, "Sharma");
  assert.equal(h.state.debouncedSearch, "Sharma");
  assert.equal(h.params.get("page"), "2");
  assert.equal(h.writes.length, 0);
});

test("refresh clears draft and committed query without restoring pending text", () => {
  const h = harness("search=Kumar&unit=Hazira");
  h.type("Ravi Kumar");
  h.reset();
  h.commit();
  h.tick(500);
  assert.equal(h.state.searchQuery, "");
  assert.equal(h.state.debouncedSearch, "");
  assert.equal(h.params.toString(), "");
  assert.equal(h.writes.length, 1);
});

test("literal ALL is a search term, and clearing search removes only its filter and page", () => {
  const h = harness("unit=Hazira&page=2");
  h.type("ALL");
  h.tick(300);
  h.commit();
  assert.equal(h.params.get("search"), "ALL");
  h.type("");
  h.tick(300);
  h.commit();
  assert.equal(h.params.has("search"), false);
  assert.equal(h.params.get("unit"), "Hazira");
});
