
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
} from "firebase/ai";

import { firebaseApp } from "./firebase";

const ai = getAI(firebaseApp, {
  backend: new GoogleAIBackend(),
});

const model = getGenerativeModel(ai, {
  model: "gemini-4-hydrogen", // Keep your currently configured model
});

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isOverloadError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : String(error);

  return (
    message.includes("GEMINI_DEVELOPER_OVERLOADED") ||
    message.includes("429") ||
    message.includes("503") ||
    message.includes("RESOURCE_EXHAUSTED")
  );
}

export async function generateAIResponse(
  prompt: string
): Promise<string> {

  const maxRetries = 3;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {

    try {

      const result = await model.generateContent(prompt);

      return result.response.text();

    } catch (error) {

      console.error(
        `Gemini attempt ${attempt + 1} failed:`,
        error
      );

      if (!isOverloadError(error)) {
        throw error;
      }

      if (attempt === maxRetries) {
        throw new Error(
          "Gemini is currently experiencing high demand. " +
          "Please try again in a few minutes.",
          { cause: error }
        );
      }

      // Exponential backoff with jitter
      const baseDelay = 2000 * Math.pow(2, attempt);
      const jitter = Math.random() * 1000;

      await sleep(baseDelay + jitter);
    }
  }

  throw new Error("Unable to generate an AI response.");
}

// Quick connectivity check: a short, cheap request with a known answer
export async function pingGemini(): Promise<string> {
  return await generateAIResponse(
    "Reply with exactly: CareerPilot AI is working."
  );
}

// Career analysis test
export async function testCareerAnalysis(): Promise<string> {
  const prompt = `
    You are CareerPilot AI, an expert career advisor.

    Analyze this sample professional profile:

    Education: BS Computer Engineering
    Experience: Entry-level
    Skills:
    - Python
    - Machine Learning
    - Natural Language Processing
    - LangChain
    - Retrieval Augmented Generation

    Recommend three suitable career paths.

    For each recommendation explain:
    1. Why it matches the profile.
    2. Existing relevant skills.
    3. Skills that should be improved.

    Return a clear, structured response.
  `;

  return await generateAIResponse(prompt);
}
