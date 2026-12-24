import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
test("export document routes are inside protected admin layout and use authenticated blob request", () => {
  const routes = read("../src/routes/index.tsx");
  const protectedRoutes = routes.slice(routes.indexOf("element: <ProtectedRoute />"));
  assert.match(protectedRoutes, /path: "reports\/document\/:docId", element: <ReportDocumentViewer\s*\/>/);
  assert.match(protectedRoutes, /path: "reports\/document\/:docId\/all", element: <ReportDocumentViewer all\s*\/>/);
  const viewer = read("../src/pages/Reports/ReportDocumentViewer.tsx");
  assert.match(viewer, /apiClient\.get<Blob>/);
  assert.match(viewer, /responseType: "blob"/);
  assert.match(viewer, /format: "pdf"/);
  assert.match(viewer, /URL\.revokeObjectURL/);
  assert.match(read("../src/routes/PublicRoute.tsx"), /location\.state\?\.from\?\.pathname/);
  assert.match(read("../src/api/axios.ts"), /config\.headers\.Authorization/);
});
