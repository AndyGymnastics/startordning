export const firebaseConfig = {
  apiKey: "xxxx",
  authDomain: "xx.firebaseapp.com",
  databaseURL: "https://xx",
  projectId: "xx",
  storageBucket: "xx",
  messagingSenderId: "x",
  appId: "xx"
};

export function emailToKey(email) {
  return String(email || "")
    .trim()
    .toLowerCase()
    .replaceAll(".", "_dot_")
    .replaceAll("@", "_at_");
}

export function escapeHtml(str) {
  if (str == null) return "";
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

export function slugId(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
