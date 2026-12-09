import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import {
  getCareerProfile,
  getLatestJobAnalysis,
  getLatestRecommendations,
  getLatestRoadmap,
} from "./services/firestoreService";
import type { StoredCareerProfile } from "./types/career";
import type { CareerRecommendation } from "./types/recommendations";
import type { StoredJobAnalysis } from "./types/jobAnalysis";
import type { LearningRoadmap } from "./types/roadmap";

type CareerData = {
  /** True while saved data is being loaded from Firestore. */
  loading: boolean;
  loadError: string;

  profile: StoredCareerProfile | null;
  setProfile: (profile: StoredCareerProfile | null) => void;

  recommendations: CareerRecommendation[] | null;
  setRecommendations: (recommendations: CareerRecommendation[] | null) => void;

  jobAnalysis: StoredJobAnalysis | null;
  setJobAnalysis: (analysis: StoredJobAnalysis | null) => void;

  roadmap: LearningRoadmap | null;
  setRoadmap: (roadmap: LearningRoadmap | null) => void;
};

const CareerDataContext = createContext<CareerData | null>(null);

/**
 * Loads the signed-in user's saved profile, recommendations, latest job
 * analysis and roadmap from Firestore, and shares them with every page.
 * It runs after Firebase Auth has restored the session (via useAuth),
 * not on auth.currentUser, which can still be null at startup.
 */
export function CareerDataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.uid ?? "";

  // The provider is remounted (via key) when the user changes, so state
  // always starts empty and never shows the previous user's data.
  const [loading, setLoading] = useState(Boolean(userId));
  const [loadError, setLoadError] = useState("");
  const [profile, setProfile] = useState<StoredCareerProfile | null>(null);
  const [recommendations, setRecommendations] = useState<CareerRecommendation[] | null>(null);
  const [jobAnalysis, setJobAnalysis] = useState<StoredJobAnalysis | null>(null);
  const [roadmap, setRoadmap] = useState<LearningRoadmap | null>(null);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    Promise.allSettled([
      getCareerProfile(userId),
      getLatestRecommendations(userId),
      getLatestJobAnalysis(userId),
      getLatestRoadmap(userId),
    ]).then(([p, r, j, m]) => {
      if (cancelled) return;

      if (p.status === "fulfilled") setProfile(p.value);
      if (r.status === "fulfilled") setRecommendations(r.value);
      if (j.status === "fulfilled") setJobAnalysis(j.value);
      if (m.status === "fulfilled") setRoadmap(m.value);

      const failed = [p, r, j, m].filter((x) => x.status === "rejected");
      if (failed.length > 0) {
        console.error("Could not load saved data:", failed);
        setLoadError(
          "Some of your saved data could not be loaded. Check your connection and Firestore rules, then refresh."
        );
      }

      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  return (
    <CareerDataContext.Provider
      value={{
        loading,
        loadError,
        profile,
        setProfile,
        recommendations,
        setRecommendations,
        jobAnalysis,
        setJobAnalysis,
        roadmap,
        setRoadmap,
      }}
    >
      {children}
    </CareerDataContext.Provider>
  );
}

export function useCareerData() {
  const value = useContext(CareerDataContext);
  if (!value) {
    throw new Error("useCareerData must be used inside CareerDataProvider.");
  }
  return value;
}
