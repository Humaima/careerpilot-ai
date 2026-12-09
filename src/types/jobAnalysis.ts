export interface JobAnalysis {
  jobTitle: string;
  matchingSkills: string[];
  partialMatches: string[];
  missingSkills: string[];
  experienceAlignment: string;
  recommendations: string[];
  skillsAlignmentScore: number;
}

/** A job analysis as stored in Firestore, with the job description it came from. */
export interface StoredJobAnalysis extends JobAnalysis {
  id: string;
  jobDescription: string;
}
