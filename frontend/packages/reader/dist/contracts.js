function a(e) {
  return !!(e && typeof e == "object" && ("code" in e || "status" in e));
}
function c(e, r, o) {
  const t = new Error(e);
  return t.name = "ReaderTransportError", r !== void 0 && (t.status = r), o && (t.code = o), t;
}
const n = (e) => `retainpdf:reader:before-study:v1:${e}`;
function u(e, r) {
  try {
    localStorage.setItem(n(e), r ?? "");
  } catch {
  }
}
function f(e) {
  try {
    return localStorage.getItem(n(e)) || null;
  } catch {
    return null;
  }
}
export {
  c as createReaderTransportError,
  a as isReaderTransportError,
  u as rememberBeforeStudy,
  f as versionBeforeStudy
};
//# sourceMappingURL=contracts.js.map
