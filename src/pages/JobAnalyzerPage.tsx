import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, CircleDashed, CircleHelp, Lightbulb, Route, Scale } from "lucide-react";
import { useAuth } from "../AuthContext";
import { useCareerData } from "../CareerDataContext";
import JobAnalyzer from "../components/JobAnalyzer";
import { generateJobAnalysis } from "../services/jobAnalysisService";
import { saveJobAnalysis } from "../services/firestoreService";
import type { StoredJobAnalysis } from "../types/jobAnalysis";
import { Card, ErrorBox, LoadingState, NeedsProfile, Page, Tags } from "../components/ui";

export default function JobAnalyzerPage() {
  const { user } = useAuth();
  const { profile, jobAnalysis, setJobAnalysis, loading: loadingSaved } = useCareerData();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze(jobDescription: string) {
    if (!profile) return;

    setLoading(true);
    setError("");

    try {
      if (!user) throw new Error("Please log in first.");

      const analysis = await generateJobAnalysis(profile, jobDescription);
      console.log("Generated job analysis:", analysis);

      const saved = await saveJobAnalysis(user.uid, analysis, jobDescription);
      setJobAnalysis(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not analyze the job description.");
    } finally {
      setLoading(false);
    }
  }

  if (loadingSaved) return <Page><LoadingState /></Page>;
  if (!profile) return <Page><NeedsProfile feature="The job analyzer" /></Page>;

  return (
    <Page>
      <JobAnalyzer onAnalyze={handleAnalyze} loading={loading} />
      <ErrorBox message={error} />
      {jobAnalysis && <AnalysisResult analysis={jobAnalysis} />}
    </Page>
  );
}

function AnalysisResult({ analysis }: { analysis: StoredJobAnalysis }) {
  const navigate = useNavigate();
  const score = Math.round(analysis.skillsAlignmentScore);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-600 p-6 text-white">
        <p className="text-sm text-indigo-100">Job Skills Analysis</p>
        <h2 className="mt-1 text-xl font-bold">{analysis.jobTitle || "Job title not stated"}</h2>
        <p className="mt-4 text-5xl font-bold">
          {score}<span className="text-2xl text-indigo-200">/100</span>
        </p>
        <p className="mt-1 text-xs text-indigo-100">
          Skills alignment score — not a prediction of hiring outcome.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card title="Matching skills" icon={<CheckCircle2 size={18} />}>
          <p className="mb-3 text-xs text-slate-500">Demonstrated in your profile</p>
          <Tags items={analysis.matchingSkills} tone="green" emptyText="None found." />
        </Card>
        <Card title="Partial matches" icon={<CircleHelp size={18} />}>
          <p className="mb-3 text-xs text-slate-500">Some related evidence</p>
          <Tags items={analysis.partialMatches} tone="amber" emptyText="None found." />
        </Card>
        <Card title="Not demonstrated" icon={<CircleDashed size={18} />}>
          <p className="mb-3 text-xs text-slate-500">Not shown in your CV — review these</p>
          <Tags items={analysis.missingSkills} tone="red" emptyText="None found." />
        </Card>
      </div>

      <Card title="Experience alignment" icon={<Scale size={18} />}>
        <p className="text-sm leading-6 text-slate-600">
          {analysis.experienceAlignment || "No assessment available."}
        </p>
      </Card>

      <Card title="Recommendations" icon={<Lightbulb size={18} />}>
        {analysis.recommendations.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
            {analysis.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
          </ul>
        ) : (
          <p className="text-sm text-slate-400">No recommendations.</p>
        )}
      </Card>

      <button
        type="button"
        onClick={() =>
          navigate(`/roadmap?role=${encodeURIComponent(analysis.jobTitle)}&useAnalysis=1`)
        }
        className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
      >
        <Route size={17} />
        Build a 30-day roadmap to close these gaps
      </button>
    </div>
  );
}
