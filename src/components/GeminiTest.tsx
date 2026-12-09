
import { useState } from "react";
import { Sparkles, LoaderCircle } from "lucide-react";
import { pingGemini, testCareerAnalysis } from "../services/geminiService";

export default function GeminiTest() {

  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");

  async function handleTest(run: () => Promise<string> = testCareerAnalysis) {

    setLoading(true);
    setError("");
    setResponse("");

    try {

      const result = await run();

      setResponse(result);

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

    } finally {

      setLoading(false);

    }
  }

  return (
    <section>

      <div className="flex items-center gap-2">
        <Sparkles className="text-ombre-2" />
        <h2 className="text-lg font-semibold">
          Test CareerPilot Intelligence
        </h2>
      </div>

      <p className="mt-2 text-sm text-slate-500">
        Generate your first AI-powered career analysis using Gemini.
      </p>

      <div className="mt-5 flex flex-wrap gap-3">

      <button
        type="button"
        onClick={() => handleTest(pingGemini)}
        disabled={loading}
        className="btn-secondary disabled:opacity-50"
      >
        Quick connection check
      </button>

      <button
        type="button"
        onClick={() => handleTest()}
        disabled={loading}
        className="btn-primary"
      >

        {loading ? (
          <>
            <LoaderCircle className="animate-spin" size={18} />
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles size={18} />
            Test Gemini Integration
          </>
        )}

      </button>

      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {response && (
        <div className="mt-5 whitespace-pre-wrap rounded-2xl bg-ombre-soft p-5 text-sm leading-7">
          {response}
        </div>
      )}

    </section>
  );
}
