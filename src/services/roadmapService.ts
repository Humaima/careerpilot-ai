import { z } from "zod";
import { generateValidatedJson } from "./aiJson";
import { roadmapPrompt } from "../prompts/roadmap";
import type { CareerProfile } from "../types/career";
import type { JobAnalysis } from "../types/jobAnalysis";
import type { LearningRoadmap } from "../types/roadmap";

export const roadmapSchema = z.object({
  goal: z.string(),
  targetRole: z.string(),
  totalDuration: z.string(),
  weeks: z.array(
    z.object({
      week: z.number().int().min(1).max(4),
      title: z.string(),
      objective: z.string(),
      tasks: z.array(
        z.object({
          day: z.number().int().min(1).max(30),
          task: z.string(),
          estimatedHours: z.number().positive(),
          deliverable: z.string(),
          completionCriteria: z.string(),
        })
      ),
    })
  ).length(4),
}).superRefine((roadmap, ctx) => {
  const days = roadmap.weeks.flatMap((week) =>
    week.tasks.map((task) => task.day)
  );

  if (
    days.length !== 30 ||
    new Set(days).size !== 30 ||
    !Array.from({ length: 30 }, (_, i) => i + 1)
      .every((day) => days.includes(day))
  ) {
    ctx.addIssue({
      code: "custom",
      message: "The roadmap must cover every day from 1 to 30 exactly once.",
      path: ["weeks"],
    });
  }
});

export async function generateLearningRoadmap(
  profile: CareerProfile,
  targetRole: string,
  jobAnalysis: JobAnalysis | null
): Promise<LearningRoadmap> {
  if (!targetRole.trim()) {
    throw new Error("Choose a target role first.");
  }

  return generateValidatedJson(
    roadmapPrompt(profile, targetRole.trim(), jobAnalysis),
    roadmapSchema,
    "30-day roadmap"
  );
}
