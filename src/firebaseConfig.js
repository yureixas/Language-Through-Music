// Your Firebase keys are NOT written in this file.
// They live in .env.local, which .gitignore keeps out of Git and GitHub.
// Vite reads .env.local when the dev server starts and makes each value
// available here as import.meta.env.<NAME>.
// Only variables whose names start with VITE_ are available in browser code.
// Nothing to change in this file. See "Setup" in README.md.

const keysMissing =
  !import.meta.env.VITE_FIREBASE_API_KEY ||
  import.meta.env.VITE_FIREBASE_API_KEY === "PASTE_YOURS_HERE";

if (keysMissing) {
  console.error(
    "Firebase keys not found. Create a .env.local file as described in README.md (Setup, step 3), " +
      "then restart the dev server."
  );
}

export const firebaseConfig = {
  // The "missing-api-key" placeholder lets the pages load before you add your keys,
  // so the routing exercises still work. Sign up and log in will fail until you add them.
  apiKey: keysMissing ? "missing-api-key" : import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
