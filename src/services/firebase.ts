import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  type AppCheck,
} from "firebase/app-check";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase
export const firebaseApp = initializeApp(firebaseConfig);

// App Check: required because enforcement is on for Firebase AI Logic.
// In development, use a debug token instead of reCAPTCHA. On first run the
// token is printed in the browser console; register it in Firebase Console ->
// App Check -> Apps -> (web app) -> Manage debug tokens.
if (import.meta.env.DEV) {
  (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN: boolean | string }).FIREBASE_APPCHECK_DEBUG_TOKEN =
    import.meta.env.VITE_APPCHECK_DEBUG_TOKEN || true;
}

const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY;

/** The App Check instance, or null if no site key is configured. */
export const appCheck: AppCheck | null = recaptchaSiteKey
  ? initializeAppCheck(firebaseApp, {
      provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
      isTokenAutoRefreshEnabled: true,
    })
  : null;

if (!appCheck) {
  console.warn(
    "App Check not initialized: set VITE_RECAPTCHA_ENTERPRISE_SITE_KEY in .env. Gemini calls will be rejected while enforcement is on."
  );
}

// Initialize Authentication
export const auth = getAuth(firebaseApp);

// Initialize Firestore
export const db = getFirestore(firebaseApp);
