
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
    <section className="rounded-2xl border border-slate-200 bg-white p-6">

      <div className="flex items-center gap-2">
        <Sparkles className="text-indigo-600" />
        <h2 className="text-lg font-semibold">
          Test CareerPilot Intelligence
        </h2>
      </div>

      <p className="mt-2 text-sm text-slate-500">
        Generate your first AI-powered career analysis using Gemini.
      </p>

      <div className="mt-5 flex flex-wrap gap-3">

      <button
        onClick={() => handleTest(pingGemini)}
        disabled={loading}
        className="flex items-center gap-2 rounded-xl border border-indigo-200 px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
      >
        Quick connection check
      </button>

      <button
        onClick={() => handleTest()}
        disabled={loading}
        className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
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
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {response && (
        <div className="mt-5 whitespace-pre-wrap rounded-xl bg-slate-50 p-5 text-sm leading-7">
          {response}
        </div>
      )}

    </section>
  );
}
