export interface CareerRecommendation {
  role: string;
  matchScore: number;
  reason: string;
  matchingSkills: string[];
  missingSkills: string[];
  recommendedNextSteps: string[];
}

export interface CareerRecommendationsResult {
  recommendations: CareerRecommendation[];
}
