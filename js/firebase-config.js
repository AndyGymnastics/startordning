export const firebaseConfig = {
  apiKey: "AIzaSyB3aQC-rmIsRDNHJNdimiNFpam-3__XfRw",
  authDomain: "startordning.firebaseapp.com",
  databaseURL: "https://startordning-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "startordning",
  storageBucket: "startordning.firebasestorage.app",
  messagingSenderId: "629089959001",
  appId: "1:629089959001:web:66d286bfa97b0463320548"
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
