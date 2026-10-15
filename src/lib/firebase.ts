// Firebase web config values are publishable identifiers (not secrets).
// Security is enforced by Firestore/Storage rules (see firebase/ folder).
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";

const env = import.meta.env;
export const firebaseConfig = {
  apiKey: env["VITE_FIREBASE_API_KEY"] as string | undefined,
  authDomain: env["VITE_FIREBASE_AUTH_DOMAIN"] as string | undefined,
  projectId: env["VITE_FIREBASE_PROJECT_ID"] as string | undefined,
  storageBucket: env["VITE_FIREBASE_STORAGE_BUCKET"] as string | undefined,
  appId: env["VITE_FIREBASE_APP_ID"] as string | undefined,
};

export const firebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.storageBucket,
);

export const FIREBASE_ENV_VARS = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_APP_ID",
];

export function getFirebaseApp(): FirebaseApp {
  if (!firebaseConfigured) throw new Error("Firebase is not configured");
  return getApps()[0] ?? initializeApp(firebaseConfig as Record<string, string>);
}

export async function fb() {
  const app = getFirebaseApp();
  const [fs, auth, storage] = await Promise.all([
    import("firebase/firestore"),
    import("firebase/auth"),
    import("firebase/storage"),
  ]);
  return {
    fs,
    authMod: auth,
    storageMod: storage,
    db: fs.getFirestore(app),
    auth: auth.getAuth(app),
    storage: storage.getStorage(app),
  };
}
