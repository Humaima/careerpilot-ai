import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Route as RouteIcon } from "lucide-react";
import { useAuth } from "../AuthContext";
import { useCareerData } from "../CareerDataContext";
import LearningRoadmapView from "../components/LearningRoadmap";
import { generateLearningRoadmap } from "../services/roadmapService";
import { saveLatestRoadmap } from "../services/firestoreService";
import { ErrorBox, LoadingState, NeedsProfile, Page, PrimaryButton } from "../components/ui";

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

  if (loadingSaved) return <Page><LoadingState /></Page>;
  if (!profile) return <Page><NeedsProfile feature="The learning roadmap" /></Page>;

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
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-bold">Generate Learning Roadmap</h2>
        <p className="mt-1 text-sm text-slate-500">
          Choose a target role. Your roadmap is built from your saved profile
          {jobAnalysis ? " and, optionally, your latest job analysis" : ""}.
        </p>

        <label className="mt-5 block text-sm font-medium" htmlFor="target-role">
          Target role
        </label>
        <input
          id="target-role"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          placeholder="e.g. AI Engineer"
          maxLength={120}
          className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
        />

        {roleOptions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {roleOptions.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setTargetRole(role)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  targetRole === role
                    ? "bg-indigo-600 text-white"
                    : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        )}

        {jobAnalysis && (
          <label className="mt-5 flex items-start gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={useAnalysis}
              onChange={(e) => setUseAnalysis(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-indigo-600"
            />
            <span>
              Use the skill gaps from my latest job analysis
              {jobAnalysis.jobTitle ? ` (${jobAnalysis.jobTitle})` : ""}
            </span>
          </label>
        )}

        <div className="mt-6">
          <PrimaryButton
            onClick={handleGenerate}
            disabled={!targetRole.trim()}
            loading={loading}
            icon={<RouteIcon size={17} />}
          >
            {loading ? "Building your 30-day plan…" : roadmap ? "Generate new roadmap" : "Generate Learning Roadmap"}
          </PrimaryButton>
          {loading && (
            <p className="mt-2 text-xs text-slate-500">This can take up to a minute.</p>
          )}
        </div>
      </div>

      <ErrorBox message={error} />

      {roadmap && <LearningRoadmapView roadmap={roadmap} />}
    </Page>
  );
}
