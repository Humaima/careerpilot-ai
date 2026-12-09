import { useState } from "react";
import { BriefcaseBusiness } from "lucide-react";
import { PrimaryButton, ProgressBar } from "./ui";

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
  const length = description.trim().length;
  const tooShort = length < MIN_LENGTH;

  async function handleSubmit() {
    if (tooShort) return;
    await onAnalyze(description.trim());
  }

  return (
    <section className="surface p-6 md:p-7">
      <label htmlFor="job-description" className="text-base font-bold text-ink-900">
        Job description
      </label>
      <p className="mt-1 text-sm text-slate-500">
        Paste the full posting, including requirements and responsibilities.
      </p>

      <textarea
        id="job-description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Paste the job description here..."
        rows={9}
        maxLength={MAX_LENGTH}
        className="field mt-4 resize-y leading-6"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="w-full max-w-xs">
          <div className="mb-1.5 flex justify-between text-xs text-slate-500">
            <span>
              {tooShort && length > 0
                ? `${MIN_LENGTH - length} more characters needed`
                : `${description.length.toLocaleString()} / ${MAX_LENGTH.toLocaleString()} characters`}
            </span>
          </div>
          <ProgressBar value={(Math.min(length, MIN_LENGTH) / MIN_LENGTH) * 100} />
        </div>

        <PrimaryButton
          onClick={handleSubmit}
          disabled={tooShort}
          loading={loading}
          icon={<BriefcaseBusiness size={17} />}
        >
          {loading ? "Analyzing..." : "Analyze Job"}
        </PrimaryButton>
      </div>
    </section>
  );
}
