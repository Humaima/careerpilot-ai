import { z } from "zod";
import { generateValidatedJson } from "./aiJson";
import { jobAnalysisPrompt } from "../prompts/jobAnalysis";
import type { CareerProfile } from "../types/career";
import type { JobAnalysis } from "../types/jobAnalysis";

export const jobAnalysisSchema = z.object({
  jobTitle: z.string(),
  matchingSkills: z.array(z.string()),
  partialMatches: z.array(z.string()),
  missingSkills: z.array(z.string()),
  experienceAlignment: z.string(),
  recommendations: z.array(z.string()),
  skillsAlignmentScore: z.number().min(0).max(100),
});

export async function generateJobAnalysis(
  profile: CareerProfile,
  jobDescription: string
): Promise<JobAnalysis> {
  if (jobDescription.trim().length < 100) {
    throw new Error("Please enter a more detailed job description.");
  }

  return generateValidatedJson(
    jobAnalysisPrompt(profile, jobDescription),
    jobAnalysisSchema,
    "job analysis"
  );
}
