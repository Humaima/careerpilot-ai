import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";

// Save career profile
export async function saveCareerProfile(
  userId: string,
  profile: Record<string, unknown>
) {
  const profileRef = doc(
    db,
    "users",
    userId,
    "profile",
    "career"
  );

  await setDoc(profileRef, {
    ...profile,
    updatedAt: serverTimestamp(),
  });
}

// Retrieve career profile
export async function getCareerProfile(userId: string) {
  const profileRef = doc(
    db,
    "users",
    userId,
    "profile",
    "career"
  );

  const snapshot = await getDoc(profileRef);

  return snapshot.exists() ? snapshot.data() : null;
}