import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, CircleDashed, CircleHelp, Lightbulb, Scale } from "lucide-react";
import { useAuth } from "../AuthContext";
import { useCareerData } from "../CareerDataContext";
import JobAnalyzer from "../components/JobAnalyzer";
import { generateJobAnalysis } from "../services/jobAnalysisService";
import { saveJobAnalysis } from "../services/firestoreService";
import type { StoredJobAnalysis } from "../types/jobAnalysis";
import {
  Card,
  ErrorBox,
  LoadingState,
  NeedsProfile,
  Page,
  PageHeader,
  ScoreRing,
  Tags,
} from "../components/ui";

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

  const header = (
    <PageHeader
      eyebrow="Step 3 · Job fit"
      title="Job description"
      accent="analyzer"
      description="Paste a job posting to see which required skills you've shown, which are partly there, and which to build next."
    />
  );

  if (loadingSaved) return <Page>{header}<LoadingState /></Page>;
  if (!profile) return <Page>{header}<NeedsProfile feature="The job analyzer" /></Page>;

  return (
    <Page>
      {header}
      <JobAnalyzer onAnalyze={handleAnalyze} loading={loading} />
      <ErrorBox message={error} />
      {loading && <LoadingState text="Comparing the job with your profile…" />}
      {!loading && jobAnalysis && <AnalysisResult analysis={jobAnalysis} />}
    </Page>
  );
}

function AnalysisResult({ analysis }: { analysis: StoredJobAnalysis }) {
  const navigate = useNavigate();
  const total =
    analysis.matchingSkills.length + analysis.partialMatches.length + analysis.missingSkills.length;
  const share = (n: number) => (total ? (n / total) * 100 : 0);

  return (
    <div className="stagger space-y-6">
      {/* Score banner */}
      <div className="bg-ombre-animated relative overflow-hidden rounded-3xl p-7 text-white shadow-xl shadow-blue-500/20">
        <div className="dot-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <ScoreRing score={analysis.skillsAlignmentScore} size={140} stroke={12} label="of 100" light />
          <div className="min-w-0 flex-1">
            <p className="eyebrow text-white/70">Job skills analysis</p>
            <h2 className="mt-1 text-2xl font-extrabold">{analysis.jobTitle || "Job title not stated"}</h2>
            <p className="mt-1 text-xs text-white/70">
              Skills alignment score: not a prediction of hiring outcome.
            </p>

            {total > 0 && (
              <div className="mt-5">
                <div className="flex h-2.5 overflow-hidden rounded-full bg-white/15">
                  <span className="bar-animate bg-emerald-300" style={{ width: `${share(analysis.matchingSkills.length)}%` }} />
                  <span className="bar-animate bg-amber-300" style={{ width: `${share(analysis.partialMatches.length)}%` }} />
                  <span className="bar-animate bg-rose-300" style={{ width: `${share(analysis.missingSkills.length)}%` }} />
                </div>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-white/80">
                  <Legend color="bg-emerald-300" label={`${analysis.matchingSkills.length} matching`} />
                  <Legend color="bg-amber-300" label={`${analysis.partialMatches.length} partial`} />
                  <Legend color="bg-rose-300" label={`${analysis.missingSkills.length} not shown`} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card title="Matching" icon={<CheckCircle2 size={15} />}>
          <p className="mb-3 text-xs text-slate-500">Demonstrated in your profile</p>
          <Tags items={analysis.matchingSkills} tone="green" emptyText="None found." />
        </Card>
        <Card title="Partial" icon={<CircleHelp size={15} />}>
          <p className="mb-3 text-xs text-slate-500">Some related evidence</p>
          <Tags items={analysis.partialMatches} tone="amber" emptyText="None found." />
        </Card>
        <Card title="Not shown" icon={<CircleDashed size={15} />}>
          <p className="mb-3 text-xs text-slate-500">Not in your CV, so worth reviewing</p>
          <Tags items={analysis.missingSkills} tone="red" emptyText="None found." />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Experience alignment" icon={<Scale size={15} />}>
          <p className="text-sm leading-6 text-slate-600">
            {analysis.experienceAlignment || "No assessment available."}
          </p>
        </Card>

        <Card title="Recommendations" icon={<Lightbulb size={15} />}>
          {analysis.recommendations.length > 0 ? (
            <ol className="space-y-2 text-sm text-slate-600">
              {analysis.recommendations.map((rec, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-ombre font-bold">{i + 1}.</span>
                  {rec}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-slate-400">No recommendations.</p>
          )}
        </Card>
      </div>

      <button
        type="button"
        onClick={() =>
          navigate(`/roadmap?role=${encodeURIComponent(analysis.jobTitle)}&useAnalysis=1`)
        }
        className="btn-primary w-full sm:w-auto"
      >
        Build a 30-day roadmap to close these gaps
        <ArrowRight size={16} />
      </button>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {label}
    </span>
  );
}
