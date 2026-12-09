import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Route as RouteIcon } from "lucide-react";
import { useAuth } from "../AuthContext";
import { useCareerData } from "../CareerDataContext";
import LearningRoadmapView from "../components/LearningRoadmap";
import { generateLearningRoadmap } from "../services/roadmapService";
import { saveLatestRoadmap } from "../services/firestoreService";
import { ErrorBox, LoadingState, NeedsProfile, Page, PageHeader, PrimaryButton } from "../components/ui";

export default function RoadmapPage() {
  const { user } = useAuth();
  const {
    profile,
    recommendations,
    jobAnalysis,
    roadmap,
    setRoadmap,
    loading: loadingSaved,
  } = useCareerData();

  // Pages can link here with ?role=...&useAnalysis=1 to pre-fill the form.
  const [searchParams] = useSearchParams();
  const [targetRole, setTargetRole] = useState(searchParams.get("role") ?? "");
  const [useAnalysis, setUseAnalysis] = useState(searchParams.get("useAnalysis") === "1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    if (!profile) return;

    setLoading(true);
    setError("");

    try {
      if (!user) throw new Error("Please log in first.");

      // The prompt only needs the analysis results, not the full job text.
      const analysisForPrompt =
        useAnalysis && jobAnalysis
          ? {
              jobTitle: jobAnalysis.jobTitle,
              matchingSkills: jobAnalysis.matchingSkills,
              partialMatches: jobAnalysis.partialMatches,
              missingSkills: jobAnalysis.missingSkills,
              experienceAlignment: jobAnalysis.experienceAlignment,
              recommendations: jobAnalysis.recommendations,
              skillsAlignmentScore: jobAnalysis.skillsAlignmentScore,
            }
          : null;

      const result = await generateLearningRoadmap(profile, targetRole, analysisForPrompt);
      console.log("Generated roadmap:", result);

      await saveLatestRoadmap(user.uid, result);
      setRoadmap(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate your roadmap.");
    } finally {
      setLoading(false);
    }
  }

  const header = (
    <PageHeader
      eyebrow="Step 4 · Learning plan"
      title="Your 30-day"
      accent="roadmap"
      description="A day-by-day plan that turns your skill gaps into practical exercises and portfolio work."
    />
  );

  if (loadingSaved) return <Page>{header}<LoadingState /></Page>;
  if (!profile) return <Page>{header}<NeedsProfile feature="The learning roadmap" /></Page>;

  // Quick-pick roles: recommendations first, then the profile's suggested roles.
  const roleOptions = Array.from(
    new Set([
      ...(recommendations ?? []).map((r) => r.role),
      ...profile.suggestedRoles,
      ...(jobAnalysis?.jobTitle ? [jobAnalysis.jobTitle] : []),
    ].filter(Boolean))
  ).slice(0, 8);

  return (
    <Page>
      {header}

      <div className="surface p-6 md:p-7">
        <label className="text-base font-bold text-ink-900" htmlFor="target-role">
          Target role
        </label>
        <p className="mt-1 text-sm text-slate-500">
          Type a role or pick one below. Your roadmap is built from your saved profile
          {jobAnalysis ? " and, optionally, your latest job analysis" : ""}.
        </p>

        <input
          id="target-role"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          placeholder="e.g. AI Engineer"
          maxLength={120}
          className="field mt-4"
        />

        {roleOptions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {roleOptions.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setTargetRole(role)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5 ${
                  targetRole === role
                    ? "bg-ombre text-white shadow-md shadow-blue-500/25"
                    : "bg-ombre-soft text-ink-800 ring-1 ring-blue-500/10 hover:ring-blue-500/30"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        )}

        {jobAnalysis && (
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 transition hover:bg-slate-100/70">
            <input
              type="checkbox"
              checked={useAnalysis}
              onChange={(e) => setUseAnalysis(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-blue-600"
            />
            <span>
              Use the skill gaps from my latest job analysis
              {jobAnalysis.jobTitle ? <strong className="text-ink-900"> ({jobAnalysis.jobTitle})</strong> : ""}
            </span>
          </label>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <PrimaryButton
            onClick={handleGenerate}
            disabled={!targetRole.trim()}
            loading={loading}
            icon={<RouteIcon size={17} />}
          >
            {loading ? "Building your 30-day plan…" : roadmap ? "Generate new roadmap" : "Generate Learning Roadmap"}
          </PrimaryButton>
          {loading && (
            <p className="text-xs text-slate-500">This can take up to a minute.</p>
          )}
        </div>
      </div>

      <ErrorBox message={error} />

      {loading && <LoadingState text="Planning 30 days of learning…" />}

      {!loading && roadmap && <LearningRoadmapView roadmap={roadmap} />}
    </Page>
  );
}
