/**
 * AL-RAHMAN HOSPITAL, BALRAMPUR (UP) — SHARED FIREBASE CONFIGURATION
 * Project ID: spsir-6f634
 * Used identically by:
 *   1. Main Website + Emergency Page (al-rahman-hospital-balrampur)
 *   2. Separate Admin Portal Website (al-rahman-hospital-balrampur-admin)
 */
(function (window) {
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyDK40KBvowjKCz6VRL0BQSIqWi7BYRTOB4",
    authDomain: "spsir-6f634.firebaseapp.com",
    projectId: "spsir-6f634",
    storageBucket: "spsir-6f634.firebasestorage.app",
    messagingSenderId: "785920074463",
    appId: "1:785920074463:web:b75a8c1c0ef731722bff6a",
    measurementId: "G-1P90V1BQSQ"
  };

  const LIVE_URLS = {
    mainSite: "https://coderanand936941.github.io/al-rahman-hospital-balrampur/",
    emergencyPage: "https://coderanand936941.github.io/al-rahman-hospital-balrampur/emergency.html",
    adminSite: "https://coderanand936941.github.io/al-rahman-hospital-balrampur-admin/"
  };

  let app = null;
  let auth = null;
  let db = null;
  let initError = null;

  try {
    if (window.firebase && typeof window.firebase.initializeApp === "function") {
      app = window.firebase.apps && window.firebase.apps.length
        ? window.firebase.app()
        : window.firebase.initializeApp(firebaseConfig);
      auth = window.firebase.auth();
      db = window.firebase.firestore();
    } else {
      initError = new Error("Firebase SDK scripts not loaded.");
    }
  } catch (err) {
    initError = err;
    console.warn("[Al-Rahman Firebase] Init warning:", err && err.message ? err.message : err);
  }

  function isReady() {
    return Boolean(app && auth && db && !initError);
  }

  function formatError(err) {
    const code = (err && err.code) || "";
    const map = {
      "auth/invalid-credential": "Invalid email or password. Please try again.",
      "auth/user-not-found": "No account found for this email. Create an account first.",
      "auth/wrong-password": "Incorrect password. Please try again.",
      "auth/email-already-in-use": "This email is already registered. Please sign in instead.",
      "auth/weak-password": "Password must be at least 6 characters.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/popup-closed-by-user": "Google sign-in popup was closed.",
      "auth/operation-not-allowed":
        "Enable this sign-in method in Firebase Console → Authentication → Sign-in method (Email/Password, Google, and Anonymous).",
      "auth/unauthorized-domain":
        "Add this website domain (e.g. coderanand936941.github.io) in Firebase Console → Authentication → Settings → Authorized domains.",
      "auth/admin-restricted-operation":
        "Enable Anonymous sign-in in Firebase Console → Authentication → Sign-in method.",
      "permission-denied":
        "Firestore permission denied. Publish firestore.rules in Firebase Console and verify your Admin UID is inside /admins/{uid}."
    };
    return map[code] || (err && err.message ? err.message.replace(/^Firebase:\s*/i, "") : "Unexpected Firebase error.");
  }

  async function ensurePatientAuth() {
    if (!isReady()) return null;
    if (auth.currentUser) return auth.currentUser;
    try {
      const cred = await auth.signInAnonymously();
      return cred.user;
    } catch (err) {
      console.warn("[Al-Rahman Firebase] Anonymous auth unavailable:", err && err.code, err && err.message);
      return null;
    }
  }

  async function checkIsAdmin(uid) {
    if (!isReady() || !uid) return false;
    try {
      const snap = await db.collection("admins").doc(uid).get();
      return snap.exists;
    } catch (err) {
      return false;
    }
  }

  window.AlRahmanFirebase = {
    firebaseConfig,
    LIVE_URLS,
    app,
    auth,
    db,
    initError,
    isReady,
    formatError,
    ensurePatientAuth,
    checkIsAdmin
  };
})(window);
