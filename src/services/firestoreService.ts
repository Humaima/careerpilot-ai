import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { z } from "zod";

import { db } from "./firebase";
import { careerProfileSchema } from "./careerService";
import { recommendationsSchema } from "./recommendationService";
import { jobAnalysisSchema } from "./jobAnalysisService";
import { roadmapSchema } from "./roadmapService";
import type { CareerProfile, StoredCareerProfile } from "../types/career";
import type { CareerRecommendation } from "../types/recommendations";
import type { JobAnalysis, StoredJobAnalysis } from "../types/jobAnalysis";
import type { LearningRoadmap } from "../types/roadmap";

// Firestore layout (owner-only rules protect everything under users/{uid}):
//   users/{userId}/profile/career
//   users/{userId}/recommendations/latest
//   users/{userId}/analyses/{analysisId}
//   users/{userId}/roadmaps/latest

function requireUser(userId: string, action: string) {
  if (!userId) {
    throw new Error(`You must be logged in to ${action}.`);
  }
}

/** Validates data read back from Firestore; returns null if it doesn't fit. */
function parseStored<Schema extends z.ZodType>(
  schema: Schema,
  data: unknown,
  label: string
): z.output<Schema> | null {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.warn(`Ignoring saved ${label}: it doesn't match the expected format.`, result.error.issues);
    return null;
  }
  return result.data;
}

// ---------- Career profile ----------

export async function saveCareerProfile(
  userId: string,
  profile: CareerProfile,
  fileName: string
) {
  requireUser(userId, "save your profile");

  await setDoc(
    doc(db, "users", userId, "profile", "career"),
    {
      ...profile,
      sourceFileName: fileName,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function getCareerProfile(
  userId: string
): Promise<StoredCareerProfile | null> {
  requireUser(userId, "retrieve your profile");

  const snapshot = await getDoc(doc(db, "users", userId, "profile", "career"));
  if (!snapshot.exists()) return null;

  const data = snapshot.data();
  const profile = parseStored(careerProfileSchema, data, "profile");
  if (!profile) return null;

  return {
    ...profile,
    sourceFileName: typeof data.sourceFileName === "string" ? data.sourceFileName : "",
  };
}

// ---------- Career recommendations ----------

export async function saveLatestRecommendations(
  userId: string,
  recommendations: CareerRecommendation[]
) {
  requireUser(userId, "save recommendations");

  await setDoc(doc(db, "users", userId, "recommendations", "latest"), {
    recommendations,
    updatedAt: serverTimestamp(),
  });
}

export async function getLatestRecommendations(
  userId: string
): Promise<CareerRecommendation[] | null> {
  requireUser(userId, "retrieve recommendations");

  const snapshot = await getDoc(doc(db, "users", userId, "recommendations", "latest"));
  if (!snapshot.exists()) return null;

  return parseStored(recommendationsSchema, snapshot.data(), "recommendations")
    ?.recommendations ?? null;
}

// ---------- Job analyses ----------

export async function saveJobAnalysis(
  userId: string,
  analysis: JobAnalysis,
  jobDescription: string
): Promise<StoredJobAnalysis> {
  requireUser(userId, "save a job analysis");

  const ref = await addDoc(collection(db, "users", userId, "analyses"), {
    ...analysis,
    jobDescription,
    createdAt: serverTimestamp(),
  });

  return { ...analysis, id: ref.id, jobDescription };
}

export async function getLatestJobAnalysis(
  userId: string
): Promise<StoredJobAnalysis | null> {
  requireUser(userId, "retrieve job analyses");

  const snapshot = await getDocs(
    query(
      collection(db, "users", userId, "analyses"),
      orderBy("createdAt", "desc"),
      limit(1)
    )
  );

  const latest = snapshot.docs[0];
  if (!latest) return null;

  const data = latest.data();
  const analysis = parseStored(jobAnalysisSchema, data, "job analysis");
  if (!analysis) return null;

  return {
    ...analysis,
    id: latest.id,
    jobDescription: typeof data.jobDescription === "string" ? data.jobDescription : "",
  };
}

// ---------- Learning roadmap ----------

export async function saveLatestRoadmap(
  userId: string,
  roadmap: LearningRoadmap
) {
  requireUser(userId, "save your roadmap");

  await setDoc(doc(db, "users", userId, "roadmaps", "latest"), {
    ...roadmap,
    updatedAt: serverTimestamp(),
  });
}

export async function getLatestRoadmap(
  userId: string
): Promise<LearningRoadmap | null> {
  requireUser(userId, "retrieve your roadmap");

  const snapshot = await getDoc(doc(db, "users", userId, "roadmaps", "latest"));
  if (!snapshot.exists()) return null;

  return parseStored(roadmapSchema, snapshot.data(), "roadmap");
}
