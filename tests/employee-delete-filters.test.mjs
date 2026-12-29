import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

// Execute the actual page and action-panel callbacks with synthetic rows,
// a simulated router, and stubbed network mutations. No real DELETE requests.
function loadComponent(path, overrides) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const exports = {};
  const jsx = (type, props) => ({ type, props });
  runInNewContext(compiled, {
    exports, URLSearchParams,
    require(name) {
      if (name === "react/jsx-runtime") return { jsx, jsxs: jsx };
      return overrides[name] ?? new Proxy({}, { get: (_, key) => key });
    },
  });
  return exports;
}

function find(node, predicate) {
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = find(item, predicate);
      if (found) return found;
    }
  } else if (node && typeof node === "object") {
    if (predicate(node)) return node;
    return find(node.props?.children, predicate);
  }
}

const mutation = { isPending: false, isError: false, mutate() {}, reset() {} };
const hooks = {
  useUpdateEmployeeStatus: () => mutation,
  useReturnEmployeeForCorrection: () => mutation,
  useAssignEmployeeCode: () => mutation,
};
const rows = count => Array.from({ length: count }, (_, i) => ({
  id: `test-${i}`, name: "Synthetic Employee", status: "REJECTED",
  joiningDate: "2026-12-01", unit: "Test & Unit",
}));

function list(query, { data = rows(1), isLoading = false, isFetching = false, isError = false } = {}) {
  const calls = [], updates = [], refreshes = [];
  const params = new URLSearchParams(query);
  const page = loadComponent("../src/pages/Employees/index.tsx", {
    react: { useState: value => [value, () => {}], useEffect: fn => fn() },
    "react-router-dom": { useNavigate: () => (...args) => calls.push(args) },
    "../../hooks/useEmployeeSearch": { useEmployeeSearch: () => ({
      searchParams: params, searchQuery: params.get("search") || "", setSearchQuery() {},
      debouncedSearch: params.get("search") || "",
      updateParams: (...args) => updates.push(args), reset: () => refreshes.push("reset"),
    }) },
    "../../hooks/useEmployees": { useEmployees: () => ({
      data, isLoading, isFetching, isError, refetch: () => refreshes.push("refetch"),
    }) },
    "../../hooks/useEmployeeMutations": hooks,
    "../../hooks/useToast": { useToast: () => ({ toast() {} }) },
    "../../utils/dataFormatter": { formatDisplayDate: value => value },
  }).default();
  return { page, calls, updates, refreshes };
}

function detail(state, role = "SUPER_ADMIN", employeeId = "test-0") {
  const calls = [], writes = [], requests = [];
  const panel = loadComponent("../src/pages/EmployeeDetails/components/ActionPanel.tsx", {
    react: { useState: value => [value, next => writes.push(next)] },
    "react-router-dom": {
      useNavigate: () => (...args) => calls.push(args),
      useLocation: () => ({ state }),
    },
    "../../../hooks/useEmployeeMutations": {
      ...hooks, useDeleteEmployee: () => ({ ...mutation, mutate: (id, callbacks) => requests.push({ id, callbacks }) }),
    },
    "../../../hooks/useToast": { useToast: () => ({ toast() {} }) },
    "../../../hooks/useAuth": { useAuth: () => ({ user: { role } }) },
  }).ActionPanel({ employeeId, status: "REJECTED", onEditClick() {} });
  return { panel, calls, writes, requests, dialog: find(panel, node => node.type === "DeleteEmployeeDialog") };
}

const query = "status=REJECTED&unit=Test+%26+Unit&date=2026-12-01&search=Synthetic&page=2";

test("opening a filtered employee and successfully deleting returns to exactly the same list filters", () => {
  const view = list(query, { data: rows(11) });
  const button = find(view.page, node => node.type === "Button" && node.props.children?.includes?.(" View"));
  assert.ok(button);
  button.props.onClick();
  assert.equal(view.calls[0][0], "/employees/test-10");
  const state = view.calls[0][1].state;
  assert.equal(state.employeeListSearch, query);
  const d = detail(state, "SUPER_ADMIN", "test-10");
  d.dialog.props.onConfirm();
  assert.equal(d.requests[0].id, "test-10");
  assert.equal(d.calls.length, 0);
  d.requests[0].callbacks.onSuccess();
  assert.equal(d.calls[0][0].pathname, "/employees");
  assert.equal(d.calls[0][0].search, "?" + query);
  assert.equal(d.calls[0][1].replace, true);
});

test("unfiltered and directly opened details safely return to the normal list", () => {
  for (const state of [null, {}, { employeeListSearch: "" }, { employeeListSearch: 123 }]) {
    const d = detail(state);
    d.dialog.props.onConfirm();
    d.requests[0].callbacks.onSuccess();
    assert.equal(d.calls[0][0].pathname, "/employees");
    assert.equal(d.calls[0][0].search, "");
  }
});

test("deletion errors and cancellation never navigate away", () => {
  const d = detail({ employeeListSearch: query });
  d.dialog.props.onOpenChange(false);
  assert.equal(d.calls.length, 0);
  assert.equal(d.requests.length, 0);
  d.dialog.props.onConfirm();
  d.requests[0].callbacks.onError(new Error("Network failure"));
  assert.equal(d.calls.length, 0);
  assert.ok(d.writes.includes("Network failure"));
});

test("a valid page survives initial loading, background refresh, and completed refresh", () => {
  for (const result of [
    { data: [], isLoading: true, isFetching: true },
    { data: rows(1), isFetching: true },
    { data: rows(11) },
    { data: [], isError: true },
  ]) assert.equal(list(query, result).updates.length, 0);
});

test("the last invalid page moves to the nearest remaining page without clearing filters", () => {
  const q = query.replace("page=2", "page=3");
  const view = list(q, { data: rows(20) });
  assert.deepEqual(view.updates, [["page", "2"]]);
  assert.deepEqual(list(q, { data: [] }).updates, [["page", "1"]]);
});

test("explicit refresh still resets filters and requests fresh data", () => {
  const view = list(query, { data: rows(11) });
  const filters = find(view.page, node => node.type === "EmployeeFilters");
  filters.props.onRefresh();
  assert.deepEqual(view.refreshes, ["reset", "refetch"]);
});

test("regular admins still cannot see the delete button", () => {
  const d = detail(null, "ADMIN");
  assert.equal(find(d.panel, node => node.type === "Button" && node.props.children?.includes?.(" Delete Employee")), undefined);
});
