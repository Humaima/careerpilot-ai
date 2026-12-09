import { GoogleAuthProvider } from "firebase/auth";

// Re-use the single Firebase app from services/firebase.ts, which also sets up
// App Check. Initializing Firebase in two places meant App Check could be
// configured after other services had already started.
export { auth } from "./services/firebase";

export const googleProvider = new GoogleAuthProvider();
