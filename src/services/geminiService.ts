
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
} from "firebase/ai";

import { getToken } from "firebase/app-check";
import { appCheck, firebaseApp } from "./firebase";

const ai = getAI(firebaseApp, {
  backend: new GoogleAIBackend(),
});

// Set VITE_GEMINI_MODEL in .env to change models without editing code.
const MODEL_NAME: string = import.meta.env.VITE_GEMINI_MODEL || "gemini-4-hydrogen";

const model = getGenerativeModel(ai, {
  model: MODEL_NAME,
});

/**
 * Local demo option: with VITE_GEMINI_API_KEY set (see .env.demo), Gemini is
 * called directly with that key instead of through Firebase AI Logic.
 * The key would be visible in the browser, so it is only ever used by the
 * dev server: production builds ignore it.
 */
const DIRECT_API_KEY: string | undefined = import.meta.env.DEV
  ? import.meta.env.VITE_GEMINI_API_KEY || undefined
  : undefined;

if (DIRECT_API_KEY) {
  console.info("Gemini: using VITE_GEMINI_API_KEY directly (local demo mode).");
}

type DirectClient = { generate: (prompt: string) => Promise<string> };
let directClientPromise: Promise<DirectClient> | null = null;

function getDirectClient(apiKey: string): Promise<DirectClient> {
  // Loaded on demand so the normal app doesn't ship this SDK's code path.
  directClientPromise ??= import("@google/genai").then(({ GoogleGenAI }) => {
    const client = new GoogleGenAI({ apiKey });
    return {
      generate: async (prompt: string) => {
        const response = await client.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
        });
        return response.text ?? "";
      },
    };
  });
  return directClientPromise;
}

async function callGemini(prompt: string): Promise<string> {
  if (DIRECT_API_KEY) {
    const client = await getDirectClient(DIRECT_API_KEY);
    return client.generate(prompt);
  }

  const result = await model.generateContent(prompt);
  return result.response.text();
}

function isAppCheckError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes("App Check");
}

/**
 * When App Check can't get a token (reCAPTCHA blocked, unregistered debug
 * token, throttled after earlier failures...), the SDK sends a placeholder
 * token and Gemini only reports "token is invalid". Asking App Check for a
 * token directly surfaces the real cause.
 */
async function explainAppCheckFailure(original: unknown): Promise<Error> {
  if (!appCheck) {
    return new Error(
      "App Check is not set up: VITE_RECAPTCHA_ENTERPRISE_SITE_KEY is missing from .env.",
      { cause: original }
    );
  }

  try {
    await getToken(appCheck, /* forceRefresh */ true);
  } catch (appCheckError) {
    const reason = appCheckError instanceof Error ? appCheckError.message : String(appCheckError);
    console.error("App Check could not get a token:", appCheckError);
    return new Error(`Security check (App Check) failed: ${reason}`, { cause: original });
  }

  // App Check now issues a token, but Gemini rejected the earlier one.
  return new Error(
    "Security check (App Check) was rejected. Refresh the page and try again.",
    { cause: original }
  );
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

type GeminiFailure = "quota-day" | "quota-minute" | "overloaded" | "other";

/**
 * Tells apart the two kinds of "try again later" errors:
 * - 429 / RESOURCE_EXHAUSTED: this project's Gemini quota is used up.
 *   A per-minute quota frees up within a minute; a daily one does not.
 * - 503 / overloaded: Google's servers are busy; a short wait usually helps.
 */
function classifyGeminiError(error: unknown): GeminiFailure {
  const message = error instanceof Error ? error.message : String(error);
  // Errors from the direct SDK carry the HTTP status as a number.
  const status = (error as { status?: unknown })?.status;

  if (status === 429) {
    return /per ?day|PerDay|daily/i.test(message) ? "quota-day" : "quota-minute";
  }
  if (status === 503) {
    return "overloaded";
  }

  if (/\[429\b|RESOURCE_EXHAUSTED|quota/i.test(message)) {
    return /per ?day|PerDay|daily/i.test(message) ? "quota-day" : "quota-minute";
  }

  if (/\[503\b|OVERLOADED|UNAVAILABLE|overloaded/i.test(message)) {
    return "overloaded";
  }

  return "other";
}

// Wait times between attempts, in ms. Per-minute quotas need longer waits
// than a busy server.
const RETRY_DELAYS: Record<"quota-minute" | "overloaded", number[]> = {
  "quota-minute": [15000, 30000],
  overloaded: [2000, 4000, 8000],
};

const FINAL_MESSAGES: Record<Exclude<GeminiFailure, "other">, string> = {
  "quota-day":
    "Your project has used its daily Gemini quota. It usually resets at midnight Pacific time. " +
    "To raise the limit, upgrade the Firebase project to the Blaze plan.",
  "quota-minute":
    "Too many AI requests in a short time. Wait a minute, then try again.",
  overloaded:
    "Gemini's servers are busy right now. Please try again in a few minutes.",
};

export async function generateAIResponse(
  prompt: string
): Promise<string> {

  for (let attempt = 0; ; attempt++) {

    try {

      return await callGemini(prompt);

    } catch (error) {

      console.error(
        `Gemini attempt ${attempt + 1} failed:`,
        error
      );

      if (isAppCheckError(error)) {
        throw await explainAppCheckFailure(error);
      }

      const kind = classifyGeminiError(error);

      if (kind === "other") {
        throw error;
      }

      // A daily quota won't free up by retrying, so stop straight away.
      const delays = kind === "quota-day" ? [] : RETRY_DELAYS[kind];

      if (attempt >= delays.length) {
        throw new Error(FINAL_MESSAGES[kind], { cause: error });
      }

      // Backoff with jitter
      await sleep(delays[attempt] + Math.random() * 1000);
    }
  }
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
