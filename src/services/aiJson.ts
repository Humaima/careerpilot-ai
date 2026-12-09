import type { z } from "zod";
import { generateAIResponse } from "./geminiService";

/**
 * Pulls the JSON object out of Gemini's reply. Models sometimes wrap
 * JSON in ```json fences or add a sentence around it.
 */
export function extractJson(responseText: string): string {
  const fenced = responseText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : responseText;

  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");

  if (start === -1 || end <= start) {
    throw new Error("The AI response did not contain a JSON object.");
  }

  return candidate.slice(start, end + 1);
}

/**
 * Shared pattern for every AI feature: send the prompt through the existing
 * Gemini service, parse the JSON reply and validate it with Zod.
 * `label` is used in console logs and error messages, e.g. "roadmap".
 */
export async function generateValidatedJson<Schema extends z.ZodType>(
  prompt: string,
  schema: Schema,
  label: string
): Promise<z.output<Schema>> {
  const responseText = await generateAIResponse(prompt);

  let raw: unknown;
  try {
    raw = JSON.parse(extractJson(responseText));
  } catch (error) {
    console.error(`Could not parse ${label} response:`, responseText);
    throw new Error(
      `The AI returned a ${label} that could not be read. Please try again.`,
      { cause: error }
    );
  }

  const result = schema.safeParse(raw);

  if (!result.success) {
    console.error(`${label} failed validation:`, result.error.issues, raw);
    throw new Error(
      `The AI returned an incomplete ${label}. Please try again.`
    );
  }

  return result.data;
}

/** Wraps untrusted text (CV, job description) in clear start/end markers. */
export function fenceUntrusted(name: string, text: string): string {
  const start = `<<<${name}_START>>>`;
  const end = `<<<${name}_END>>>`;
  const safe = text.split(start).join("").split(end).join("").trim();
  return `${start}\n${safe}\n${end}`;
}
