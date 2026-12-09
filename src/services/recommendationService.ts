import { z } from "zod";
import { generateValidatedJson } from "./aiJson";
import { careerRecommendationsPrompt } from "../prompts/careerRecommendations";
import type { CareerProfile } from "../types/career";
import type { CareerRecommendationsResult } from "../types/recommendations";

export const recommendationsSchema = z.object({
  recommendations: z.array(
    z.object({
      role: z.string(),
      matchScore: z.number().min(0).max(100),
      reason: z.string(),
      matchingSkills: z.array(z.string()),
      missingSkills: z.array(z.string()),
      recommendedNextSteps: z.array(z.string()),
    })
  ).max(5),
});

export async function generateCareerRecommendations(
  profile: CareerProfile
): Promise<CareerRecommendationsResult> {
  const result = await generateValidatedJson(
    careerRecommendationsPrompt(profile),
    recommendationsSchema,
    "set of career recommendations"
  );

  // Best match first.
  result.recommendations.sort((a, b) => b.matchScore - a.matchScore);
  return result;
}
