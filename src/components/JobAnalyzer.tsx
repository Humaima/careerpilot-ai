import { useState } from "react";
import { BriefcaseBusiness, LoaderCircle } from "lucide-react";

interface JobAnalyzerProps {
  onAnalyze: (jobDescription: string) => Promise<void>;
  loading: boolean;
}

const MIN_LENGTH = 100;
const MAX_LENGTH = 15000;

export default function JobAnalyzer({
  onAnalyze,
  loading,
}: JobAnalyzerProps) {
  const [description, setDescription] = useState("");
  const tooShort = description.trim().length < MIN_LENGTH;

  async function handleSubmit() {
    if (tooShort) return;
    await onAnalyze(description.trim());
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-bold">
        Analyze a Job Description
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        Paste a job description to compare it with your career profile.
      </p>

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Paste the job description here..."
        rows={8}
        maxLength={MAX_LENGTH}
        className="mt-4 w-full rounded-xl border border-slate-300 p-4 text-sm outline-none focus:border-indigo-500"
      />

      <p className="mt-2 text-xs text-slate-500">
        {description.length}/{MAX_LENGTH} characters
        {tooShort && description.length > 0 && ` · at least ${MIN_LENGTH} needed for a useful analysis`}
      </p>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading || tooShort}
        className="mt-4 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? <LoaderCircle size={17} className="animate-spin" /> : <BriefcaseBusiness size={17} />}
        {loading ? "Analyzing..." : "Analyze Job"}
      </button>
    </section>
  );
}
