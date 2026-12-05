import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getDatabase, ref, get, set } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { firebaseConfig, emailToKey } from "./firebase-config.js";

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(auth, provider);
}

export async function loginWithEmail(email, password) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmail(email, password) {
  return createUserWithEmailAndPassword(auth, email.trim(), password);
}

export async function resetPassword(email) {
  return sendPasswordResetEmail(auth, email.trim());
}

export async function logout() {
  return signOut(auth);
}

export async function getUserAccess(user) {
  if (!user || !user.uid) {
    return { role: null, competitions: {} };
  }

  const roleSnap = await get(ref(db, `roles/${user.uid}`));
  if (roleSnap.exists()) {
    const data = roleSnap.val() || {};
    return {
      role: data.role || null,
      competitions: data.competitions || {}
    };
  }

  if (user.email) {
    const invKey = emailToKey(user.email);
    const invSnap = await get(ref(db, `invites/${invKey}`));
    if (invSnap.exists()) {
      const inv = invSnap.val() || {};
      const activated = {
        email: user.email.toLowerCase(),
        role: inv.role || "organizer",
        competitions: inv.competitions || {}
      };
      await set(ref(db, `roles/${user.uid}`), activated);
      return {
        role: activated.role,
        competitions: activated.competitions
      };
    }
  }

  return { role: null, competitions: {} };
}

export function canAccessCompetition(access, compId) {
  if (!access || !compId) return false;
  if (access.role === "admin") return true;
  if (access.role === "organizer") {
    return Boolean(access.competitions && access.competitions[compId] === true);
  }
  return false;
}

export function watchAuth(callback) {
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback(null, { role: null, competitions: {} });
      return;
    }
    const access = await getUserAccess(user);
    callback(user, access);
  });
}
